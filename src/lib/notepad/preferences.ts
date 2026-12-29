/** Editor display settings, stored apart from the notes. */

export interface NotepadPreferences {
	fontSize: number;
	monospace: boolean;
	wrap: boolean;
}

export const PREFERENCES_KEY = "sopkit-notepad:view";
export const MIN_FONT_SIZE = 12;
export const MAX_FONT_SIZE = 32;
export const DEFAULT_PREFERENCES: NotepadPreferences = { fontSize: 16, monospace: false, wrap: true };

export function parsePreferences(raw: string | null): NotepadPreferences {
	let value: Partial<Record<keyof NotepadPreferences, unknown>> | null = null;
	try {
		value = JSON.parse(raw ?? "null");
	} catch {
		// Unreadable settings fall back to the defaults below.
	}
	const size = Number(value?.fontSize);
	return {
		fontSize: size >= MIN_FONT_SIZE && size <= MAX_FONT_SIZE ? Math.round(size) : DEFAULT_PREFERENCES.fontSize,
		monospace: typeof value?.monospace === "boolean" ? value.monospace : DEFAULT_PREFERENCES.monospace,
		wrap: typeof value?.wrap === "boolean" ? value.wrap : DEFAULT_PREFERENCES.wrap,
	};
}
