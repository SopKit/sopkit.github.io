import { type AnimationClip, AnimationMixer, AxesHelper, Color, DirectionalLight, GridHelper, Group, HemisphereLight, LatheGeometry, type Material, Mesh, MeshStandardMaterial, type Object3D, PerspectiveCamera, Scene, Timer, Vector2, Vector3, WebGLRenderer } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export const VIEWS = {
	Perspective: [1, 0.7, 1],
	Front: [0, 0, 1],
	Back: [0, 0, -1],
	Top: [0, 1, 0.0001],
	Right: [1, 0, 0],
} as const;

export type ViewName = keyof typeof VIEWS;

export interface Look {
	wireframe: boolean;
	grid: boolean;
	light: boolean;
	/** The file uses Z as the upward direction, as most CAD and slicer programs do. */
	zUp: boolean;
	turning: boolean;
}

export interface Bounds {
	size: number[];
	center: number[];
}

type Wired = Material & { wireframe: boolean };

/** Draws one model in a canvas. A new picture is made only when something changed. */
export class Viewport {
	private readonly renderer: WebGLRenderer;
	private readonly scene = new Scene();
	private readonly camera = new PerspectiveCamera(38, 1, 0.005, 60);
	private readonly controls: OrbitControls;
	private readonly turned = new Group();
	private readonly display = new Group();
	private readonly helpers = new Group();
	private readonly wired = new Map<Wired, boolean>();
	private readonly observer: ResizeObserver;
	private readonly mixer: AnimationMixer;
	private readonly timer = new Timer();
	private frame = 0;
	private playing = false;
	private turning = false;
	private view: ViewName = "Perspective";
	private moved = false;

	constructor(
		private readonly canvas: HTMLCanvasElement,
		private readonly model: Object3D,
		bounds: Bounds,
		private readonly clips: AnimationClip[] = [],
	) {
		this.renderer = new WebGLRenderer({ canvas, antialias: true });
		this.scene.add(new HemisphereLight(0xfff9ef, 0x7d8fa8, 2.45));
		const sun = new DirectionalLight(0xfff4e3, 2.7);
		sun.position.set(3, 5, 4);
		this.scene.add(sun);

		this.controls = new OrbitControls(this.camera, canvas);
		this.controls.minDistance = 0.2;
		this.controls.maxDistance = 25;
		this.controls.listenToKeyEvents(canvas);
		this.controls.addEventListener("change", this.render);
		this.controls.addEventListener("start", () => {
			this.moved = true;
		});

		// Every model is shown at the same size, whatever its unit.
		const scale = 2 / (Math.hypot(...bounds.size) || 1);
		this.display.scale.setScalar(scale);
		this.display.position.fromArray(bounds.center).multiplyScalar(-scale);
		this.display.add(model);
		this.turned.add(this.display);
		const grid = new GridHelper(4, 20, 0x8a929c, 0x59616b);
		grid.position.y = (-bounds.size[1] * scale) / 2;
		this.helpers.add(grid, new AxesHelper(1.2));
		this.scene.add(this.turned, this.helpers);

		model.traverse((item) => {
			const { isMesh, material } = item as Mesh;
			if (!isMesh) return;
			for (const entry of Array.isArray(material) ? material : [material]) if (entry && "wireframe" in entry) this.wired.set(entry as Wired, (entry as Wired).wireframe);
		});
		this.mixer = new AnimationMixer(model);
		this.sizes = [bounds.size[1] * scale, bounds.size[2] * scale];
		this.observer = new ResizeObserver(this.resize);
		this.observer.observe(canvas.parentElement as HTMLElement);
		this.resize();
	}

	/** Height of the scaled model with Y up and with Z up. */
	private readonly sizes: [number, number];

	private readonly render = () => this.renderer.render(this.scene, this.camera);

	private readonly resize = () => {
		const { clientWidth, clientHeight } = this.canvas.parentElement as HTMLElement;
		if (!clientWidth || !clientHeight) return;
		this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
		this.renderer.setSize(clientWidth, clientHeight, false);
		this.camera.aspect = clientWidth / clientHeight;
		this.camera.updateProjectionMatrix();
		// A model nobody has turned yet is fitted again, for example when a phone is rotated.
		if (this.moved) this.render();
		else this.setView(this.view);
	};

	setView(view: ViewName) {
		this.view = view;
		this.moved = false;
		const vertical = (this.camera.fov * Math.PI) / 360;
		const spread = Math.min(vertical, Math.atan(Math.tan(vertical) * this.camera.aspect));
		this.controls.target.set(0, 0, 0);
		this.camera.position.copy(new Vector3(...VIEWS[view]).setLength(Math.min(24, 1.18 / Math.sin(spread))));
		this.controls.update();
		this.render();
	}

	setLook({ wireframe, grid, light, zUp, turning }: Look) {
		for (const [material, original] of this.wired) material.wireframe = wireframe || original;
		this.scene.background = new Color(light ? "#f3f4f6" : "#20252c");
		this.helpers.visible = grid;
		this.turned.rotation.x = zUp ? -Math.PI / 2 : 0;
		this.helpers.children[0].position.y = -this.sizes[zUp ? 1 : 0] / 2;
		this.turning = turning;
		this.controls.autoRotate = turning;
		this.loop();
		this.render();
	}

	/** Plays one animation of the file, or stops when the number is negative. */
	play(clip: number) {
		this.mixer.stopAllAction();
		this.playing = clip >= 0 && Boolean(this.clips[clip]);
		if (this.playing) this.mixer.clipAction(this.clips[clip]).play();
		this.loop();
		this.render();
	}

	private loop() {
		cancelAnimationFrame(this.frame);
		if (!this.playing && !this.turning) return;
		this.timer.update();
		const step = () => {
			this.timer.update();
			if (this.playing) this.mixer.update(this.timer.getDelta());
			if (this.turning) this.controls.update(this.timer.getDelta());
			this.render();
			this.frame = requestAnimationFrame(step);
		};
		this.frame = requestAnimationFrame(step);
	}

	snapshot(): Promise<Blob> {
		this.render();
		return new Promise((resolve, reject) => this.canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The browser could not save the picture."))), "image/png"));
	}

	dispose() {
		cancelAnimationFrame(this.frame);
		this.observer.disconnect();
		this.controls.dispose();
		this.mixer.stopAllAction();
		this.mixer.uncacheRoot(this.model);
		for (const [material, original] of this.wired) material.wireframe = original;
		this.display.remove(this.model);
		for (const helper of this.helpers.children as (GridHelper | AxesHelper)[]) helper.dispose();
		this.renderer.dispose();
	}
}

/** A vase of 80 × 80 × 120 units, for a first look without a file. */
export function sampleModel(): Object3D {
	const outline = [0, 24, 26, 25, 30, 38, 40, 34, 24, 20, 24, 28].map((radius, index) => new Vector2(radius, index === 0 ? 0 : (index - 1) * 12));
	return new Mesh(new LatheGeometry(outline, 64), new MeshStandardMaterial({ color: 0xc96f4a, roughness: 0.55, side: 2 }));
}
