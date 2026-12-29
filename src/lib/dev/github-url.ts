/** Reading GitHub addresses, and building the related links. */

export interface GitHubLocation {
	owner: string;
	repo: string;
	kind: string;
	ref?: string;
	path?: string;
	number?: string;
	lines?: string;
	host: "github.com";
	/** The branch may contain slashes, so the split between branch and path is a guess. */
	uncertain: boolean;
}

const RESERVED = new Set(["about", "apps", "collections", "customer-stories", "enterprise", "events", "explore", "features", "issues", "login", "marketplace", "notifications", "orgs", "organizations", "pricing", "pulls", "search", "security", "settings", "signup", "site", "sponsors", "stars", "topics", "trending", "users"]);
const NUMBERED: Record<string, string> = { pull: "Pull request", issues: "Issue", discussions: "Discussion", milestone: "Milestone" };
const PAGES: Record<string, string> = { issues: "Issue list", pulls: "Pull request list", releases: "Releases", tags: "Tags", branches: "Branches", wiki: "Wiki", actions: "Actions", discussions: "Discussions", commits: "Commit history", graphs: "Insights", network: "Forks and dependencies", projects: "Projects", packages: "Packages", security: "Security", settings: "Repository settings" };

const decode = (part: string) => {
	try {
		return decodeURIComponent(part);
	} catch {
		return part;
	}
};

