"use client";

import { useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { buildMenuLines, type MenuInput } from "@/lib/writers/menu-lines";
import { CopyButton, ExampleButtons, TextRow } from "./writer-kit";

const EMPTY: MenuInput = { dish: "", main: "", method: "", withItems: "", sauce: "", origin: "", diet: "", allergens: "" };

const EXAMPLE: MenuInput = {
	dish: "Lamb Shoulder",
	main: "lamb shoulder",
	method: "slow-roasted",
	withItems: "white beans, charred leeks",
	sauce: "rosemary gravy",
	origin: "Herdwick",
	diet: "",
	allergens: "celery",
};

export default function RestaurantMenuDescriptionGeneratorTool() {
	const [form, setForm] = useState<MenuInput>(EXAMPLE);
	const set = (key: keyof MenuInput) => (value: string) => setForm((c) => ({ ...c, [key]: value }));
	const lines = buildMenuLines(form);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<UtensilsCrossed className="h-4 w-4" aria-hidden="true" />} title="The dish" subtitle="The boxes start with an example dish. Type what the kitchen really does." />
						<ExampleButtons onExample={() => setForm(EXAMPLE)} onClear={() => setForm(EMPTY)} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Name on the menu" value={form.dish} onChange={set("dish")} />
							<TextRow label="Main ingredient" value={form.main} onChange={set("main")} />
							<TextRow label="How it is cooked" value={form.method} onChange={set("method")} />
							<TextRow label="Breed, farm or place (optional)" value={form.origin} onChange={set("origin")} />
							<TextRow label="Sauce (optional)" value={form.sauce} onChange={set("sauce")} />
							<TextRow label="Served with" value={form.withItems} onChange={set("withItems")} />
							<TextRow label="Diet mark (optional)" value={form.diet} onChange={set("diet")} placeholder="V, VG, Jain" />
							<TextRow label="Contains (allergens)" value={form.allergens} onChange={set("allergens")} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Three lengths" />
						<ul className="space-y-4">
							{lines.map((line) => (
								<li key={line.style} className="space-y-2 border-t border-(--color-border) pt-3 first:border-t-0 first:pt-0">
									<p className="text-xs text-(--color-text-secondary)">{line.style}</p>
									<p className="text-sm whitespace-pre-line break-words">{line.text}</p>
									<CopyButton text={line.text} label={`Copy for ${line.style.toLowerCase()}`} />
								</li>
							))}
						</ul>
						<p className="text-xs text-(--color-text-secondary)">The tool only arranges your facts. Check the allergens against the recipe each time it changes.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
