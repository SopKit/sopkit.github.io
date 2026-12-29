"use client";

/**
 * @file src/components/tools/exam/SignatureResizer.tsx
 * @description Signature files of 20 KB or less. The first tab suits any form
 * and lets the visitor type its size; the other two carry the official values
 * of the exams that set this limit.
 */

import * as React from "react";

import { ToolModeTabs, ToolShell } from "@/components/tools/shared/design-system";
import { Switch } from "@/components/ui/switch";
import { RULE_SETS, type RuleSet } from "@/lib/exam/exam-rules";

import UploadFileStudio from "./UploadFileStudio";

const ANY_FORM: RuleSet = {
	id: "form",
	name: "your form",
	document: "Before you upload",
	documentDate: "",
	url: "",
	uploads: [
		{
			id: "signature",
			label: "Signature",
			labelHi: "हस्ताक्षर",
			kind: "signature",
			width: 350,
			height: 150,
			dpi: 300,
			minKb: 0,
			maxKb: 20,
			pixels: null,
			sizeNote: "Forms differ. 350 × 150 pixels is where this page starts; press another size or type the one your form prints.",
			choices: [
				{ label: "350 × 150", width: 350, height: 150 },
				{ label: "140 × 60", width: 140, height: 60 },
				{ label: "280 × 120", width: 280, height: 120 },
				{ label: "6 × 2 cm at 300 DPI", width: 709, height: 236 },
			],
			asks: [
				"A form can have a lower limit as well. SSC and IBPS ask for at least 10 KB. Type it under Minimum (KB) and the file is filled up to it",
				"Sign with a black pen on plain white paper, and photograph it from straight above",
				"Look at the thin strokes in the finished file. If they break, sign again with a thicker pen",
			],
		},
	],
};

/** Only the signature of an exam's rule set, without its notes about the photo. */
const signatureOf = (rules: RuleSet): RuleSet => ({ ...rules, notice: undefined, uploads: rules.uploads.filter((upload) => upload.id === "signature") });

const FORMS = {
	any: { label: "Any form", rules: ANY_FORM },
	ssc: { label: "SSC", rules: signatureOf(RULE_SETS.ssc) },
	ibps: { label: "IBPS banks", rules: signatureOf(RULE_SETS.ibps) },
} as const;

type FormId = keyof typeof FORMS;

export default function SignatureResizer() {
	const [form, setForm] = React.useState<FormId>("any");
	const [mono, setMono] = React.useState(false);
	const rules = React.useMemo<RuleSet>(() => {
		const base: RuleSet = FORMS[form].rules;
		return { ...base, uploads: base.uploads.map((upload) => ({ ...upload, mono })) };
	}, [form, mono]);

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Where the signature goes"
				value={form}
				onChange={(value) => setForm(value as FormId)}
				tabs={Object.entries(FORMS).map(([value, { label }]) => ({ value, label }))}
			/>
			<div className="flex items-start justify-between gap-4">
				<div>
					<p className="text-sm font-medium text-(--color-text-primary)">Pure black and white</p>
					<p className="text-xs text-(--color-text-secondary)">No grays and no ink color. Only for a form that asks for a black and white file.</p>
				</div>
				<Switch aria-label="Pure black and white" checked={mono} onCheckedChange={setMono} />
			</div>
			{/* A new key starts again with the values of the other form. */}
			<UploadFileStudio key={form} rules={rules} />
		</ToolShell>
	);
}