export function parseGitHubUrl(input: string, branch = ""): GitHubLocation {
	let source = input.trim().replace(/^git\+/, "").replace(/^['"<]|['">]$/g, "");
	if (!source) throw new Error("Paste a GitHub address.");
	const scp = /^(?:[\w.-]+@)?github\.com:(?!\/\/|\d+\/)(.+)$/i.exec(source);
	if (scp) source = `https://github.com/${scp[1]}`;
	else if (/^[\w.-]+\/[\w.-]+$/.test(source) && !/^(?:www\.)?github\.com\//i.test(source)) source = `https://github.com/${source}`;
	else if (!/^[a-z][a-z+.-]*:\/\//i.test(source)) source = `https://${source}`;
	let url: URL;
	try {
		url = new URL(source.replace(/^(?:ssh|git):\/\//i, "https://"));
	} catch {
		throw new Error("This is not a web address or a git remote. Try https://github.com/owner/repo.");
	}
	const host = url.hostname.toLowerCase().replace(/^www\./, "");
	let parts = url.pathname.split("/").filter(Boolean).map(decode);
	if (host === "gist.github.com" || host === "gist.githubusercontent.com") throw new Error("This is a gist, which is a separate small repository without the usual branches and paths.");
	if (host === "raw.githubusercontent.com") {
		if (parts[2] === "refs" && (parts[3] === "heads" || parts[3] === "tags")) parts.splice(2, 2);
		parts = [...parts.slice(0, 2), "raw", ...parts.slice(2)];
	} else if (host === "api.github.com" && parts[0] === "repos") parts = parts.slice(1, 3);
	else if (host === "codeload.github.com") parts = [...parts.slice(0, 2), "archive", ...parts.slice(3)];
	else if (host !== "github.com") throw new Error(`The address is on ${url.hostname || "another site"}. This reads github.com addresses; a company's own GitHub Enterprise address is not supported.`);

	const [owner, rawRepo, view, ...rest] = parts;
	if (!owner || RESERVED.has(owner.toLowerCase())) throw new Error("This is a GitHub page, but not a repository. A repository address looks like github.com/owner/repo.");
	if (!rawRepo) throw new Error(`This is the profile of ${owner}. Add a repository name after it.`);
	const repo = rawRepo.replace(/\.git$/i, "");
	const base = { owner, repo, host: "github.com" as const, uncertain: false };
	if (!view) return { ...base, kind: "Repository" };

	const lineMatch = /^#L(\d+)(?:C\d+)?(?:-L?(\d+)(?:C\d+)?)?$/.exec(url.hash);
	const lines = lineMatch ? (lineMatch[2] ? `${lineMatch[1]}–${lineMatch[2]}` : lineMatch[1]) : undefined;
	if (["blob", "tree", "raw", "blame", "edit", "commits"].includes(view) && rest.length) {
		if (rest[0] === "refs" && (rest[1] === "heads" || rest[1] === "tags")) rest.splice(0, 2);
		const all = rest.join("/");
		const chosen = branch.trim().replace(/^\/|\/$/g, "");
		if (chosen && all !== chosen && !all.startsWith(`${chosen}/`)) throw new Error(`The address does not contain a branch or tag named “${chosen}” after /${view}/.`);
		const ref = chosen || rest[0];
		const path = all.slice(ref.length + 1);
		const kind = view === "tree" ? (path ? "Folder" : "Branch, tag or commit") : view === "commits" ? "Commit history" : "File";
		const pinned = /^[0-9a-f]{40}$/i.test(ref);
		return { ...base, kind, ref, path: path || undefined, lines, uncertain: !chosen && !pinned && rest.length > 2 && !/^(?:main|master|develop|HEAD|v?\d[\w.-]*)$/i.test(ref) };
	}
	if (NUMBERED[view] && /^\d+$/.test(rest[0] ?? "")) return { ...base, kind: NUMBERED[view], number: rest[0] };
	if (view === "commit" && rest[0]) return { ...base, kind: "Commit", ref: rest[0].replace(/\.(?:patch|diff)$/, "") };
	if (view === "releases" && rest[0] === "tag" && rest[1]) return { ...base, kind: "Release", ref: rest.slice(1).join("/") };
	if (view === "releases" && rest[0] === "download" && rest.length > 2) return { ...base, kind: "Release download", ref: rest[1], path: rest.slice(2).join("/") };
	if (view === "archive" && rest.length) {
		return { ...base, kind: "Source archive", ref: rest.join("/").replace(/^refs\/(?:heads|tags)\//, "").replace(/\.(?:zip|tar\.gz)$/, "") };
	}
	if (view === "compare" && rest.length) return { ...base, kind: "Comparison", path: rest.join("/") };
	if (view === "actions" && rest[0] === "runs" && rest[1]) return { ...base, kind: "Workflow run", number: rest[1] };
	return { ...base, kind: PAGES[view] ?? "Repository page", path: rest.length ? rest.join("/") : undefined };
}

const encodePath = (path: string) => path.split("/").map(encodeURIComponent).join("/");

export function gitHubLinks({ owner, repo, kind, ref, path, number }: GitHubLocation): [string, string][] {
	const home = `https://github.com/${owner}/${repo}`;
	const links: [string, string][] = [["Repository", home]];
	if (kind === "File" && ref && path) {
		links.push(["Raw file", `https://raw.githubusercontent.com/${owner}/${repo}/${encodePath(ref)}/${encodePath(path)}`]);
		links.push(["File history", `${home}/commits/${encodePath(ref)}/${encodePath(path)}`]);
		links.push(["Blame", `${home}/blame/${encodePath(ref)}/${encodePath(path)}`]);
	}
	if (kind === "Pull request") {
		links.push(["Changes as a patch", `${home}/pull/${number}.patch`]);
		links.push(["Fetch into a local branch", `git fetch origin pull/${number}/head:pr-${number}`]);
	}
	if (kind === "Commit") links.push(["Changes as a patch", `${home}/commit/${ref}.patch`]);
	links.push(["Clone over HTTPS", `git clone ${home}.git`]);
	links.push(["Clone over SSH", `git clone git@github.com:${owner}/${repo}.git`]);
	links.push(["Clone with GitHub CLI", `gh repo clone ${owner}/${repo}`]);
	const archive = kind === "Release download" || !ref ? "HEAD" : encodePath(ref);
	links.push([`ZIP of ${archive === "HEAD" ? "the default branch" : ref}`, `${home}/archive/${archive}.zip`]);
	return links;
}

export function runGitHubUrl({ input, branch }: { input: string; branch: string }) {
	const place = parseGitHubUrl(input, branch);
	const rows: [string, string | undefined][] = [
		["Owner", place.owner],
		["Repository", place.repo],
		["Page", place.kind],
		["Number", place.number],
		[place.kind === "Commit" ? "Commit" : "Branch or tag", place.ref],
		[place.kind === "Comparison" ? "Compares" : "Path", place.path],
		["Lines", place.lines],
	];
	const links = gitHubLinks(place);
	const raw = links.find(([label]) => label === "Raw file")?.[1];
	const pinned = /^[0-9a-f]{40}$/i.test(place.ref ?? "");
	const notes = [
		place.uncertain ? `The address does not say where the branch name ends. “${place.ref}” was assumed; if the branch contains a slash, type it in the branch field.` : "",
		place.kind === "File" && !pinned ? "This link follows the branch, so its content can change. On GitHub, press Y on the file page to get a permanent link to one commit." : "",
	].filter(Boolean);
	return [
		{ name: "Parts", text: rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`).join("\n") },
		...(raw ? [{ name: "Raw file", text: raw }] : []),
		{ name: "Links", text: links.filter(([, value]) => value.startsWith("https://") && value !== raw).map(([label, value]) => `${label}: ${value}`).join("\n") },
		{ name: "Commands", text: links.filter(([, value]) => !value.startsWith("https://")).map(([, value]) => value).join("\n") },
		...(notes.length ? [{ name: "Note", text: notes.join("\n") }] : []),
	];
}
