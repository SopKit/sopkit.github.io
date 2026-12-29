"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { buildDisclaimer, DISCLAIMER_TOPICS, disclaimerTodo, type DisclaimerInput, type DisclaimerTopic } from "@/lib/writers/disclaimer";
import { CheckRow, DraftPanel, TextRow, useToday } from "./writer-kit";

const START: Omit<DisclaimerInput, "dateStyle"> = {
	site: "",
	owner: "",
	email: "",
	date: "",
	topics: {
		general: true, affiliate: true, sponsored: false, health: false, fitness: false, money: false,
		legal: false, results: false, opinion: false, links: true, trademark: false,
	},
	amazon: false,
	programmes: "",
	credential: "",
	employer: "",
	brands: "",
};

export default function DisclaimerBuilder() {
	const { today, dateStyle } = useToday();
	const [form, setForm] = useState(START);
	const set = <K extends keyof typeof START>(key: K) => (value: (typeof START)[K]) => setForm((c) => ({ ...c, [key]: value }));
	const toggle = (id: DisclaimerTopic) => (checked: boolean) => setForm((c) => ({ ...c, topics: { ...c.topics, [id]: checked } }));
	const input: DisclaimerInput = { ...form, date: form.date || today, dateStyle };
	const todo = disclaimerTodo(input);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<TriangleAlert className="h-4 w-4" aria-hidden="true" />} title="The site" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Site name" value={form.site} onChange={set("site")} />
							<TextRow label="Published by (optional)" value={form.owner} onChange={set("owner")} />
							<TextRow label="Email for corrections" value={form.email} onChange={set("email")} inputMode="email" />
							<TextRow label="Date" type="date" value={input.date} onChange={set("date")} />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="What it covers" subtitle="A short disclaimer that fits your site beats a long one that does not." />
						{DISCLAIMER_TOPICS.map((topic) => (
							<div key={topic.id} className="space-y-2">
								<CheckRow label={topic.label} hint={topic.hint} checked={form.topics[topic.id]} onChange={toggle(topic.id)} />
								{topic.id === "affiliate" && form.topics.affiliate ? (
									<div className="space-y-2 pl-8">
										<CheckRow label="I am an Amazon Associate" checked={form.amazon} onChange={set("amazon")} hint="Adds the sentence Amazon's agreement requires" />
										<TextRow label="Other programmes" value={form.programmes} onChange={set("programmes")} placeholder="Awin, ShareASale" />
									</div>
								) : null}
								{topic.id === "opinion" && form.topics.opinion ? (
									<div className="pl-8">
										<TextRow label="Employer (optional)" value={form.employer} onChange={set("employer")} />
									</div>
								) : null}
								{topic.id === "trademark" && form.topics.trademark ? (
									<div className="pl-8">
										<TextRow label="Brands you write about (optional)" value={form.brands} onChange={set("brands")} />
									</div>
								) : null}
							</div>
						))}
						{form.topics.health || form.topics.money ? (
							<TextRow label="Your qualification (optional)" value={form.credential} onChange={set("credential")} placeholder="a registered dietitian" hint="Only if you hold it" />
						) : null}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<DraftPanel
						title="Your disclaimer"
						draft={buildDisclaimer(input)}
						filename="disclaimer.txt"
						printable
						tall
						note="A starting draft, not legal advice. A disclaimer sets expectations; it does not cancel a duty the law puts on you."
					>
						{todo.length > 0 ? (
							<div className="border-t border-(--color-border) pt-4">
								<p className="mb-2 text-sm font-medium">Also needed</p>
								<ul className="list-disc space-y-2 pl-5 text-sm">
									{todo.map((item) => (
										<li key={item}>{item}</li>
									))}
								</ul>
							</div>
						) : null}
					</DraftPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
