"use client";

import { useMemo, useState } from "react";
import { ToolField, ToolModeTabs, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { GIT_GROUPS, searchGit, UNDO_RECIPES, type GitRisk } from "@/lib/dev/git-commands";
import { CopyButton, ResultHeader } from "./dev-ui";

type View = "undo" | "commands";
const RISK: Record<GitRisk, string> = { discards: "Can lose uncommitted work", rewrites: "Rewrites history" };
const TOTAL = GIT_GROUPS.reduce((sum, group) => sum + group.commands.length, 0);

function Risk({ risk }: { risk?: GitRisk }) {
	if (!risk) return null;
	return <span className={`inline-block rounded-full border border-(--color-border-emphasized) px-2 py-0.5 text-xs font-medium ${risk === "discards" ? "text-(--color-text-error)" : "text-(--color-text-secondary)"}`}>{RISK[risk]}</span>;
}

export default function GitCommandsTool() {
	const [view, setView] = useState<View>("undo");
	const [find, setFind] = useState("");
	const { groups, recipes, count } = useMemo(() => searchGit(find), [find]);
	const searching = find.trim() !== "";
	const commandCount = groups.reduce((sum, group) => sum + group.commands.length, 0);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Search commands and fixes" value={find} onChange={(event) => setFind(event.target.value)} placeholder="wrong branch, stash, pull" autoComplete="off" autoCapitalize="off" />
				<p role="status" className={searching ? "text-sm text-(--color-text-secondary)" : "sr-only"}>
					{searching ? (count ? `${recipes.length} fix${recipes.length === 1 ? "" : "es"} and ${commandCount} command${commandCount === 1 ? "" : "s"} found` : "Nothing found. Try one word, such as branch or reset.") : ""}
				</p>
			</ToolPanel>

			{!searching && (
				<ToolModeTabs
					ariaLabel="List"
					value={view}
					onChange={(value) => setView(value as View)}
					tabs={[
						{ value: "undo", label: `Fix a mistake (${UNDO_RECIPES.length})` },
						{ value: "commands", label: `All commands (${TOTAL})` },
					]}
				/>
			)}

			{(searching || view === "undo") &&
				recipes.map(({ problem, steps, explain, risk }) => (
					<ToolPanel key={problem}>
						<ResultHeader title={problem}>
							<Risk risk={risk} />
							<CopyButton text={steps.join("\n")} ariaLabel={`Copy the commands: ${problem}`} />
						</ResultHeader>
						<pre tabIndex={0} aria-label={`Commands: ${problem}`} className="overflow-auto whitespace-pre-wrap break-words font-mono text-sm leading-relaxed">
							{steps.join("\n")}
						</pre>
						<p className="text-sm text-(--color-text-secondary)">{explain}</p>
					</ToolPanel>
				))}

			{(searching || view === "commands") &&
				groups.map(({ name, commands }) => (
					<ToolPanel key={name}>
						<ResultHeader title={name} />
						<ul className="divide-y divide-(--color-border)">
							{commands.map(({ command, what, risk }) => (
								<li key={command} className="flex items-start justify-between gap-3 py-3">
									<div className="min-w-0 space-y-1">
										<code className="block font-mono text-sm break-words">{command}</code>
										<p className="text-sm text-(--color-text-secondary)">{what}</p>
										<Risk risk={risk} />
									</div>
									<CopyButton text={command} ariaLabel={`Copy ${command}`} />
								</li>
							))}
						</ul>
					</ToolPanel>
				))}
		</ToolShell>
	);
}
