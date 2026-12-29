"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ResultRows, SmallNote } from "@/components/tools/calculators/finance-ui";
import { Button } from "@/components/ui/button";
import { PUBLISHED_TEST_CARDS, checkCardNumber, groupCard } from "@/lib/utilities/card-number";

export default function CreditCardValidatorTool() {
	const [text, setText] = useState("");
	const r = checkCardNumber(text);

	return (
		<ToolShell data-no-share data-clarity-mask="true">
			<ToolPanel>
				<p className="text-sm">
					<strong>Use test numbers here, not your own card.</strong>{" "}
					No website needs your card number to tell you whether it is &ldquo;valid&rdquo;. This page works in your browser and sends nothing, but the safe habit is to type a real card only at a shop or bank you trust.
				</p>
			</ToolPanel>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<CreditCard className="h-4 w-4" aria-hidden="true" />} title="Number to check" />
						<ToolField label="Test card number" inputMode="numeric" autoComplete="off" spellCheck={false} maxLength={40} className="font-mono" value={text} onChange={(e) => setText(e.target.value)} error={r?.error} hint="Spaces and dashes are ignored." />
						<div className="flex flex-wrap gap-2">
							{[PUBLISHED_TEST_CARDS[0], PUBLISHED_TEST_CARDS[3], PUBLISHED_TEST_CARDS[8]].map((card) => (
								<Button key={card.number} type="button" size="sm" variant="outline" className="min-h-9" onClick={() => setText(groupCard(card.number))}>
									{card.brand}
								</Button>
							))}
							<Button type="button" size="sm" variant="ghost" className="min-h-9" disabled={text === ""} onClick={() => setText("")}>
								Clear
							</Button>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Result" />
						<div role="status">
							{!r ? (
								<p className="text-sm">Enter a test number, or pick one of the examples.</p>
							) : r.error ? (
								<p className="text-sm">Correct the number to check it.</p>
							) : (
								<>
									<p className="text-2xl font-semibold">{r.luhn ? "Check digit is right" : "Check digit is wrong"}</p>
									<p className="mt-1 text-sm">{r.luhn ? "This does not mean the card exists or can pay." : "At least one digit is mistyped, or the number was made up."}</p>
								</>
							)}
						</div>
						{r && !r.error && (
							<ResultRows
								rows={[
									{ label: "Digits", value: `${r.digits.length}${r.lengthOk ? "" : ", unusual for this network"}` },
									{ label: "First digits point to", value: r.pattern?.brand ?? "No network on this page's list" },
									...(r.expected !== null ? [{ label: "Last digit that would fit", value: r.expected }] : []),
								]}
							/>
						)}
					</ToolPanel>
					<SmallNote>The Luhn rule catches typing slips. It is public and simple, so an invented number can pass it too.</SmallNote>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
