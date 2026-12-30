"use client";

import { useEffect, useEffectEvent, useRef, useState, type Dispatch, type SetStateAction } from "react";
import type { ColumnSource, TableColumns } from "@/lib/csv/column-choice";
import type { WorkspaceField, WorkspaceValues } from "./engine-workspace-logic";

const keyOf = ({ file, text }: ColumnSource) => `${file} ${text}`;
/** Pause after typing before the table is read again. A chosen file is read at once. */
const TYPING_MS = 250;

interface Read {
	file: File | undefined;
	text: string;
	columns: TableColumns | null;
}

/**
 * Column names of the visitor's table, for every field that asks for one. When a new table lacks the name in a field, the
 * field moves to a likely column of that table; a name the table does have stays.
 */
export function useColumnNames(fields: readonly WorkspaceField[] | undefined, values: WorkspaceValues, setValues: Dispatch<SetStateAction<WorkspaceValues>>): Record<string, string[]> {
	const [names, setNames] = useState<Record<string, string[]>>({});
	const reads = useRef(new Map<string, Read>());

	const refresh = useEffectEvent(async (isCurrent: () => boolean) => {
		const asking = (fields ?? []).filter((field) => field.columns);
		const { columnsOf, fitColumn } = await import("@/lib/csv/column-choice");
		const changed = new Set<string>();
		const next = new Map(reads.current);
		for (const source of asking.flatMap(({ columns }) => (columns!.other ? [columns!, columns!.other] : [columns!]))) {
			const file: File | undefined = values[source.file]?.[0];
			const text = String(values[source.text] ?? "");
			const known = next.get(keyOf(source));
			if (known && known.file === file && (file || known.text === text)) continue;
			next.set(keyOf(source), { file, text, columns: await columnsOf(file, text) });
			changed.add(keyOf(source));
		}
		if (!changed.size || !isCurrent()) return;
		reads.current = next;
		const tableOf = (source: ColumnSource | undefined) => (source ? next.get(keyOf(source))?.columns : undefined);
		setNames(Object.fromEntries(asking.flatMap((field) => { const table = tableOf(field.columns); return table ? [[field.name, table.names]] : []; })));
		setValues((before) => {
			const after = { ...before };
			const taken = new Map<string, string[]>();
			for (const field of asking) {
				const request = field.columns!;
				const table = tableOf(request);
				if (!table || !(changed.has(keyOf(request)) || (request.other && changed.has(keyOf(request.other))))) continue;
				const used = taken.get(keyOf(request)) ?? [];
				after[field.name] = fitColumn(String(before[field.name] ?? ""), request, table, used, tableOf(request.other));
				taken.set(keyOf(request), [...used, after[field.name]]);
			}
			return asking.some((field) => after[field.name] !== before[field.name]) ? after : before;
		});
	});

	const isAsking = fields?.some((field) => field.columns) ?? false;
	useEffect(() => {
		if (!isAsking) return;
		let isCurrent = true;
		const newFile = fields!.some(({ columns }) => columns && values[columns.file]?.[0] !== reads.current.get(keyOf(columns))?.file);
		const timer = setTimeout(() => void refresh(() => isCurrent), newFile || !reads.current.size ? 0 : TYPING_MS);
		return () => {
			isCurrent = false;
			clearTimeout(timer);
		};
	}, [isAsking, fields, values]);

	return names;
}
