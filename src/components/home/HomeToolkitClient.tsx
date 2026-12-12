"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
	ArrowRight,
	Clock,
	FileUp,
	Search,
	Sparkles,
	Star,
	X,
} from "lucide-react";
import { OPEN_SEARCH_EVENT } from "@/components/shared/search-events";
import {
	searchToolsInPool,
	type SearchCategoryMeta,
	type SearchableTool,
} from "@/features/search/matcher";
import { useUserToolbox } from "@/hooks/useUserToolbox";
import { getCachedSearchIndex, loadClientSearchIndex } from "@/lib/search-index-client";
import { pageHref } from "@/seo/canonical";
import { TOOL_COUNT } from "@/constants/tool-stats";

export interface HomePopularSeedItem {
	id: string;
	name: string;
	route: string;
	category: string;
	description: string;
}

interface HomeToolkitClientProps {
	popularSeeds: HomePopularSeedItem[];
}

function suggestToolsForFile(file: File, allTools: SearchableTool[]): { label: string; slugs: string[] } {
	const name = file.name.toLowerCase();
	const ext = name.includes(".") ? name.split(".").pop() || "" : "";
	const mime = (file.type || "").toLowerCase();

	if (ext === "pdf" || mime === "application/pdf") {
		return {
			label: `PDF file (${file.name})`,
			slugs: ["pdf-merger", "pdf-splitter", "pdf-compressor", "pdf-to-jpg-converter", "pdf-viewer", "pdf-organizer", "pdf-to-text", "pdf-ocr-to-text"],
		};
	}
	if (["png", "jpg", "jpeg", "webp", "avif", "gif", "bmp", "ico", "heic", "heif", "tif", "tiff", "qoi", "jxl"].includes(ext) || mime.startsWith("image/")) {
		return {
			label: `Image file (${file.name})`,
			slugs: ["image-compressor", "image-converter", "image-crop", "image-resizer", "background-remover", "exif-reader", "image-ocr", "heic-converter"],
		};
	}
	if (ext === "svg") {
		return { label: `SVG vector (${file.name})`, slugs: ["svg-to-png-converter", "svg-viewer", "svg-optimizer", "svg-inspector"] };
	}
	if (["csv", "tsv", "xlsx"].includes(ext)) {
		return { label: `Spreadsheet/CSV (${file.name})`, slugs: ["csv-studio", "csv-to-json-converter", "xlsx-to-csv", "csv-to-xlsx", "csv-chart"] };
	}
	if (["json", "jsonl", "ndjson", "json5", "jsonc"].includes(ext)) {
		return { label: `JSON data (${file.name})`, slugs: ["json-formatter", "json-validator", "json-to-csv-converter", "json-to-typescript", "json-repair"] };
	}
	if (["sqlite", "sqlite3", "db"].includes(ext)) {
		return { label: `SQLite database (${file.name})`, slugs: ["sqlite-playground", "sqlite-viewer"] };
	}
	if (["yaml", "yml", "toml", "xml"].includes(ext)) {
		return { label: `Config/Markup (${file.name})`, slugs: ["yaml-to-json-converter", "toml-to-json", "xml-formatter", "xml-to-json-converter"] };
	}
	if (["zip", "gz"].includes(ext)) {
		return { label: `Archive (${file.name})`, slugs: ["zip-studio", "file-inspector", "file-hash"] };
	}
	if (["glb", "obj", "stl"].includes(ext)) {
		return { label: `3D model (${file.name})`, slugs: ["3d-model-viewer"] };
	}
	if (["mp3", "wav", "ogg", "m4a", "flac", "aac"].includes(ext) || mime.startsWith("audio/")) {
		return { label: `Audio file (${file.name})`, slugs: ["audio-inspector", "audio-trimmer", "audio-converter", "audio-to-mp3", "audio-joiner"] };
	}
	if (["mp4", "webm", "mov", "mkv"].includes(ext) || mime.startsWith("video/")) {
		return { label: `Video file (${file.name})`, slugs: ["video-converter", "video-trim", "video-to-gif", "extract-audio", "video-inspector"] };
	}
	if (["md", "markdown", "txt", "srt", "vtt"].includes(ext)) {
		return { label: `Document/Subtitle (${file.name})`, slugs: ["markdown-editor", "word-counter", "convert-srt-to-vtt", "subtitle-time-shifter"] };
	}
	if (!allTools.length) {
		return { label: `File (${file.name})`, slugs: ["file-inspector", "file-hash"] };
	}
	return { label: `File (${file.name})`, slugs: ["file-inspector", "file-type-detector", "file-hash", "hex-viewer", "encrypt-file"] };
}

