"use client";

/**
 * @file src/components/tools/exam/PanCardResizer.tsx
 * @description PAN photo and signature files. Protean (formerly NSDL) and
 * UTIITSL publish different sizes, so the portal is chosen first.
 */

import * as React from "react";

import { ToolModeTabs, ToolShell } from "@/components/tools/shared/design-system";
import { RULE_SETS } from "@/lib/exam/exam-rules";

import UploadFileStudio from "./UploadFileStudio";

const PORTALS = [
	{ value: "pan-protean", label: "Protean (NSDL)", hint: "Protean e-Gov, formerly NSDL. Photo and signature may be up to 50 KB each." },
	{ value: "pan-protean-dsc", label: "Protean with DSC", hint: "Only if you sign the application with a digital signature certificate. The limits are lower: photo 20 KB, signature 10 KB." },
	{ value: "pan-utiitsl", label: "UTIITSL", hint: "UTI Infrastructure Technology and Services. The photo is square and the signature is black and white." },
] as const;

type Portal = (typeof PORTALS)[number]["value"];

export default function PanCardResizer() {
	const [portal, setPortal] = React.useState<Portal>("pan-protean");
	return (
		<ToolShell>
			<div className="space-y-2">
				<p className="text-sm font-medium text-(--color-text-primary)">Which website is your PAN application on?</p>
				<ToolModeTabs
					ariaLabel="PAN portal"
					value={portal}
					onChange={(value) => setPortal(value as Portal)}
					tabs={PORTALS.map(({ value, label }) => ({ value, label }))}
				/>
				<p className="text-xs text-(--color-text-secondary)">{PORTALS.find(({ value }) => value === portal)?.hint}</p>
			</div>
			{/* A new key starts again with the sizes of the other portal. */}
			<UploadFileStudio key={portal} rules={RULE_SETS[portal]} />
		</ToolShell>
	);
}
