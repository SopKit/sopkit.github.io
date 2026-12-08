"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, History, Search, Sparkles, Star, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUserToolbox } from "@/hooks/useUserToolbox";
import {
	searchToolsInPool,
	type SearchCategoryMeta,
	type SearchResult,
	type SearchableTool,
} from "@/features/search/matcher";
import { getCachedSearchIndex, loadClientSearchIndex } from "@/lib/search-index-client";
import { pageHref } from "@/seo/canonical";
import { trackSearch, trackToolView } from "@/lib/analytics";
import { OPEN_SEARCH_EVENT } from "./search-events";

export interface UnifiedSearchModalProps {
	initialOpen?: boolean;
	onOpenChange?: (open: boolean) => void;
}

const QUICK_SEARCHES = [
	{ label: "Compress Image", query: "compress image" },
	{ label: "Merge PDF", query: "combine pdf" },
	{ label: "Format JSON", query: "format json" },
	{ label: "Regex Tester", query: "regex tester" },
	{ label: "SQLite", query: "sqlite" },
	{ label: "OCR", query: "ocr" },
];

export function UnifiedSearchModal({ initialOpen = false, onOpenChange }: UnifiedSearchModalProps) {
	const router = useRouter();
	const [isOpen, setIsOpen] = React.useState(initialOpen);
	const [query, setQuery] = React.useState("");
	const [selectedCategory, setSelectedCategory] = React.useState<string>("all");
	const [activeIndex, setActiveIndex] = React.useState(0);
	const [indexTools, setIndexTools] = React.useState<SearchableTool[]>(
		() => getCachedSearchIndex()?.tools ?? [],
	);
	const [indexCategories, setIndexCategories] = React.useState<SearchCategoryMeta[]>(
		() => getCachedSearchIndex()?.categories ?? [],
	);
	const [isLoadingIndex, setIsLoadingIndex] = React.useState(false);

	const inputRef = React.useRef<HTMLInputElement>(null);
	const listRef = React.useRef<HTMLDivElement>(null);

	const {
		recents,
		favorites,
		searchHistory,
		recordSearch,
		clearSearch,
		recordRecent,
		toggleFavorite,
	} = useUserToolbox();

	React.useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setIsOpen((prev) => !prev);
			}
		};
		const handleOpenEvent = () => setIsOpen(true);

		window.addEventListener("keydown", handleKeyDown);
		window.addEventListener(OPEN_SEARCH_EVENT, handleOpenEvent);
		return () => {
			window.removeEventListener("keydown", handleKeyDown);
			window.removeEventListener(OPEN_SEARCH_EVENT, handleOpenEvent);
		};
	}, []);

	React.useEffect(() => {
		if (!isOpen) return;
		if (indexTools.length === 0) {
			setIsLoadingIndex(true);
			loadClientSearchIndex()
				.then((payload) => {
					setIndexTools(payload.tools);
					setIndexCategories(payload.categories);
				})
				.catch(() => {
					// Fail softly without blocking dialog dismissal
				})
				.finally(() => setIsLoadingIndex(false));
		}
		const timer = setTimeout(() => inputRef.current?.focus(), 30);
		return () => clearTimeout(timer);
	}, [isOpen, indexTools.length]);

	const results: SearchResult[] = React.useMemo(() => {
		const q = query.trim();
		if (!q && selectedCategory === "all") return [];
		if (!q && selectedCategory !== "all") {
			return indexTools
				.filter((t) => t.category === selectedCategory || t.category.replace(/-tools$/, "") === selectedCategory)
				.slice(0, 18)
				.map((tool) => ({
					tool: tool as SearchResult["tool"],
					score: tool.popular ? 100 : 10,
					matchType: "token",
				}));
		}
		return searchToolsInPool(q, indexTools, { limit: 16, category: selectedCategory });
	}, [query, selectedCategory, indexTools]);

	const favoriteTools = React.useMemo(() => {
		if (!favorites.length || !indexTools.length) return [];
		const byId = new Map(indexTools.map((t) => [t.id, t]));
		return favorites.map((id) => byId.get(id)).filter((t): t is SearchableTool => Boolean(t)).slice(0, 6);
	}, [favorites, indexTools]);

	const popularFallback = React.useMemo(
		() => indexTools.filter((t) => t.popular).slice(0, 8),
		[indexTools],
	);

	React.useEffect(() => {
		setActiveIndex(0);
	}, [query, selectedCategory]);

	React.useEffect(() => {
		const activeEl = listRef.current?.querySelector(`[data-search-index="${activeIndex}"]`);
		if (activeEl instanceof HTMLElement) {
			activeEl.scrollIntoView({ block: "nearest" });
		}
	}, [activeIndex]);

	const navigateToTool = React.useCallback(
		(tool: { id: string; name: string; route: string; category?: string }) => {
			if (query.trim()) {
				recordSearch(query.trim());
				trackSearch(query.trim(), results.length);
			}
			recordRecent(tool);
			trackToolView({ id: tool.id, name: tool.name, category: tool.category });
			setIsOpen(false);
			onOpenChange?.(false);
			router.push(pageHref(tool.route));
		},
		[query, results.length, recordSearch, recordRecent, onOpenChange, router],
	);

	const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === "ArrowDown" && results.length > 0) {
			e.preventDefault();
			setActiveIndex((prev) => (prev + 1) % results.length);
		} else if (e.key === "ArrowUp" && results.length > 0) {
			e.preventDefault();
			setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
		} else if (e.key === "Enter" && results.length > 0) {
			e.preventDefault();
			const picked = results[activeIndex]?.tool;
			if (picked) {
				navigateToTool({
					id: picked.id,
					name: picked.name,
					route: picked.route,
					category: picked.category,
				});
			}
		} else if (e.key === "Escape") {
			e.preventDefault();
			setIsOpen(false);
			onOpenChange?.(false);
		}
	};

	const categoryAccentMap = React.useMemo(
		() => new Map(indexCategories.map((c) => [c.slug, c.accent])),
		[indexCategories],
	);

	const showResultsList = query.trim().length > 0 || selectedCategory !== "all";

	return (
		<Dialog
			open={isOpen}
			onOpenChange={(open) => {
				setIsOpen(open);
				onOpenChange?.(open);
			}}
		>
			<DialogContent className="p-0 overflow-hidden max-w-2xl bg-popover border border-border shadow-xl rounded-2xl">
				<DialogHeader className="sr-only">
					<DialogTitle>Search SopKit tools</DialogTitle>
				</DialogHeader>

				{/* Search input bar */}
				<div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
					<Search className="h-5 w-5 text-muted-foreground shrink-0" />
					<input
						ref={inputRef}
						type="text"
						role="combobox"
						aria-label="Search tools by name, keyword, or format"
						aria-expanded={isOpen}
						aria-controls="sopkit-search-results"
						aria-activedescendant={
							showResultsList && results[activeIndex]
								? `search-item-${results[activeIndex].tool.id}`
								: undefined
						}
						placeholder={`Search ${indexTools.length ? `${indexTools.length} ` : ""}tools (e.g. pdf, avif, sqlite, regex, ocr)...`}
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						onKeyDown={handleInputKeyDown}
						className="w-full bg-transparent text-base text-foreground placeholder:text-muted-foreground outline-none"
					/>
					{query && (
						<button
							type="button"
							onClick={() => setQuery("")}
							aria-label="Clear search query"
							className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
						>
							<X className="h-4 w-4" />
						</button>
					)}
				</div>

				{/* Category Filter Strip */}
				{indexCategories.length > 0 && (
					<div className="flex items-center gap-1.5 px-4 py-2 border-b border-border bg-muted/40 overflow-x-auto">
						<button
							type="button"
							onClick={() => setSelectedCategory("all")}
							className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
								selectedCategory === "all"
									? "bg-foreground text-background border-foreground"
									: "bg-card text-foreground border-border hover:bg-muted"
							}`}
						>
							All ({indexTools.length})
						</button>
						{indexCategories.map((cat) => {
							const active = selectedCategory === cat.slug;
							return (
								<button
									key={cat.slug}
									type="button"
									onClick={() => setSelectedCategory(active ? "all" : cat.slug)}
									className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
										active
											? "bg-foreground text-background border-foreground"
											: "bg-card text-foreground border-border hover:bg-muted"
									}`}
								>
									<span
										aria-hidden="true"
										className="inline-block h-2 w-2 rounded-full border border-foreground/20"
										style={{ backgroundColor: cat.accent }}
									/>
									<span>{cat.name.replace(/\s+Tools$/i, "")}</span>
									<span className="opacity-70">{cat.count}</span>
								</button>
							);
						})}
					</div>
				)}

				{/* Scrollable Body */}
				<div
					ref={listRef}
					id="sopkit-search-results"
					role="listbox"
					className="max-h-[60vh] overflow-y-auto p-3 space-y-4 bg-background"
				>
					{isLoadingIndex && indexTools.length === 0 ? (
						<div className="py-10 text-center text-sm text-muted-foreground">
							Loading tool directory...
						</div>
					) : showResultsList ? (
						results.length === 0 ? (
							<div className="py-10 text-center space-y-2">
								<p className="text-base font-semibold text-foreground">
									No matching tools found for &ldquo;{query}&rdquo;
								</p>
								<p className="text-sm text-muted-foreground">
									Try broader terms like pdf, image, csv, sqlite, json, hash, or clear the category filter.
								</p>
							</div>
						) : (
							<div className="space-y-1">
								<div className="px-2 pb-1 text-xs font-medium text-muted-foreground flex items-center justify-between">
									<span>
										{results.length} {results.length === 1 ? "result" : "results"}
									</span>
									<span className="hidden sm:inline">↑↓ to navigate · Enter to open</span>
								</div>
								{results.map((res, idx) => {
									const isActive = idx === activeIndex;
									const isFav = favorites.includes(res.tool.id);
									const accent = categoryAccentMap.get(res.tool.category) || "var(--cat-yellow)";

									return (
										<div
											key={res.tool.id}
											id={`search-item-${res.tool.id}`}
											data-search-index={idx}
											role="option"
											aria-selected={isActive}
											onMouseEnter={() => setActiveIndex(idx)}
											className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border transition-colors ${
												isActive
													? "bg-card border-foreground/30 shadow-xs"
													: "border-transparent hover:bg-card/80"
											}`}
										>
											<button
												type="button"
												onClick={() => navigateToTool(res.tool)}
												className="flex flex-1 min-w-0 items-center gap-3 text-left"
											>
												<span
													aria-hidden="true"
													className="h-8 w-2 shrink-0 rounded-full"
													style={{ backgroundColor: accent }}
												/>
												<div className="min-w-0 flex-1">
													<div className="flex items-center gap-2">
														<span className="text-sm font-semibold text-foreground truncate">
															{res.tool.name}
														</span>
														<span className="shrink-0 text-[11px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">
															{res.tool.category.replace(/-tools$/, "")}
														</span>
													</div>
													<p className="text-xs text-muted-foreground truncate mt-0.5">
														{res.tool.description}
													</p>
												</div>
											</button>

											<div className="flex items-center gap-1 shrink-0">
												<button
													type="button"
													onClick={() => toggleFavorite(res.tool.id)}
													aria-label={isFav ? `Remove ${res.tool.name} from favorites` : `Add ${res.tool.name} to favorites`}
													className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
												>
													<Star className={`h-4 w-4 ${isFav ? "fill-amber-400 text-amber-500" : ""}`} />
												</button>
												<button
													type="button"
													onClick={() => navigateToTool(res.tool)}
													aria-label={`Open ${res.tool.name}`}
													className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
												>
													<ArrowRight className="h-4 w-4" />
												</button>
											</div>
										</div>
									);
								})}
							</div>
						)
					) : (
						<div className="space-y-5 p-1">
							{searchHistory.length > 0 && (
								<div className="space-y-2">
									<div className="flex items-center justify-between px-1">
										<span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
											<History className="h-3.5 w-3.5" />
											Recent Searches
										</span>
										<button
											type="button"
											onClick={clearSearch}
											className="text-xs text-muted-foreground hover:text-foreground transition-colors"
										>
											Clear
										</button>
									</div>
									<div className="flex flex-wrap gap-1.5">
										{searchHistory.map((term) => (
											<button
												key={term}
												type="button"
												onClick={() => setQuery(term)}
												className="px-3 py-1 rounded-full bg-card border border-border text-xs font-medium text-foreground hover:bg-muted transition-colors"
											>
												{term}
											</button>
										))}
									</div>
								</div>
							)}

							{recents.length > 0 && (
								<div className="space-y-2">
									<span className="inline-flex items-center gap-1.5 px-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
										<Clock className="h-3.5 w-3.5" />
										Recently Opened
									</span>
									<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
										{recents.slice(0, 6).map((item) => (
											<button
												key={item.id}
												type="button"
												onClick={() => navigateToTool(item)}
												className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-card border border-border hover:border-foreground/30 text-left transition-colors"
											>
												<div className="min-w-0">
													<div className="text-sm font-medium text-foreground truncate">{item.name}</div>
													{item.category && (
														<div className="text-xs text-muted-foreground capitalize truncate">
															{item.category.replace(/-tools$/, "")}
														</div>
													)}
												</div>
												<ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
											</button>
										))}
									</div>
								</div>
							)}

							{favoriteTools.length > 0 && (
								<div className="space-y-2">
									<span className="inline-flex items-center gap-1.5 px-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
										<Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
										Favorites
									</span>
									<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
										{favoriteTools.map((tool) => (
											<button
												key={tool.id}
												type="button"
												onClick={() => navigateToTool(tool)}
												className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-card border border-border hover:border-foreground/30 text-left transition-colors"
											>
												<span className="text-sm font-medium text-foreground truncate">{tool.name}</span>
												<ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
											</button>
										))}
									</div>
								</div>
							)}

							<div className="space-y-2">
								<span className="inline-flex items-center gap-1.5 px-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
									<Sparkles className="h-3.5 w-3.5" />
									Popular Workflows
								</span>
								<div className="flex flex-wrap gap-1.5">
									{QUICK_SEARCHES.map((item) => (
										<button
											key={item.query}
											type="button"
											onClick={() => setQuery(item.query)}
											className="px-3 py-1.5 rounded-full bg-card border border-border text-xs font-medium text-foreground hover:bg-muted transition-colors"
										>
											{item.label}
										</button>
									))}
								</div>
								{popularFallback.length > 0 && (
									<div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
										{popularFallback.map((tool) => (
											<button
												key={tool.id}
												type="button"
												onClick={() => navigateToTool(tool)}
												className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-card border border-border hover:border-foreground/30 text-left transition-colors"
											>
												<span className="text-sm font-medium text-foreground truncate">{tool.name}</span>
												<ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
											</button>
										))}
									</div>
								)}
							</div>
						</div>
					)}
				</div>

				{/* Footer shortcuts */}
				<div className="flex items-center justify-between px-4 py-2 border-t border-border bg-card text-xs text-muted-foreground">
					<span>Press Esc to close</span>
					<span>Local browser directory</span>
				</div>
			</DialogContent>
		</Dialog>
	);
}
