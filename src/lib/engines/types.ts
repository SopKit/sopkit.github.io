import type { ColumnRequest } from "@/lib/csv/column-choice";

export type EngineFieldType =
	| "text"
	| "textarea"
	| "number"
	| "select"
	| "checkbox"
	| "file"
	| "color"
	| "password"
	| "datetime-local"
	| "range";

export interface EngineFieldDefinition {
	name: string;
	label: string;
	type: EngineFieldType | string;
	default?: unknown;
	options?: string[];
	min?: number;
	max?: number;
	step?: number | string;
	accept?: string;
	multiple?: boolean;
	directory?: boolean;
	/** The order of several files matters, so the visitor can reorder them. */
	ordered?: boolean;
	required?: boolean;
	placeholder?: string;
	/** Show the field only while another field has one of these values. `run` still gets its value. */
	showWhen?: { field: string; is: readonly unknown[] };
	/** The value is the name of a column in the visitor's table, so the form offers the names that table has. */
	columns?: ColumnRequest;
}

export interface EngineOutputItem {
	name?: string;
	blob?: Blob;
	text?: string;
	html?: string;
	preview?: boolean;
}

export type EngineRunResult = string | EngineOutputItem[] | { text?: string; html?: string; blob?: Blob; name?: string } | void;

export interface EngineToolDefinition {
	fields?: EngineFieldDefinition[];
	run?: (
		values: Record<string, any>,
		context?: { signal?: AbortSignal; onProgress?: (pct: number, label?: string) => void },
	) => Promise<EngineRunResult> | EngineRunResult;
	action?: string;
	note?: string;
	warning?: string;
	/** Text under the buttons after a run that did not happen only in the browser, for example because it asked a server. */
	done?: string | ((values: Record<string, any>) => string);
	/** Result is quick and local: compute it on load and after every change. */
	live?: boolean;
	actions?: Array<{
		label: string;
		run: (
			values: Record<string, any>,
			context?: { signal?: AbortSignal },
		) => Promise<EngineRunResult> | EngineRunResult;
	}>;
	Component?: React.ComponentType<{ tool: { id: string; slug: string; name: string; description?: string; category?: string } }>;
}
