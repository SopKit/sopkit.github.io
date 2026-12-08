"use client";

import { useEffect } from "react";

const ALLOWED_START =
	/^(?:flowchart|graph|sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|gantt|pie|journey|gitGraph|mindmap|timeline)(?=\s|$)/;
const FRAGMENT_RE = /^#[\w.-]+$/;
const LOCAL_URL_RE = /url\(\s*(['"]?)#[\w.-]+\1\s*\)/gi;

function cleanCss(value: string): boolean {
	const withoutFragments = value.replace(LOCAL_URL_RE, "");
	return !/(?:url|src|(?:-webkit-)?image-set|image|cross-fade)\s*\(|@(?:import|font-face)|\/\*|\\/i.test(
		withoutFragments,
	);
}

export default function DiagramRendererClient() {
	useEffect(() => {
		const handler = async (event: MessageEvent) => {
			if (event.source !== window.parent || event.origin !== location.origin || !event.ports?.[0]) {
				return;
			}
			const port = event.ports[0];
			try {
				const { input, theme, sequenceOnly } = event.data as {
					input: string;
					theme: "default" | "dark" | "forest" | "neutral" | "base";
					sequenceOnly?: boolean;
				};
				const source = String(input || "")
					.split(/\r?\n/)
					.filter((line) => !line.trimStart().startsWith("%%"))
					.join("\n")
					.trim();

				if (String(input || "").includes("%%{") || source.startsWith("---")) {
					throw new Error("Use the theme selector to configure this diagram. Frontmatter/init blocks are unsupported.");
				}
				if (!ALLOWED_START.test(source) || (sequenceOnly && !/^sequenceDiagram(?=\s|$)/.test(source))) {
					throw new Error(
						sequenceOnly
							? "Start with sequenceDiagram."
							: "Enter a supported Mermaid diagram (flowchart, sequence, class, state, ER, Gantt, pie, mindmap, or timeline).",
					);
				}
				if (/^\s*(?:click|link|links)\b/im.test(source) || /@\{[^}]*\bimg\s*:/i.test(source)) {
					throw new Error("Remove diagram links, callbacks, and embedded images before rendering.");
				}

				const [{ default: mermaid }, { default: DOMPurify }] = await Promise.all([
					import("mermaid"),
					import("dompurify"),
				]);

				mermaid.initialize({
					startOnLoad: false,
					securityLevel: "strict",
					suppressErrorRendering: true,
					htmlLabels: false,
					maxTextSize: 25000,
					maxEdges: 300,
					theme: theme || "default",
				});

				const { svg: rawSvg } = await mermaid.render("diagram", source);
				const sanitized = DOMPurify.sanitize(rawSvg, {
					USE_PROFILES: { svg: true, svgFilters: true },
					FORBID_TAGS: [
						"a",
						"script",
						"foreignObject",
						"image",
						"animate",
						"animateMotion",
						"animateTransform",
						"set",
					],
					KEEP_CONTENT: false,
				});

				const doc = new DOMParser().parseFromString(sanitized, "image/svg+xml");
				const svg = doc.documentElement;
				if (svg.localName !== "svg" || doc.querySelector("parsererror")) {
					throw new Error("The rendered diagram could not be exported.");
				}

				for (const element of [svg, ...Array.from(svg.querySelectorAll("*"))]) {
					if (element.localName === "style" && !cleanCss(element.textContent || "")) {
						element.remove();
						continue;
					}
					for (const attribute of Array.from(element.attributes)) {
						const { localName, value } = attribute;
						if (
							(localName === "href" && !FRAGMENT_RE.test(value)) ||
							localName === "src" ||
							((localName === "style" || /url\s*\(/i.test(value)) && !cleanCss(value))
						) {
							element.removeAttributeNode(attribute);
						}
					}
				}

				const [x = 0, y = 0, width = 0, height = 0] =
					svg
						.getAttribute("viewBox")
						?.trim()
						.split(/[\s,]+/)
						.map(Number) ?? [];
				if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
					throw new Error("The diagram has no visible area.");
				}

				svg.removeAttribute("style");
				svg.setAttribute("width", String(Math.ceil(width)));
				svg.setAttribute("height", String(Math.ceil(height)));

				if (theme === "dark") {
					const background = doc.createElementNS(svg.namespaceURI, "rect");
					for (const [name, value] of Object.entries({ x, y, width, height, fill: "#1f2020" })) {
						background.setAttribute(name, String(value));
					}
					const firstGraphic = Array.from(svg.children).find(
						(el) => !["title", "desc", "style", "defs"].includes(el.localName),
					);
					svg.insertBefore(background, firstGraphic ?? null);
				}

				port.postMessage({
					markup: new XMLSerializer().serializeToString(svg),
					width: Math.ceil(width),
					height: Math.ceil(height),
				});
			} catch (err) {
				const msg = err?.message || err?.str || String(err);
				port.postMessage({ error: String(msg).slice(0, 1000) });
			} finally {
				port.close();
			}
		};

		window.addEventListener("message", handler);
		return () => window.removeEventListener("message", handler);
	}, []);

	return <div aria-hidden="true" />;
}
