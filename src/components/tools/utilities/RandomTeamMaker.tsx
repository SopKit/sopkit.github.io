"use client";

import { useEffect, useRef, useState } from "react";
import { Shuffle, Users } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, ErrorText } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { makeTeams, parseNames, teamCount, teamsText, type SplitBy } from "@/lib/random/teams";

const EXAMPLE = "Aarav\nBeatriz\nChen\nDivya\nElif\nFarid\nGrace\nHiro\nImani\nJonas";

export default function RandomTeamMaker() {
	const [names, setNames] = useState(EXAMPLE);
	const [by, setBy] = useState<SplitBy>("teams");
	const [value, setValue] = useState("3");
	const [teams, setTeams] = useState<string[][]>([]);
	const [madeFrom, setMadeFrom] = useState("");
	const resultRef = useRef<HTMLDivElement>(null);

	const people = parseNames(names);
	const plan = teamCount(people.length, by, value);
	const repeated = [...new Set(people.filter((name, i) => people.findIndex((n) => n.toLowerCase() === name.toLowerCase()) !== i))];
	const settings = `${by}|${value}|${people.join("\n")}`;

	const make = () => {
		if ("error" in plan) return;
		setTeams(makeTeams(people, plan.count));
		setMadeFrom(settings);
	};
	useEffect(() => {
		setTeams(makeTeams(parseNames(EXAMPLE), 3));
		setMadeFrom(`teams|3|${parseNames(EXAMPLE).join("\n")}`);
	}, []);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<form
							className="space-y-5"
							onSubmit={(e) => {
								e.preventDefault();
								make();
								if (window.matchMedia("(max-width: 767px)").matches) resultRef.current?.scrollIntoView({ block: "nearest" });
							}}
						>
							<div className="flex items-start justify-between gap-3">
								<ToolSectionTitle icon={<Users className="h-4 w-4" aria-hidden="true" />} title="People" subtitle="Paste a list, one name per line. Numbers and bullets in front are removed." />
								<Button type="button" variant="outline" size="sm" className="shrink-0" onClick={() => setNames("")} disabled={!names}>
									Clear
								</Button>
							</div>
							<div className="space-y-1.5">
								<Label htmlFor="team-names">Names ({people.length})</Label>
								<Textarea id="team-names" rows={10} value={names} spellCheck={false} onChange={(e) => setNames(e.target.value)} />
								{repeated.length > 0 && <p className="text-xs text-(--color-text-secondary)">Entered more than once: {repeated.slice(0, 5).join(", ")}{repeated.length > 5 ? " and others" : ""}. Each entry gets a place.</p>}
							</div>
							<ToolModeTabs
								ariaLabel="Split by"
								value={by}
								onValueChange={(v) => setBy(v as SplitBy)}
								tabs={[
									{ value: "teams", label: "Number of teams" },
									{ value: "size", label: "People per team" },
								]}
							/>
							<ToolField label={by === "teams" ? "Number of teams" : "People per team"} type="number" min="1" step="1" inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} hint={"count" in plan ? sizesText(people.length, plan.count) : undefined} />
							{"error" in plan && <ErrorText>{plan.error}</ErrorText>}
							<Button type="submit" size="lg" className="min-h-12 w-full" disabled={"error" in plan}>
								<Shuffle className="h-4 w-4" aria-hidden="true" />
								{madeFrom === settings ? "Shuffle again" : "Make teams"}
							</Button>
						</form>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<div ref={resultRef}>
						<ToolPanel>
							<div className="flex items-start justify-between gap-3">
								<ToolSectionTitle title="Teams" subtitle={teams.length > 0 && madeFrom !== settings ? "Made before your last change. Press Make teams." : undefined} />
								<CopyButton text={teamsText(teams)} what="the teams" />
							</div>
							<div role="status" className="space-y-3">
								{teams.map((team, i) => (
									<section key={i} aria-label={`Team ${i + 1}`} className="rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-3">
										<p className="flex justify-between text-sm font-bold">
											Team {i + 1} <span className="font-normal text-(--color-text-secondary)">{team.length === 1 ? "1 person" : `${team.length} people`}</span>
										</p>
										<ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-sm">
											{team.map((name, j) => (
												<li key={j} className="[overflow-wrap:anywhere]">
													{name}
													{j < team.length - 1 ? "," : ""}
												</li>
											))}
										</ul>
									</section>
								))}
							</div>
						</ToolPanel>
					</div>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

function sizesText(people: number, teams: number): string {
	const small = Math.floor(people / teams);
	const larger = people % teams;
	const many = (n: number, size: number) => `${n} ${n === 1 ? "team" : "teams"} of ${size}`;
	return larger === 0 ? `${many(teams, small)}.` : `${many(larger, small + 1)} and ${many(teams - larger, small)}.`;
}
