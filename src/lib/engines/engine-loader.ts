"use client";

import type { EngineToolDefinition } from "./types";

export type EngineBundleKey =
	| "visual"
	| "pdf"
	| "calculators"
	| "filesSecurity"
	| "data"
	| "text"
	| "developer"
	| "design"
	| "workspace";

export async function loadEngineTool(
	bundle: EngineBundleKey,
	engineSlug: string,
): Promise<EngineToolDefinition | null> {
	switch (bundle) {
		case "visual": {
			const mod = await import("./visual.js");
			return (mod.visual?.[engineSlug] as EngineToolDefinition) ?? null;
		}
		case "pdf": {
			const mod = await import("./pdf.js");
			return (mod.pdf?.[engineSlug] as EngineToolDefinition) ?? null;
		}
		case "calculators": {
			const mod = await import("./calculators.js");
			return (mod.calculators?.[engineSlug] as EngineToolDefinition) ?? null;
		}
		case "filesSecurity": {
			const mod = await import("./files-security.js");
			return (mod.filesSecurity?.[engineSlug] as EngineToolDefinition) ?? null;
		}
		case "data": {
			const mod = await import("./data.js");
			return (mod.data?.[engineSlug] as EngineToolDefinition) ?? null;
		}
		case "text": {
			const mod = await import("./text.js");
			return (mod.textTools?.[engineSlug] as EngineToolDefinition) ?? null;
		}
		case "developer": {
			const mod = await import("./developer.js");
			return (mod.developer?.[engineSlug] as EngineToolDefinition) ?? null;
		}
		case "design": {
			const mod = await import("./design.js");
			return (mod.design?.[engineSlug] as EngineToolDefinition) ?? null;
		}
		default:
			return null;
	}
}
