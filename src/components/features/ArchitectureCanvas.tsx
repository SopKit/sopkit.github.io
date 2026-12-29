"use client";

import { Minus, Plus, Trash2, Undo2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { CopyButton, ErrorNote, SaveButton, saveFile, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addBox, arrange, type Arrow, BOX, type Box, changeArrow, changeBox, connect, type Diagram, drawing, fromJson, type Kind, KINDS, lineOf, removeArrow, removeBox, sizeOf, snap, TEMPLATES, toJson, toMermaid, toSvg } from "@/lib/diagram/architecture";
import { toPng } from "@/lib/diagram/png";

const STORE = "sopkit-architecture";
const KIND_OPTIONS = (Object.keys(KINDS) as Kind[]).map((value) => ({ value, label: KINDS[value].label }));
const STEPS = [0.25, 0.35, 0.5, 0.65, 0.8, 1, 1.25, 1.5, 2];
const MOVES: Record<string, [number, number]> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };

type Selected = { what: "box" | "arrow"; id: string } | null;
type Drag =
	| { what: "move"; id: string; dx: number; dy: number; before: Diagram; width: number; height: number; moved: boolean }
	| { what: "link"; id: string; x: number; y: number };

export default function ArchitectureCanvas() {
	const [diagram, setDiagram] = useState<Diagram>(TEMPLATES[0].diagram);
	const [past, setPast] = useState<Diagram[]>([]);
	const [selected, setSelected] = useState<Selected>(null);
	const [kind, setKind] = useState<Kind>("service");
	const [target, setTarget] = useState("");
	const [zoom, setZoom] = useState(1);
	const [room, setRoom] = useState({ width: 600, height: 440 });
	const [drag, setDrag] = useState<Drag | null>(null);
	const [problem, setProblem] = useState("");
	const [message, setMessage] = useState("");

	const area = useRef<HTMLDivElement>(null);
	const canvas = useRef<SVGSVGElement>(null);
	const typing = useRef("");

	const box = selected?.what === "box" ? diagram.boxes.find(({ id }) => id === selected.id) : undefined;
	const arrow = selected?.what === "arrow" ? diagram.arrows.find(({ id }) => id === selected.id) : undefined;
	const nameOf = (id: string) => diagram.boxes.find((entry) => entry.id === id)?.name || "Part without a name";

	/** `key` joins the steps of one action, such as typing a name, into one undo step. */
	const change = (next: Diagram, key = "") => {
		if (next === diagram) return;
		if (!key || typing.current !== key) setPast((list) => [...list.slice(-99), diagram]);
		typing.current = key;
		setDiagram(next);
	};

	const undo = () => {
		const last = past[past.length - 1];
		if (!last) return;
		typing.current = "";
		setPast(past.slice(0, -1));
		setDiagram(last);
		setMessage("Undone");
	};

	const fit = useCallback((drawn: Diagram) => {
		const element = area.current;
		if (!element) return;
		const size = sizeOf(drawn);
		// Below about half size the names cannot be read, so a phone scrolls instead.
		setZoom(Math.min(1, Math.max(0.55, Math.floor(Math.min(element.clientWidth / size.width, element.clientHeight / size.height) * 100) / 100)));
		element.scrollTo(0, 0);
	}, []);

	useEffect(() => {
		let start = TEMPLATES[0].diagram;
		try {
			const saved = localStorage.getItem(STORE);
			if (saved) start = fromJson(saved);
		} catch {
			// Damaged or blocked storage: the first template stays.
		}
		setDiagram(start);
		fit(start);
		const element = area.current;
		if (!element) return;
		const watch = new ResizeObserver(() => setRoom({ width: element.clientWidth, height: element.clientHeight }));
		watch.observe(element);
		// Browsers do not honour touch-action on shapes inside an SVG, so scrolling is stopped here while a finger holds a part.
		const hold = (event: TouchEvent) => {
			if (event.target instanceof Element && event.target.closest("[data-drag]")) event.preventDefault();
		};
		element.addEventListener("touchstart", hold, { passive: false });
		return () => {
			watch.disconnect();
			element.removeEventListener("touchstart", hold);
		};
	}, [fit]);

	useEffect(() => {
		if (past.length === 0) return;
		const timer = setTimeout(() => {
			try {
				localStorage.setItem(STORE, toJson(diagram));
			} catch {
				// Private windows may refuse to store.
			}
		}, 400);
		return () => clearTimeout(timer);
	}, [diagram, past.length]);

	const load = (next: Diagram) => {
		change(next);
		setSelected(null);
		setProblem("");
		fit(next);
	};

	const add = () => {
		const next = addBox(diagram, kind, box ?? diagram.boxes[diagram.boxes.length - 1]);
		change(next.diagram);
		setSelected({ what: "box", id: next.box.id });
		setMessage(`${next.box.name} added`);
		requestAnimationFrame(() => area.current?.scrollTo({ left: (next.box.x + BOX.width) * zoom - area.current.clientWidth + 40, top: (next.box.y + BOX.height) * zoom - area.current.clientHeight + 40 }));
	};

	const remove = () => {
		if (box) {
			change(removeBox(diagram, box.id));
			setMessage(`${box.name} deleted`);
		} else if (arrow) {
			change(removeArrow(diagram, arrow.id));
			setMessage("Arrow deleted");
		}
		setSelected(null);
	};

	const link = (from: string, to: string) => {
		const next = connect(diagram, from, to);
		if (next === diagram) return;
		change(next);
		setTarget("");
		setSelected({ what: "arrow", id: next.arrows[next.arrows.length - 1].id });
		setMessage(`Arrow from ${nameOf(from)} to ${nameOf(to)} added`);
	};

	const at = (event: PointerEvent) => {
		const place = canvas.current?.getBoundingClientRect();
		return { x: (event.clientX - (place?.left ?? 0)) / zoom, y: (event.clientY - (place?.top ?? 0)) / zoom };
	};

	const move = (event: PointerEvent) => {
		if (!drag) return;
		const { x, y } = at(event);
		if (drag.what === "link") {
			setDrag({ ...drag, x, y });
			return;
		}
		const next = { x: snap(x - drag.dx), y: snap(y - drag.dy) };
		const old = diagram.boxes.find(({ id }) => id === drag.id);
		if (!old || (old.x === next.x && old.y === next.y)) return;
		setDrag({ ...drag, moved: true });
		setDiagram(changeBox(diagram, drag.id, next));
	};

	const drop = (event: PointerEvent) => {
		if (!drag) return;
		if (drag.what === "link") {
			const { x, y } = at(event);
			const found = diagram.boxes.find((entry) => x >= entry.x && x <= entry.x + BOX.width && y >= entry.y && y <= entry.y + BOX.height);
			if (found) link(drag.id, found.id);
		} else if (drag.moved) {
			typing.current = "";
			setPast((list) => [...list.slice(-99), drag.before]);
		}
		setDrag(null);
	};

	const keys = (event: KeyboardEvent, entry: Box | Arrow, what: "box" | "arrow") => {
		if (event.key === "Delete" || event.key === "Backspace") {
			event.preventDefault();
			remove();
		} else if (event.key === "Enter" || event.key === " ") {
			event.preventDefault();
			document.getElementById(what === "box" ? "part-name" : "arrow-label")?.focus();
		} else if (what === "box" && MOVES[event.key]) {
			event.preventDefault();
			const times = event.shiftKey ? 5 : 1;
			const [dx, dy] = MOVES[event.key];
			const { x, y } = entry as Box;
			change(changeBox(diagram, entry.id, { x: snap(x + dx * times), y: snap(y + dy * times) }), `move ${entry.id}`);
		}
	};

	const markup = useMemo(() => ({ __html: drawing(diagram) }), [diagram]);
	const size = sizeOf(diagram);
	const width = Math.max(size.width, room.width / zoom, drag?.what === "move" ? drag.width : 0);
	const height = Math.max(size.height, room.height / zoom, drag?.what === "move" ? drag.height : 0);
	const step = (direction: 1 | -1) => {
		const next = direction > 0 ? STEPS.find((value) => value > zoom) : [...STEPS].reverse().find((value) => value < zoom);
		if (next) setZoom(next);
	};
	const svg = useMemo(() => toSvg(diagram), [diagram]);
	const mermaid = useMemo(() => toMermaid(diagram), [diagram]);
	const template = TEMPLATES.find((entry) => entry.diagram === diagram)?.name ?? "";
	const empty = diagram.boxes.length === 0;
	const handle = box && drag?.what !== "move" ? { x: box.x + BOX.width, y: box.y + BOX.height / 2 } : null;

	return (
		<ToolShell>
			<ToolPanel>
				<div className="flex flex-wrap items-end gap-3">
					<SelectField label="Start from" value={template} onChange={(name) => { const found = TEMPLATES.find((entry) => entry.name === name); if (found) load(found.diagram); }} options={[...(template ? [] : [{ value: "", label: "Your diagram" }]), ...TEMPLATES.map(({ name }) => ({ value: name, label: name }))]} className="w-full sm:w-44" />
					<SelectField label="New part" value={kind} onChange={setKind} options={KIND_OPTIONS} className="min-w-36 flex-1 sm:max-w-44" />
					<Button type="button" onClick={add}>
						<Plus className="h-4 w-4" aria-hidden="true" />
						Add part
					</Button>
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<Button type="button" size="sm" variant="outline" aria-label="Zoom out" disabled={zoom <= STEPS[0]} onClick={() => step(-1)}>
						<Minus className="h-4 w-4" aria-hidden="true" />
					</Button>
					<span className="min-w-12 text-center text-sm tabular-nums text-(--color-text-primary)">{Math.round(zoom * 100)}%</span>
					<Button type="button" size="sm" variant="outline" aria-label="Zoom in" disabled={zoom >= STEPS[STEPS.length - 1]} onClick={() => step(1)}>
						<Plus className="h-4 w-4" aria-hidden="true" />
					</Button>
					<Button type="button" size="sm" variant="outline" disabled={empty} onClick={() => fit(diagram)}>
						Fit
					</Button>
					<Button type="button" size="sm" variant="outline" disabled={empty} onClick={() => load(arrange(diagram))}>
						Arrange
					</Button>
					<Button type="button" size="sm" variant="outline" disabled={past.length === 0} onClick={undo}>
						<Undo2 className="h-4 w-4" aria-hidden="true" />
						Undo
					</Button>
				</div>
				<div ref={area} className="relative h-80 overflow-auto sm:h-[28rem] rounded-(--radius-container) border border-(--color-border) bg-white">
					<svg
						ref={canvas}
						width={width * zoom}
						height={height * zoom}
						viewBox={`0 0 ${width} ${height}`}
						role="group"
						aria-label="Diagram. Tab moves between the parts, the arrow keys move a part, Enter opens its name and Delete removes it."
						className="block select-none"
						onPointerDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}
						onPointerMove={move}
						onPointerUp={drop}
						onPointerCancel={() => { if (drag?.what === "move") setDiagram(drag.before); setDrag(null); }}
						onKeyDown={(event) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") { event.preventDefault(); undo(); } }}
					>
						<g dangerouslySetInnerHTML={markup} aria-hidden="true" className="pointer-events-none" />
						{diagram.arrows.map((entry) => {
							const line = lineOf(diagram, entry);
							if (!line) return null;
							const chosen = arrow?.id === entry.id;
							return (
								<g key={entry.id} role="button" tabIndex={0} aria-pressed={chosen} aria-label={`Arrow from ${nameOf(entry.from)} to ${nameOf(entry.to)}${entry.label ? `: ${entry.label}` : ""}`} className="cursor-pointer outline-none [&:focus-visible>line]:stroke-[#1d4ed8]/40" onFocus={() => setSelected({ what: "arrow", id: entry.id })} onPointerDown={() => setSelected({ what: "arrow", id: entry.id })} onKeyDown={(event) => keys(event, entry, "arrow")}>
									<line {...line} stroke={chosen ? "#1d4ed8" : "transparent"} strokeOpacity={chosen ? 0.3 : 1} strokeWidth={18} strokeLinecap="round" />
								</g>
							);
						})}
						{diagram.boxes.map((entry) => {
							const chosen = box?.id === entry.id;
							return (
								<rect
									key={entry.id}
									x={entry.x - 5}
									y={entry.y - 5}
									width={BOX.width + 10}
									height={BOX.height + 10}
									rx={10}
									role="button"
									tabIndex={0}
									aria-pressed={chosen}
									aria-label={`${entry.name || "Part without a name"}, ${KINDS[entry.kind].label}`}
									fill="transparent"
									stroke={chosen ? "#1d4ed8" : "transparent"}
									strokeWidth={2.5}
									data-drag=""
									className="cursor-move outline-none focus-visible:stroke-[#1d4ed8]"
									onFocus={() => setSelected({ what: "box", id: entry.id })}
									onKeyDown={(event) => keys(event, entry, "box")}
									onPointerDown={(event) => {
										if (event.button !== 0) return;
										event.currentTarget.setPointerCapture(event.pointerId);
										const { x, y } = at(event);
										setSelected({ what: "box", id: entry.id });
										setDrag({ what: "move", id: entry.id, dx: x - entry.x, dy: y - entry.y, before: diagram, width, height, moved: false });
									}}
								/>
							);
						})}
						{drag?.what === "link" && box && <line x1={box.x + BOX.width} y1={box.y + BOX.height / 2} x2={drag.x} y2={drag.y} stroke="#1d4ed8" strokeWidth={2} strokeDasharray="5 4" className="pointer-events-none" />}
						{handle && box && (
							<g
								data-drag=""
								className="cursor-crosshair"
								onPointerDown={(event) => {
									if (event.button !== 0) return;
									event.preventDefault();
									event.currentTarget.setPointerCapture(event.pointerId);
									setDrag({ what: "link", id: box.id, ...at(event) });
								}}
							>
								<title>Drag to another part to connect</title>
								<circle cx={handle.x + 5} cy={handle.y} r={20} fill="transparent" />
								<circle cx={handle.x + 5} cy={handle.y} r={8} fill="#1d4ed8" stroke="#ffffff" strokeWidth={2} />
							</g>
						)}
					</svg>
					{empty && <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-[#4a525c]">Choose a kind of part and press Add part.</div>}
				</div>
				<div role="status" className="sr-only">
					{message}
				</div>
			</ToolPanel>

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle>{box ? "Selected part" : arrow ? "Selected arrow" : "Edit"}</ToolSectionTitle>
						{box && (
							<>
								<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
									<ToolField label="Name" fieldId="part-name">
										<Input id="part-name" value={box.name} maxLength={80} onChange={(event) => change(changeBox(diagram, box.id, { name: event.target.value }), `name ${box.id}`)} />
									</ToolField>
									<SelectField label="Kind" value={box.kind} onChange={(value) => change(changeBox(diagram, box.id, { kind: value }))} options={KIND_OPTIONS} />
								</div>
								<div className="flex flex-wrap items-end gap-3">
									<SelectField label="Draw an arrow to" value={target} onChange={setTarget} options={[{ value: "", label: "Choose a part" }, ...diagram.boxes.filter((entry) => entry.id !== box.id && !diagram.arrows.some((other) => other.from === box.id && other.to === entry.id)).map((entry) => ({ value: entry.id, label: entry.name || "Part without a name" }))]} className="min-w-44 flex-1" />
									<Button type="button" variant="outline" disabled={!target} onClick={() => link(box.id, target)}>
										Connect
									</Button>
								</div>
								<div>
									<Button type="button" size="sm" variant="outline" onClick={remove}>
										<Trash2 className="h-4 w-4" aria-hidden="true" />
										Delete part
									</Button>
								</div>
							</>
						)}
						{arrow && (
							<>
								<div className="text-sm text-(--color-text-secondary)">
									From {nameOf(arrow.from)} to {nameOf(arrow.to)}
								</div>
								<ToolField label="Text on the arrow" fieldId="arrow-label">
									<Input id="arrow-label" value={arrow.label} maxLength={60} placeholder="HTTPS, SQL, publish…" onChange={(event) => change(changeArrow(diagram, arrow.id, { label: event.target.value }), `label ${arrow.id}`)} />
								</ToolField>
								<SwitchRow id="arrow-dashed" label="Dashed line" hint="Often used for calls that do not wait for an answer" checked={arrow.dashed} onChange={(dashed) => change(changeArrow(diagram, arrow.id, { dashed }))} />
								<SwitchRow id="arrow-both" label="Arrowheads at both ends" checked={arrow.both} onChange={(both) => change(changeArrow(diagram, arrow.id, { both }))} />
								<div className="flex flex-wrap gap-2">
									<Button type="button" size="sm" variant="outline" disabled={diagram.arrows.some((other) => other.from === arrow.to && other.to === arrow.from)} onClick={() => change(changeArrow(diagram, arrow.id, { from: arrow.to, to: arrow.from }))}>
										Turn around
									</Button>
									<Button type="button" size="sm" variant="outline" onClick={remove}>
										<Trash2 className="h-4 w-4" aria-hidden="true" />
										Delete arrow
									</Button>
								</div>
							</>
						)}
						{!box && !arrow && <div className="text-sm text-(--color-text-secondary)">Select a part or an arrow to change it. Drag a part to move it, and drag its blue dot to another part to connect the two.</div>}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle>Save</ToolSectionTitle>
						<div className="flex flex-wrap gap-2">
							<Button
								type="button"
								size="sm"
								variant="outline"
								disabled={empty}
								onClick={() => {
									setProblem("");
									toPng(svg, size.width * 2, size.height * 2).then((blob) => saveFile(blob, "architecture.png", "image/png"), (error) => setProblem(error instanceof Error ? error.message : String(error)));
								}}
							>
								Download PNG
							</Button>
							<SaveButton content={svg} name="architecture.svg" type="image/svg+xml" label="Download SVG" disabled={empty} />
							<CopyButton text={empty ? "" : mermaid} label="Copy as Mermaid" />
							<SaveButton content={toJson(diagram)} name="architecture.json" type="application/json" label="Save to edit later" disabled={empty} />
						</div>
						<ToolDropzone
							title="Open a saved diagram"
							subtitle="The .json file from Save to edit later"
							accept=".json,application/json"
							className="p-5"
							onFiles={([file]) => {
								file?.text().then((text) => load(fromJson(text))).catch((error) => setProblem(error instanceof Error ? error.message : String(error)));
							}}
						/>
						{problem && <ErrorNote>{problem}</ErrorNote>}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
