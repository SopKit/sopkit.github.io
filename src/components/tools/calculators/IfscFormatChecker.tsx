"use client";

import { useState } from "react";
import { Landmark } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ResultRows, SmallNote } from "@/components/tools/calculators/finance-ui";
import { FormatChecks } from "@/components/tools/shared/FormatChecks";
import { CopyButton } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { checkIfsc } from "@/lib/utilities/ifsc";

export default function IfscFormatChecker() {
	const [text, setText] = useState("");
	const r = checkIfsc(text);
	const empty = r.code === "";

	return (
		<ToolShell data-no-share>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Landmark className="h-4 w-4" aria-hidden="true" />} title="Code to check" subtitle="Small letters, spaces and dashes are fine." />
						<ToolField label="IFSC" autoComplete="off" autoCapitalize="characters" spellCheck={false} className="font-mono" value={text} onChange={(e) => setText(e.target.value)} hint="Printed on the cheque leaf and the passbook, for example SBIN0000001." />
						{empty ? (
							<Button type="button" variant="outline" onClick={() => setText("SBIN0000001")}>
								Try an example
							</Button>
						) : (
							<FormatChecks checks={r.checks} />
						)}
						{r.suggestion && (
							<div className="space-y-2">
								<p className="text-sm">The fifth character is the letter O. It is always the digit zero.</p>
								<Button type="button" variant="outline" onClick={() => setText(r.suggestion ?? "")}>
									Change to {r.suggestion}
								</Button>
							</div>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Result" />
						<div role="status">
							{empty ? (
								<p className="text-sm">Enter a code to check its format.</p>
							) : (
								<>
									<p className="text-2xl font-semibold">{r.valid ? "Format is correct" : "Not an IFSC"}</p>
									<p className="mt-1 text-sm">{r.valid ? "The branch itself was not looked up." : "Compare the failed line with your cheque leaf."}</p>
								</>
							)}
						</div>
						{r.valid && (
							<>
								<ResultRows
									rows={[
										{ label: "Bank", value: r.bankName ?? (r.merged ? r.merged.was : "Not on this page's list") },
										{ label: "Bank part", value: r.bank },
										{ label: "Branch part", value: r.branch },
									]}
								/>
								{r.merged && (
									<p className="text-sm">
										{r.merged.was} is now part of {r.merged.now}. Ask {r.merged.now} for the present code before you send money.
									</p>
								)}
								<CopyButton text={r.code} label="Copy code" />
							</>
						)}
					</ToolPanel>
					<SmallNote>
						A correct format does not prove that the branch or the account exists. RBI says NEFT money is credited by account number alone, so check that number twice. RBI and your bank publish the full branch list.
					</SmallNote>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
