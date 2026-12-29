"use client";

import { useState } from "react";
import { Store } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { buildProfile, checkProfile, GBP_LIMIT, type ProfileInput } from "@/lib/writers/business-profile";
import { AreaRow, DraftPanel, ExampleButtons, TextRow } from "./writer-kit";

const EMPTY: ProfileInput = { name: "", kind: "", area: "", since: "", services: "", customers: "", difference: "", history: "", practical: "" };

const EXAMPLE: ProfileInput = {
	name: "Rana Cycles",
	kind: "bicycle repair shop",
	area: "Kothrud",
	since: "2011",
	services: "same-day puncture repair, gear tuning, wheel building, second-hand bikes",
	customers: "commuters, school children, weekend riders",
	difference: "We lend you a bike while yours is in the shop",
	history: "Two brothers run the workshop, and the older one still builds every wheel by hand",
	practical: "Walk in from nine to seven, Monday to Saturday, or message us before you bring in a wheel build",
};

export default function GoogleBusinessProfileDescriptionGeneratorTool() {
	const [form, setForm] = useState<ProfileInput>(EXAMPLE);
	const set = (key: keyof ProfileInput) => (value: string) => setForm((c) => ({ ...c, [key]: value }));

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<Store className="h-4 w-4" aria-hidden="true" />}
							title="Facts about the business"
							subtitle="The boxes start with a made-up shop. Clear them and type your own."
						/>
						<ExampleButtons onExample={() => setForm(EXAMPLE)} onClear={() => setForm(EMPTY)} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Business name" value={form.name} onChange={set("name")} />
							<TextRow label="What it is" value={form.kind} onChange={set("kind")} placeholder="family dental clinic" />
							<TextRow label="Areas you serve" value={form.area} onChange={set("area")} />
							<TextRow label="Open since (year)" value={form.since} onChange={set("since")} inputMode="numeric" error={form.since.trim() && !/^\d{4}$/.test(form.since.trim()) ? "Enter a four-digit year." : undefined} />
						</div>
						<TextRow label="Main services or products" value={form.services} onChange={set("services")} hint="Separate with commas, most asked-for first" />
						<TextRow label="Who comes to you" value={form.customers} onChange={set("customers")} />
						<AreaRow label="One thing you do that others nearby do not" value={form.difference} onChange={set("difference")} />
						<AreaRow label="A line of history (optional)" value={form.history} onChange={set("history")} />
						<AreaRow label="How to use you (optional)" value={form.practical} onChange={set("practical")} hint="Walk in, book first, call-outs, languages spoken, parking" />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<DraftPanel
						title="Description"
						draft={buildProfile(form)}
						filename="business-description.txt"
						limit={{ max: GBP_LIMIT, what: "the description field" }}
						check={checkProfile}
						note="You can also clear this box and paste the description you use now. The same checks run on it."
					/>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
