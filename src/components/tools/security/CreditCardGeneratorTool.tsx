"use client";

import { useState } from "react";
import { FlaskConical } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { SmallNote } from "@/components/tools/calculators/finance-ui";
import { CopyButton } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { PUBLISHED_TEST_CARDS, groupCard, madeUpTestNumber } from "@/lib/utilities/card-number";

export default function CreditCardGeneratorTool() {
	const [made, setMade] = useState<{ number: string; valid: boolean } | null>(null);
	const make = (valid: boolean) => setMade({ number: madeUpTestNumber(Math.random, valid), valid });

	return (
		<ToolShell data-no-share>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<FlaskConical className="h-4 w-4" aria-hidden="true" />} title="Published test numbers" subtitle="From Stripe's documentation. They work in Stripe's test mode and nowhere else." />
						<ul>
							{PUBLISHED_TEST_CARDS.map((card) => (
								<li key={card.number} className="flex items-center justify-between gap-3 border-t border-(--color-border) py-2.5 first:border-t-0">
									<div className="min-w-0">
										<p className="font-mono text-sm [overflow-wrap:anywhere]">{groupCard(card.number)}</p>
										<p className="text-xs text-(--color-text-secondary)">
											{card.brand}. {card.note}.
										</p>
									</div>
									<CopyButton text={card.number} what={`${card.brand} test number`} />
								</li>
							))}
						</ul>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Extra number for form tests" subtitle="16 digits starting with 4000 00, for checking your own form's rules." />
						<div className="flex flex-wrap gap-2">
							<Button type="button" onClick={() => make(true)}>
								Right check digit
							</Button>
							<Button type="button" variant="outline" onClick={() => make(false)}>
								Wrong check digit
							</Button>
						</div>
						<div role="status">
							{made && (
								<>
									<p className="font-mono text-lg [overflow-wrap:anywhere]">{groupCard(made.number)}</p>
									<p className="text-sm">{made.valid ? "Your form should accept the format." : "Your form should refuse it before sending anything."}</p>
								</>
							)}
						</div>
						{made && <CopyButton text={made.number} what="made-up test number" />}
					</ToolPanel>
					<SmallNote>
						These numbers have no name, expiry date, security code or money behind them, and no shop will take them. Trying to pay with a made-up number is fraud. For test payments use the list your own provider publishes.
					</SmallNote>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