export function HomeToolkitSearchHero({ popularSeeds }: HomeToolkitClientProps) {
	const router = useRouter();
	const [query, setQuery] = React.useState("");
	const [indexTools, setIndexTools] = React.useState<SearchableTool[]>(
		() => getCachedSearchIndex()?.tools ?? [],
	);
	const [isDragOver, setIsDragOver] = React.useState(false);
	const [isOpen, setIsOpen] = React.useState(false);
	const [activeIndex, setActiveIndex] = React.useState(0);
	const indexRequestedRef = React.useRef(false);
	const [droppedMatch, setDroppedMatch] = React.useState<{
		label: string;
		items: SearchableTool[];
	} | null>(null);
	const fileInputRef = React.useRef<HTMLInputElement>(null);

	// Lazy: the ~260KB search index loads on first focus/typing/drop, not on
	// mount, so it never competes with LCP. Popular seeds cover the gap.
	const ensureIndex = React.useCallback(() => {
		if (indexRequestedRef.current || indexTools.length) return;
		indexRequestedRef.current = true;
		loadClientSearchIndex()
			.then((data) => setIndexTools(data.tools))
			.catch(() => {
				indexRequestedRef.current = false;
			});
	}, [indexTools.length]);

	const results = React.useMemo(() => {
		const q = query.trim();
		if (!q) return [];
		if (indexTools.length > 0) {
			return searchToolsInPool(q, indexTools, { limit: 10 });
		}
		return popularSeeds
			.filter(
				(t) =>
					t.name.toLowerCase().includes(q.toLowerCase()) ||
					t.description.toLowerCase().includes(q.toLowerCase()),
			)
			.map((t) => ({ tool: t, score: 100, matchType: "token" as const }));
	}, [query, indexTools, popularSeeds]);

	const handleInspectFile = async (file: File | undefined) => {
		if (!file) return;
		let pool = indexTools;
		if (!pool.length) {
			try {
				const loaded = await loadClientSearchIndex();
				pool = loaded.tools;
				setIndexTools(pool);
			} catch {
				pool = [];
			}
		}
		const suggestion = suggestToolsForFile(file, pool);
		const bySlug = new Map(pool.map((t) => [t.id, t]));
		const items = suggestion.slugs
			.map((s) => bySlug.get(s))
			.filter((t): t is SearchableTool => Boolean(t));
		setDroppedMatch({ label: suggestion.label, items });
	};

	return (
		<div className="space-y-4">
			{/* Prominent Inline Global Search */}
			<div
				className="relative"
				onBlur={(e) => {
					if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsOpen(false);
				}}
			>
				<div className="flex items-center gap-2 rounded-2xl border-2 border-foreground/20 bg-popover px-4 py-2 shadow-xs focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30 transition-colors">
					<Search className="h-5 w-5 text-muted-foreground shrink-0" aria-hidden="true" />
					<input
						type="text"
						role="combobox"
						aria-expanded={isOpen && query.trim().length > 0}
						aria-controls="hero-search-listbox"
						aria-activedescendant={
							isOpen && results[activeIndex] ? `hero-search-option-${results[activeIndex].tool.id}` : undefined
						}
						aria-autocomplete="list"
						autoComplete="off"
						value={query}
						onFocus={() => {
							ensureIndex();
							if (query.trim()) setIsOpen(true);
						}}
						onChange={(e) => {
							ensureIndex();
							setQuery(e.target.value);
							setActiveIndex(0);
							setIsOpen(true);
						}}
						onKeyDown={(e) => {
							if (e.key === "ArrowDown" && results.length) {
								e.preventDefault();
								setIsOpen(true);
								setActiveIndex((i) => (i + 1) % results.length);
							} else if (e.key === "ArrowUp" && results.length) {
								e.preventDefault();
								setIsOpen(true);
								setActiveIndex((i) => (i - 1 + results.length) % results.length);
							} else if (e.key === "Enter" && isOpen && results[activeIndex]) {
								e.preventDefault();
								router.push(pageHref(results[activeIndex].tool.route));
							} else if (e.key === "Escape") {
								if (isOpen) setIsOpen(false);
								else setQuery("");
							}
						}}
						aria-label="Search browser tools"
						placeholder={`Search ${TOOL_COUNT} browser tools (e.g. merge pdf, compress image, sqlite, regex, ocr)...`}
						className="w-full min-h-11 bg-transparent text-base text-foreground placeholder:text-muted-foreground outline-none"
					/>
					{query ? (
						<button
							type="button"
							onClick={() => setQuery("")}
							aria-label="Clear hero search"
							className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
						>
							<X className="h-4 w-4" />
						</button>
					) : (
						<button
							type="button"
							onClick={() => window.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT))}
							aria-label="Open full search"
							className="hidden sm:inline-flex min-h-10 items-center gap-1 rounded-full border border-border bg-muted px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground shrink-0 transition-colors"
						>
							<span>⌘K</span>
						</button>
					)}
				</div>

				<p aria-live="polite" className="sr-only">
					{query.trim()
						? results.length
							? `${results.length} tool${results.length === 1 ? "" : "s"} found. Use arrow keys and Enter to open.`
							: `No tools matched ${query}.`
						: ""}
				</p>

				{/* Live dropdown: absolutely positioned so typing never pushes page content */}
				{isOpen && query.trim().length > 0 && (
					<div
						id="hero-search-listbox"
						role="listbox"
						aria-label="Tool search results"
						className="absolute inset-x-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-border bg-popover p-2 shadow-lg space-y-1"
					>
						{results.length === 0 ? (
							<div className="px-3 py-4 text-sm text-muted-foreground text-center">
								No tools matched &ldquo;{query}&rdquo;. Try a task word like
								&ldquo;pdf&rdquo;, &ldquo;image&rdquo; or &ldquo;json&rdquo;, or{" "}
								<button
									type="button"
									onClick={() => window.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT))}
									className="underline font-medium text-foreground"
								>
									open full search
								</button>{" "}
								to browse by category.
							</div>
						) : (
							results.map((res, i) => (
								<Link
									key={res.tool.id}
									id={`hero-search-option-${res.tool.id}`}
									role="option"
									aria-selected={i === activeIndex}
									href={pageHref(res.tool.route)}
									onMouseEnter={() => setActiveIndex(i)}
									className={`flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors ${
										i === activeIndex ? "bg-muted" : "hover:bg-muted/70"
									}`}
								>
									<div className="min-w-0">
										<div className="text-sm font-semibold text-foreground truncate">{res.tool.name}</div>
										<p className="text-xs text-muted-foreground truncate">{res.tool.description}</p>
									</div>
									<span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground capitalize">
										{res.tool.category.replace(/-tools$/, "")}
									</span>
								</Link>
							))
						)}
					</div>
				)}
			</div>

			{/* Compact Drop-Any-File Smart Router */}
			<div
				onDragOver={(e) => {
					e.preventDefault();
					setIsDragOver(true);
				}}
				onDragLeave={() => setIsDragOver(false)}
				onDrop={(e) => {
					e.preventDefault();
					setIsDragOver(false);
					const file = e.dataTransfer.files?.[0];
					void handleInspectFile(file);
				}}
				className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-dashed px-4 py-3 text-sm transition-colors ${
					isDragOver
						? "border-primary bg-primary/10"
						: "border-border/80 bg-card/60 hover:border-foreground/30"
				}`}
			>
				<div className="flex items-center gap-2.5 text-muted-foreground">
					<FileUp className="h-4 w-4 shrink-0 text-foreground" />
					<span>
						Drop any image, PDF, CSV, JSON, SQLite, archive, audio, or video to jump to matching tools.
					</span>
				</div>
				<div className="shrink-0">
					<input
						ref={fileInputRef}
						type="file"
						className="sr-only"
						aria-label="Inspect local file type for matching tools"
						onChange={(e) => {
							void handleInspectFile(e.target.files?.[0]);
							e.target.value = "";
						}}
					/>
					<button
						type="button"
						onClick={() => fileInputRef.current?.click()}
						className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
					>
						Choose a file
					</button>
				</div>
			</div>

			{droppedMatch && (
				<div className="rounded-2xl border border-border bg-card p-4 space-y-3">
					<div className="flex items-center justify-between gap-2">
						<span className="text-sm font-semibold text-foreground">
							Recommended tools for {droppedMatch.label}
						</span>
						<button
							type="button"
							onClick={() => setDroppedMatch(null)}
							aria-label="Close file suggestions"
							className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
						>
							<X className="h-4 w-4" />
						</button>
					</div>
					<div className="flex flex-wrap gap-2">
						{droppedMatch.items.map((tool) => (
							<Link
								key={tool.id}
								href={pageHref(tool.route)}
								className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground hover:border-foreground/40 transition-colors"
							>
								<span>{tool.name}</span>
								<ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
							</Link>
						))}
					</div>
				</div>
			)}
		</div>
	);
}

export function HomePersonalToolboxClient() {
	const { favorites, recents, toggleFavorite } = useUserToolbox();
	const [indexTools, setIndexTools] = React.useState<SearchableTool[]>(
		() => getCachedSearchIndex()?.tools ?? [],
	);

	React.useEffect(() => {
		if ((favorites.length > 0 || recents.length > 0) && !indexTools.length) {
			loadClientSearchIndex()
				.then((d) => setIndexTools(d.tools))
				.catch(() => {});
		}
	}, [favorites.length, recents.length, indexTools.length]);

	const byId = React.useMemo(() => new Map(indexTools.map((t) => [t.id, t])), [indexTools]);
	const favItems = React.useMemo(
		() => favorites.map((id) => byId.get(id)).filter((t): t is SearchableTool => Boolean(t)).slice(0, 8),
		[favorites, byId],
	);

	if (favItems.length === 0 && recents.length === 0) {
		// Returning user whose favourites have not resolved yet: reserve the
		// section height instead of popping in and shifting content below.
		if (favorites.length > 0) {
			return (
				<section aria-label="Your toolbox" aria-busy="true" className="min-h-36 rounded-2xl border border-border bg-card p-5">
					<p className="text-sm text-muted-foreground">Loading your toolbox…</p>
				</section>
			);
		}
		return null;
	}

	return (
		<section aria-label="Your toolbox" className="grid grid-cols-1 md:grid-cols-2 gap-4">
			{favItems.length > 0 && (
				<div className="rounded-2xl border border-border bg-card p-5 space-y-3">
					<div className="flex items-center justify-between">
						<h2 className="text-base font-bold text-foreground inline-flex items-center gap-2">
							<Star className="h-4 w-4 fill-amber-400 text-amber-500" />
							Favorites
						</h2>
					</div>
					<div className="flex flex-wrap gap-2">
						{favItems.map((tool) => (
							<div
								key={tool.id}
								className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-border bg-background py-1 pl-3.5 pr-1 text-sm"
							>
								<Link href={pageHref(tool.route)} className="font-medium text-foreground hover:underline">
									{tool.name}
								</Link>
								<button
									type="button"
									onClick={() => toggleFavorite(tool.id)}
									aria-label={`Remove ${tool.name} from favorites`}
									className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:text-foreground ml-1"
								>
									<X className="h-3.5 w-3.5" />
								</button>
							</div>
						))}
					</div>
				</div>
			)}

			{recents.length > 0 && (
				<div className="rounded-2xl border border-border bg-card p-5 space-y-3">
					<div className="flex items-center justify-between">
						<h2 className="text-base font-bold text-foreground inline-flex items-center gap-2">
							<Clock className="h-4 w-4 text-muted-foreground" />
							Recently Used
						</h2>
					</div>
					<div className="flex flex-wrap gap-2">
						{recents.slice(0, 8).map((item) => (
							<Link
								key={item.id}
								href={pageHref(item.route)}
								className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground hover:border-foreground/40 transition-colors"
							>
								<span>{item.name}</span>
								<ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
							</Link>
						))}
					</div>
				</div>
			)}
		</section>
	);
}

export function HomeSearchableDirectoryClient() {
	const [query, setQuery] = React.useState("");
	const [activeCategory, setActiveCategory] = React.useState<string>("all");
	const [categories, setCategories] = React.useState<SearchCategoryMeta[]>(
		() => getCachedSearchIndex()?.categories ?? [],
	);
	const [tools, setTools] = React.useState<SearchableTool[]>(
		() => getCachedSearchIndex()?.tools ?? [],
	);
	const [expanded, setExpanded] = React.useState(false);
	const sectionRef = React.useRef<HTMLElement>(null);
	const requestedRef = React.useRef(false);

	// Lazy: fetch the search index when the directory nears the viewport or
	// the visitor interacts with its filter — never eagerly on mount.
	const ensureIndex = React.useCallback(() => {
		if (requestedRef.current) return;
		requestedRef.current = true;
		loadClientSearchIndex()
			.then((payload) => {
				setCategories(payload.categories);
				setTools(payload.tools);
			})
			.catch(() => {
				requestedRef.current = false;
			});
	}, []);

	React.useEffect(() => {
		if (tools.length) return;
		const el = sectionRef.current;
		if (!el || typeof IntersectionObserver === "undefined") return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					ensureIndex();
					observer.disconnect();
				}
			},
			{ rootMargin: "400px" },
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, [ensureIndex, tools.length]);

	const filtered = React.useMemo(() => {
		if (!query.trim()) {
			const base =
				activeCategory === "all"
					? tools
					: tools.filter((t) => t.category === activeCategory);
			return base;
		}
		return searchToolsInPool(query, tools, { limit: 120, category: activeCategory }).map((r) => r.tool);
	}, [query, activeCategory, tools]);

	if (!tools.length) {
		// Reserved-height skeleton: the section occupies its space from first
		// paint, so loading the index causes no layout shift above the FAQ.
		return (
			<section ref={sectionRef} aria-labelledby="directory-heading" aria-busy="true" className="min-h-[42rem] space-y-4">
				<div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
					<div>
						<h2 id="directory-heading" className="text-xl font-bold text-foreground inline-flex items-center gap-2">
							<Sparkles className="h-5 w-5 text-primary" />
							Explore the Full Toolkit
						</h2>
						<p className="text-sm text-muted-foreground mt-0.5">
							Filter {TOOL_COUNT} tools by category or search by keyword.
						</p>
					</div>
					<div className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-popover px-3 py-1 w-full sm:w-72 focus-within:ring-2 focus-within:ring-primary/30">
						<Search className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
						<input
							type="text"
							value={query}
							onFocus={ensureIndex}
							onChange={(e) => {
								ensureIndex();
								setQuery(e.target.value);
							}}
							aria-label="Filter complete tool directory"
							placeholder="Filter directory..."
							className="w-full bg-transparent text-base sm:text-sm text-foreground placeholder:text-muted-foreground outline-none"
						/>
					</div>
				</div>
				<div aria-hidden="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
					{Array.from({ length: 6 }).map((_, i) => (
						<div key={i} className="min-h-28 animate-pulse rounded-2xl border border-border bg-card p-4" />
					))}
				</div>
				<p role="status" className="text-sm text-muted-foreground">Loading the tool directory…</p>
			</section>
		);
	}

	const visibleLimit = expanded || query.trim().length > 0 || activeCategory !== "all" ? 60 : 18;
	const visibleTools = filtered.slice(0, visibleLimit);

	return (
		<section ref={sectionRef} aria-labelledby="directory-heading" className="space-y-4">
			<div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
				<div>
					<h2 id="directory-heading" className="text-xl font-bold text-foreground inline-flex items-center gap-2">
						<Sparkles className="h-5 w-5 text-primary" />
						Explore the Full Toolkit
					</h2>
					<p className="text-sm text-muted-foreground mt-0.5">
						Filter {tools.length} tools by category or search by keyword.
					</p>
				</div>

				<div className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-popover px-3 py-1 w-full sm:w-72 focus-within:ring-2 focus-within:ring-primary/30">
					<Search className="h-4 w-4 text-muted-foreground shrink-0" />
					<input
						type="text"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						aria-label="Filter complete tool directory"
						placeholder="Filter directory..."
						className="w-full bg-transparent text-base sm:text-sm text-foreground placeholder:text-muted-foreground outline-none"
					/>
					{query && (
						<button
							type="button"
							onClick={() => setQuery("")}
							aria-label="Clear directory filter"
							className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted-foreground hover:text-foreground"
						>
							<X className="h-3.5 w-3.5" />
						</button>
					)}
				</div>
			</div>

			{/* Category Filter Pills */}
			<div className="flex items-center gap-1.5 overflow-x-auto pb-1">
				<button
					type="button"
					aria-pressed={activeCategory === "all"}
					onClick={() => setActiveCategory("all")}
					className={`shrink-0 min-h-10 px-3.5 py-2.5 rounded-full text-xs font-medium border transition-colors ${
						activeCategory === "all"
							? "bg-foreground text-background border-foreground"
							: "bg-card text-foreground border-border hover:bg-muted"
					}`}
				>
					All ({tools.length})
				</button>
				{categories.map((cat) => {
					const active = activeCategory === cat.slug;
					return (
						<button
							key={cat.slug}
							type="button"
							aria-pressed={active}
							onClick={() => setActiveCategory(active ? "all" : cat.slug)}
							className={`shrink-0 min-h-10 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs font-medium border transition-colors ${
								active
									? "bg-foreground text-background border-foreground"
									: "bg-card text-foreground border-border hover:bg-muted"
							}`}
						>
							<span
								aria-hidden="true"
								className="h-2 w-2 rounded-full border border-foreground/20"
								style={{ backgroundColor: cat.accent }}
							/>
							<span>{cat.name.replace(/\s+Tools$/i, "")}</span>
							<span className="opacity-70">{cat.count}</span>
						</button>
					);
				})}
			</div>

			<p aria-live="polite" className="sr-only">
				{filtered.length} tool{filtered.length === 1 ? "" : "s"} shown
				{activeCategory !== "all" ? " in the selected category" : ""}
				{query.trim() ? ` matching ${query}` : ""}.
			</p>

			{/* Grid */}
			{filtered.length === 0 ? (
				<div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center space-y-3">
					<p className="text-sm text-muted-foreground">
						No tools matched{query.trim() ? <> &ldquo;{query}&rdquo;</> : ""} in this category.
					</p>
					<button
						type="button"
						onClick={() => {
							setQuery("");
							setActiveCategory("all");
						}}
						className="min-h-10 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
					>
						Clear filter
					</button>
				</div>
			) : (
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
				{visibleTools.map((tool) => (
					<Link
						key={tool.id}
						href={pageHref(tool.route)}
						className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-4 hover:border-foreground/30 hover:shadow-xs transition-all"
					>
						<div className="space-y-1">
							<div className="flex items-center justify-between gap-2">
								<span className="text-base font-semibold text-foreground group-hover:underline truncate">
									{tool.name}
								</span>
								<ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 group-hover:translate-x-0.5 transition-transform" />
							</div>
							<p className="text-sm text-muted-foreground line-clamp-2">{tool.description}</p>
						</div>
						<div className="mt-3 pt-2 border-t border-border/50 text-xs text-muted-foreground capitalize">
							{tool.category.replace(/-tools$/, "")}
						</div>
					</Link>
				))}
			</div>
			)}

			{filtered.length > visibleLimit && (
				<div className="flex items-center justify-center gap-3 pt-2">
					<button
						type="button"
						onClick={() => setExpanded(true)}
						className="min-h-11 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
					>
						Show more in view ({filtered.length - visibleLimit} remaining)
					</button>
					<Link
						href={pageHref("/tools")}
						className="inline-flex min-h-11 items-center rounded-xl border border-border bg-popover px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
					>
						Browse full A–Z index
					</Link>
				</div>
			)}
		</section>
	);
}
