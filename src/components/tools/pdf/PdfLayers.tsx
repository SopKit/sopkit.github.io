"use client";

import { useEffect, useState } from "react";
import { Layers } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { explainPdfError } from "@/lib/pdf/pdf-access";
import { ErrorNote, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";

interface Layer {
	id: string;
	name: string;
	/** Null when the file does not say. */
	defaultVisible: boolean | null;
	locked: boolean;
	editable: boolean;
	usage: { view?: string; print?: string; export?: string };
}
interface Report {
	groups: Layer[];
	editingRestrictions: string[];
	radioGroups: string[][];
}

const engine = () => import("@/lib/engines/pdf-optional-content.js");

/** Why a layer cannot be switched, in the words of the page. */
function reasonOf(layer: Layer, isFrozen: boolean): string {
	if (layer.locked) return "Locked by the author";
	if (!layer.editable && !isFrozen) return "Follows its own rules for screen and print";
	return "";
}

export default function PdfLayers() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const [report, setReport] = useState<Report | null>(null);
	const [shown, setShown] = useState<Record<string, boolean>>({});
	const [problem, setProblem] = useState("");

	useEffect(() => {
		let stale = false;
		setReport(null);
		setShown({});
		setProblem("");
		if (!file || !pageCount) return;
		(async () => {
			try {
				const { pdfOptionalContent } = await engine();
				const [output] = await pdfOptionalContent(file, { operation: "Inspect" });
				const next = JSON.parse(await (output.blob as Blob).text()) as Report;
				if (stale) return;
				setReport(next);
				setShown(Object.fromEntries(next.groups.map(({ id, defaultVisible }) => [id, defaultVisible !== false])));
			} catch (cause) {
				const plain = await explainPdfError(cause, [file]);
				if (!stale) setProblem(plain instanceof Error ? plain.message : "The layers could not be read.");
			}
		})();
		return () => {
			stale = true;
		};
	}, [file, pageCount]);

	const changed = report?.groups.filter(({ id, defaultVisible }) => defaultVisible !== null && shown[id] !== defaultVisible) ?? [];
	const isFrozen = Boolean(report?.editingRestrictions.length);
	const toggle = (id: string, visible: boolean) => {
		clear();
		setShown((previous) => {
			const next = { ...previous, [id]: visible };
			// In a group where only one layer may show, switching one on switches the others off.
			if (visible) for (const group of report?.radioGroups ?? []) if (group.includes(id)) for (const other of group) if (other !== id) next[other] = false;
			return next;
		});
	};

	const run = () =>
		start(async () => {
			const { pdfOptionalContent } = await engine();
			const visibility = JSON.stringify(Object.fromEntries(changed.map(({ id }) => [id, shown[id]])));
			const [output] = await pdfOptionalContent(file as File, { operation: "Save layer defaults", visibility });
			const on = changed.filter(({ id }) => shown[id]).map(({ name }) => name);
			const off = changed.filter(({ id }) => !shown[id]).map(({ name }) => name);
			return {
				blob: output.blob as Blob,
				name: output.name as string,
				summary: [on.length && `Now shown: ${on.join(", ")}.`, off.length && `Now hidden: ${off.join(", ")}. A hidden layer is still in the file, and anyone can switch it on again.`].filter(Boolean).join("\n"),
			};
		}, "The layers could not be saved.");

	return (
		<ToolShell>
			<PdfFilePanel refused={refused} file={file} pageCount={pageCount} onFiles={choose} onRemove={remove} />
			<ErrorNote message={problem} />
			{report && (
				<ToolPanel>
					<ToolSectionTitle title="Layers" />
					{report.groups.length === 0 ? (
						<p className="text-sm">This PDF has no layers. Most PDFs have none: they come from drawing, map and layout programs such as AutoCAD, QGIS, Illustrator or InDesign, and only if the export was set to keep them.</p>
					) : (
						<>
							{isFrozen && <ErrorNote message={`The layers of this file can be read but not changed here. ${report.editingRestrictions.join(" ")}`} />}
							<ul className="divide-y divide-(--color-border)">
								{report.groups.map((layer) => {
									const reason = reasonOf(layer, isFrozen);
									return (
										<li key={layer.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
											<label htmlFor={`layer-${layer.id}`} className="min-w-0 break-words">
												{layer.name}
												{reason && <span className="block text-xs text-(--color-text-secondary)">{reason}</span>}
											</label>
											<span className="flex shrink-0 items-center gap-2 text-(--color-text-secondary)">
												<span aria-hidden="true">{shown[layer.id] ? "Shown" : "Hidden"}</span>
												<Switch id={`layer-${layer.id}`} checked={shown[layer.id] ?? true} disabled={!layer.editable} onCheckedChange={(visible) => toggle(layer.id, visible)} />
											</span>
										</li>
									);
								})}
							</ul>
						</>
					)}
				</ToolPanel>
			)}
			{report && report.groups.length > 0 && !isFrozen && (
				<RunButton busy={busy} busyLabel="Saving..." disabled={!changed.length} icon={<Layers className="h-4 w-4" aria-hidden="true" />} onClick={run}>
					Save layer settings
				</RunButton>
			)}
			<ErrorNote message={error} />
			<PdfResultPanel title="PDF with new layer settings" result={result} />
		</ToolShell>
	);
}
