import type { EngineToolDefinition } from "./types";

declare module "./visual.js" {
	export const visual: Record<string, EngineToolDefinition>;
}
declare module "./pdf.js" {
	export const pdf: Record<string, EngineToolDefinition>;
}
declare module "@/lib/engines/pdf.js" {
	export const pdf: Record<string, EngineToolDefinition>;
}
declare module "./calculators.js" {
	export const calculators: Record<string, EngineToolDefinition>;
}
declare module "./files-security.js" {
	export const filesSecurity: Record<string, EngineToolDefinition>;
}
declare module "./data.js" {
	export const data: Record<string, EngineToolDefinition>;
}
declare module "@/lib/engines/data.js" {
	export const data: Record<string, EngineToolDefinition>;
}
declare module "./text.js" {
	export const textTools: Record<string, EngineToolDefinition>;
}
declare module "./developer.js" {
	export const developer: Record<string, EngineToolDefinition>;
}
declare module "./design.js" {
	export const design: Record<string, EngineToolDefinition>;
}
