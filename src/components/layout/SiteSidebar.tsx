"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
	ArrowRight,
	ChevronDown,
	ChevronRight,
	Clock,
	Compass,
	FolderKanban,
	LayoutGrid,
	PanelLeftClose,
	PanelLeftOpen,
	Search,
	Star,
	X,
} from "lucide-react";
import { HUB_CATEGORIES, PRIMARY_NAV, type HubCategory } from "@/components/layout/site-nav";
import { CampusLoopSponsorCard } from "@/components/shared/CampusLoopSponsorCard";
import { openUnifiedSearch } from "@/components/shared/search-events";
import { TOOL_COUNT_STRING } from "@/constants/config";
import { CATEGORY_TOOL_COUNTS } from "@/constants/tool-stats";
import type { SearchableTool } from "@/features/search/matcher";
import { useUserToolbox } from "@/hooks/useUserToolbox";
import { getCachedSearchIndex, loadClientSearchIndex } from "@/lib/search-index-client";
import { pageHref } from "@/seo/canonical";
import { cn } from "@/lib/utils";

const SIDEBAR_COLLAPSE_KEY = "sopkit-sidebar-collapsed";

interface SidebarGroup {
	id: string;
	label: string;
	keys: readonly string[];
	defaultOpen?: boolean;
}

const SIDEBAR_GROUPS: readonly SidebarGroup[] = [
	{
		id: "docs-media",
		label: "Documents, Image & Audio",
		keys: ["pdf", "image", "design", "audio", "files", "social"],
		defaultOpen: true,
	},
	{
		id: "dev-data",
		label: "Developer, Data & Text",
		keys: ["developer", "data", "text", "extraction", "seo", "ai-tools"],
		defaultOpen: true,
	},
	{
		id: "security-privacy",
		label: "Security & Privacy",
		keys: ["security", "privacy-tools"],
		defaultOpen: false,
	},
	{
		id: "calc-utility",
		label: "Calculators & Everyday",
		keys: ["calculators", "business", "utilities", "exam-tools", "generators", "health"],
		defaultOpen: false,
	},
];

const CATEGORY_ACCENTS: Record<string, string> = {
	pdf: "var(--cat-coral)",
	image: "var(--cat-blue)",
	data: "var(--cat-acid)",
	developer: "var(--cat-lavender)",
	text: "var(--cat-yellow)",
	design: "var(--cat-pink)",
	files: "var(--cat-mint)",
	security: "var(--cat-cyan)",
	"privacy-tools": "var(--cat-cyan)",
	utilities: "var(--cat-orange)",
	calculators: "var(--cat-orange)",
	business: "var(--cat-orange)",
	social: "var(--cat-pink)",
	seo: "var(--cat-lavender)",
	audio: "var(--cat-blue)",
	generators: "var(--cat-yellow)",
	"ai-tools": "var(--cat-lavender)",
	extraction: "var(--cat-acid)",
	"exam-tools": "var(--cat-orange)",
	health: "var(--cat-mint)",
};

const QUICK_RAIL_ITEMS: readonly { short: string; name: string; href: string; accent: string }[] = [
	{ short: "PDF", name: "PDF tools", href: "/pdf-tools", accent: "var(--cat-coral)" },
	{ short: "IMG", name: "Image tools", href: "/image-tools", accent: "var(--cat-blue)" },
	{ short: "DEV", name: "Developer tools", href: "/developer-tools", accent: "var(--cat-lavender)" },
	{ short: "DAT", name: "Data & SQLite", href: "/data-tools", accent: "var(--cat-acid)" },
	{ short: "TXT", name: "Text tools", href: "/text-tools", accent: "var(--cat-yellow)" },
	{ short: "SEC", name: "Security tools", href: "/security-tools", accent: "var(--cat-cyan)" },
	{ short: "SEO", name: "SEO tools", href: "/seo-tools", accent: "var(--cat-lavender)" },
	{ short: "AUD", name: "Audio tools", href: "/audio-tools", accent: "var(--cat-blue)" },
];

const HUB_BY_KEY = new Map<string, HubCategory>(HUB_CATEGORIES.map((hub) => [hub.key, hub]));

function normalizeRoute(route: string): string {
	const trimmed = route.replace(/\/$/, "");
	return trimmed || "/";
}

function isRouteActive(pathname: string, route: string): boolean {
	const current = normalizeRoute(pathname);
	const target = normalizeRoute(route);
	if (target === "/") return current === "/";
	return current === target || current.startsWith(`${target}/`);
}

interface SidebarExplorerTreeProps {
	onNavigate?: () => void;
	idPrefix?: string;
}

/**
 * Organized category & toolbox navigator shared between the desktop sidebar
 * and mobile drawer. Never imports tools.json directly; loads /search-index.json
 * lazily only when expanding category tools, searching inline, or resolving favorites.
 */
export function SidebarExplorerTree({ onNavigate, idPrefix = "sidebar" }: SidebarExplorerTreeProps) {
	const pathname = usePathname() || "/";
	const { favorites, recents, isHydrated } = useUserToolbox();
	const [filterQuery, setFilterQuery] = React.useState("");
	const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(() => {
		const initial: Record<string, boolean> = {};
		for (const group of SIDEBAR_GROUPS) {
			initial[group.id] = Boolean(group.defaultOpen);
		}
		return initial;
	});
	const [expandedCategory, setExpandedCategory] = React.useState<string | null>(null);
	const [toolboxOpen, setToolboxOpen] = React.useState(true);
	const [indexedTools, setIndexedTools] = React.useState<SearchableTool[] | null>(() => {
		return getCachedSearchIndex()?.tools ?? null;
	});
	const [loadingIndex, setLoadingIndex] = React.useState(false);

	const ensureIndexLoaded = React.useCallback(async () => {
		if (indexedTools || loadingIndex) return;
		const cached = getCachedSearchIndex();
		if (cached?.tools) {
			setIndexedTools(cached.tools);
			return;
		}
		setLoadingIndex(true);
		try {
			const payload = await loadClientSearchIndex();
			setIndexedTools(payload.tools || []);
		} catch {
			// Fall back silently to category links if search-index is unavailable.
		} finally {
			setLoadingIndex(false);
		}
	}, [indexedTools, loadingIndex]);

	// Resolve saved favorite IDs when user has pinned tools.
	React.useEffect(() => {
		if (isHydrated && favorites.length > 0 && !indexedTools) {
			void ensureIndexLoaded();
		}
	}, [isHydrated, favorites.length, indexedTools, ensureIndexLoaded]);

	const trimmedFilter = filterQuery.trim().toLowerCase();

	React.useEffect(() => {
		if (trimmedFilter.length >= 2 && !indexedTools) {
			void ensureIndexLoaded();
		}
	}, [trimmedFilter, indexedTools, ensureIndexLoaded]);

	const favoriteTools = React.useMemo(() => {
		if (!isHydrated || favorites.length === 0 || !indexedTools) return [];
		const byId = new Map(indexedTools.map((t) => [t.id, t]));
		return favorites
			.map((id) => byId.get(id))
			.filter((t): t is SearchableTool => Boolean(t))
			.slice(0, 6);
	}, [isHydrated, favorites, indexedTools]);

	const toolsByCategory = React.useMemo(() => {
		const map = new Map<string, SearchableTool[]>();
		if (!indexedTools) return map;
		for (const tool of indexedTools) {
			if (!tool.route || /^\/[a-z-]+-tools$/.test(tool.route)) continue;
			const list = map.get(tool.category);
			if (list) {
				list.push(tool);
			} else {
				map.set(tool.category, [tool]);
			}
		}
		return map;
	}, [indexedTools]);

	const matchingTools = React.useMemo(() => {
		if (trimmedFilter.length < 2 || !indexedTools) return [];
		return indexedTools
			.filter((tool) => {
				if (/^\/[a-z-]+-tools$/.test(tool.route)) return false;
				return (
					tool.name.toLowerCase().includes(trimmedFilter) ||
					tool.id.toLowerCase().includes(trimmedFilter) ||
					tool.category.toLowerCase().includes(trimmedFilter)
				);
			})
			.slice(0, 12);
	}, [trimmedFilter, indexedTools]);

	const toggleGroup = (groupId: string) => {
		setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
	};

	const toggleCategoryExpand = (catKey: string) => {
		void ensureIndexLoaded();
		setExpandedCategory((prev) => (prev === catKey ? null : catKey));
	};

	return (
		<div className="flex flex-col h-full min-h-0">
			{/* Search & Filter Controls */}
			<div className="p-3 space-y-2 border-b border-border/70 shrink-0">
				<button
					type="button"
					onClick={() => {
						onNavigate?.();
						openUnifiedSearch();
					}}
					className="flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2 text-left text-xs font-medium text-muted-foreground hover:border-foreground/30 hover:text-foreground transition-colors"
				>
					<span className="inline-flex items-center gap-2 truncate">
						<Search className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
						<span className="truncate">Search {TOOL_COUNT_STRING} tools...</span>
					</span>
					<kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground shrink-0">
						⌘K
					</kbd>
				</button>

				<div className="relative">
					<input
						id={`${idPrefix}-category-filter`}
						type="search"
						value={filterQuery}
						onChange={(e) => setFilterQuery(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Escape" && filterQuery) {
								setFilterQuery("");
							}
						}}
						placeholder="Filter sidebar..."
						aria-label="Filter sidebar categories and tools"
						className="w-full rounded-lg border border-border/80 bg-background px-2.5 py-1.5 pr-7 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
					/>
					{filterQuery ? (
						<button
							type="button"
							aria-label="Clear sidebar filter"
							onClick={() => setFilterQuery("")}
							className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
						>
							<X className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					) : null}
				</div>
			</div>

			{/* Scrollable Organized Directory */}
			<nav
				aria-label="Organized tool categories"
				className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4"
			>
				{/* Quick Tool Search Matches when filtering */}
				{trimmedFilter.length >= 2 && (
					<div className="space-y-1.5">
						<div className="px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
							Matching Tools ({matchingTools.length})
						</div>
						{loadingIndex && !indexedTools ? (
							<div className="px-2 py-1 text-xs text-muted-foreground">Searching index...</div>
						) : matchingTools.length > 0 ? (
							<ul className="space-y-0.5">
								{matchingTools.map((tool) => (
									<li key={tool.id}>
										<Link
											href={pageHref(tool.route)}
											onClick={onNavigate}
											className={cn(
												"flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
												isRouteActive(pathname, tool.route)
													? "bg-primary/10 text-primary font-semibold"
													: "text-foreground/90 hover:bg-muted",
											)}
										>
											<span className="truncate">{tool.name}</span>
											<ArrowRight className="h-3 w-3 shrink-0 opacity-50" aria-hidden="true" />
										</Link>
									</li>
								))}
							</ul>
						) : (
							<div className="px-2 py-1 text-xs text-muted-foreground">No direct tool match.</div>
						)}
					</div>
				)}

				{/* Primary Workspace Links */}
				{!trimmedFilter && (
					<div className="space-y-1">
						<div className="px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
							Browse
						</div>
						<ul className="space-y-0.5">
							<li>
								<Link
									href={pageHref("/")}
									onClick={onNavigate}
									className={cn(
										"flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
										pathname === "/"
											? "bg-primary/10 text-primary"
											: "text-foreground hover:bg-muted",
									)}
								>
									<Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
									<span>Home & Discovery</span>
								</Link>
							</li>
							{PRIMARY_NAV.map((item) => (
								<li key={item.href}>
									<Link
										href={pageHref(item.href)}
										onClick={onNavigate}
										className={cn(
											"flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
											isRouteActive(pathname, item.href)
												? "bg-primary/10 text-primary font-semibold"
												: "text-foreground/90 hover:bg-muted",
										)}
									>
										<LayoutGrid className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
										<span>{item.label}</span>
									</Link>
								</li>
							))}
						</ul>
					</div>
				)}

				{/* My Toolbox: Favorites & Recent */}
				{!trimmedFilter && isHydrated && (favoriteTools.length > 0 || recents.length > 0) && (
					<div className="space-y-1.5">
						<button
							type="button"
							onClick={() => setToolboxOpen((v) => !v)}
							aria-expanded={toolboxOpen}
							className="flex w-full items-center justify-between px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground"
						>
							<span className="inline-flex items-center gap-1.5">
								<FolderKanban className="h-3 w-3 text-primary" aria-hidden="true" />
								<span>My Toolbox</span>
							</span>
							{toolboxOpen ? (
								<ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
							) : (
								<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
							)}
						</button>

						{toolboxOpen && (
							<div className="space-y-2">
								{favoriteTools.length > 0 && (
									<div className="space-y-0.5">
										<div className="flex items-center gap-1 px-2.5 text-[11px] font-medium text-muted-foreground">
											<Star className="h-3 w-3 text-amber-500" aria-hidden="true" />
											<span>Starred ({favorites.length})</span>
										</div>
										<ul className="space-y-0.5">
											{favoriteTools.map((tool) => (
												<li key={tool.id}>
													<Link
														href={pageHref(tool.route)}
														onClick={onNavigate}
														className={cn(
															"block truncate rounded-lg px-2.5 py-1 text-xs transition-colors",
															isRouteActive(pathname, tool.route)
																? "bg-primary/10 text-primary font-semibold"
																: "text-foreground/85 hover:bg-muted",
														)}
													>
														{tool.name}
													</Link>
												</li>
											))}
										</ul>
									</div>
								)}

								{recents.length > 0 && (
									<div className="space-y-0.5">
										<div className="flex items-center gap-1 px-2.5 text-[11px] font-medium text-muted-foreground">
											<Clock className="h-3 w-3" aria-hidden="true" />
											<span>Recent</span>
										</div>
										<ul className="space-y-0.5">
											{recents.slice(0, 5).map((item) => (
												<li key={item.id}>
													<Link
														href={pageHref(item.route)}
														onClick={onNavigate}
														className={cn(
															"block truncate rounded-lg px-2.5 py-1 text-xs transition-colors",
															isRouteActive(pathname, item.route)
																? "bg-primary/10 text-primary font-semibold"
																: "text-foreground/85 hover:bg-muted",
														)}
													>
														{item.name}
													</Link>
												</li>
											))}
										</ul>
									</div>
								)}
							</div>
						)}
					</div>
				)}

				{/* Grouped Category Accordion Tree */}
				{SIDEBAR_GROUPS.map((group) => {
					const hubs = group.keys
						.map((k) => HUB_BY_KEY.get(k))
						.filter((hub): hub is HubCategory => Boolean(hub))
						.filter((hub) => {
							if (!trimmedFilter) return true;
							return (
								hub.name.toLowerCase().includes(trimmedFilter) ||
								hub.blurb.toLowerCase().includes(trimmedFilter) ||
								hub.key.toLowerCase().includes(trimmedFilter)
							);
						});

					if (hubs.length === 0) return null;
					const isOpen = trimmedFilter.length > 0 || Boolean(openGroups[group.id]);

					return (
						<div key={group.id} className="space-y-1">
							<button
								type="button"
								onClick={() => toggleGroup(group.id)}
								aria-expanded={isOpen}
								className="flex w-full items-center justify-between px-2 py-0.5 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
							>
								<span>{group.label}</span>
								{isOpen ? (
									<ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
								) : (
									<ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
								)}
							</button>

							{isOpen && (
								<ul className="space-y-0.5">
									{hubs.map((hub) => {
										const count = CATEGORY_TOOL_COUNTS[hub.key] ?? 0;
										const active = isRouteActive(pathname, hub.href);
										const isExpanded = expandedCategory === hub.key;
										const previewTools = (toolsByCategory.get(hub.key) || []).slice(0, 6);

										return (
											<li key={hub.key} className="space-y-0.5">
												<div
													className={cn(
														"flex items-center gap-1 rounded-lg px-2 py-1.5 transition-colors",
														active
															? "bg-primary/10 text-primary"
															: "text-foreground/90 hover:bg-muted",
													)}
												>
													<button
														type="button"
														onClick={() => toggleCategoryExpand(hub.key)}
														aria-expanded={isExpanded}
														aria-label={isExpanded ? `Collapse ${hub.name} preview` : `Expand ${hub.name} tools`}
														className="rounded p-0.5 text-muted-foreground hover:text-foreground shrink-0"
													>
														{isExpanded ? (
															<ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
														) : (
															<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
														)}
													</button>

													<Link
														href={pageHref(hub.href)}
														onClick={onNavigate}
														aria-current={active ? "page" : undefined}
														className="flex min-w-0 flex-1 items-center justify-between gap-2 text-xs font-medium"
													>
														<span className="flex min-w-0 items-center gap-2">
															<span
																aria-hidden="true"
																className="h-2.5 w-2.5 shrink-0 rounded-full border border-foreground/20"
																style={{ backgroundColor: CATEGORY_ACCENTS[hub.key] || "var(--cat-yellow)" }}
															/>
															<span className="truncate">{hub.name}</span>
														</span>
														{count > 0 && (
															<span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
																{count}
															</span>
														)}
													</Link>
												</div>

												{isExpanded && (
													<div className="ml-5 border-l border-border pl-2.5 py-1 space-y-0.5">
														{loadingIndex && !indexedTools ? (
															<div className="text-[11px] text-muted-foreground py-0.5">
																Loading tools...
															</div>
														) : previewTools.length > 0 ? (
															<>
																{previewTools.map((tool) => (
																	<Link
																		key={tool.id}
																		href={pageHref(tool.route)}
																		onClick={onNavigate}
																		className={cn(
																			"block truncate rounded-md px-2 py-1 text-[11px] transition-colors",
																			isRouteActive(pathname, tool.route)
																				? "bg-primary/10 text-primary font-semibold"
																				: "text-muted-foreground hover:bg-muted hover:text-foreground",
																		)}
																	>
																		{tool.name}
																	</Link>
																))}
																<Link
																	href={pageHref(hub.href)}
																	onClick={onNavigate}
																	className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-primary hover:underline"
																>
																	<span>View all {count}</span>
																	<ArrowRight className="h-3 w-3" aria-hidden="true" />
																</Link>
															</>
														) : (
															<Link
																href={pageHref(hub.href)}
																onClick={onNavigate}
																className="block px-2 py-1 text-[11px] font-medium text-primary hover:underline"
															>
																Open {hub.name}
															</Link>
														)}
													</div>
												)}
											</li>
										);
									})}
								</ul>
							)}
						</div>
					);
				})}
			</nav>

			{/* Highlighted Exclusive Sponsor Card */}
			<div className="p-3 border-t border-border/70 bg-background/80 shrink-0">
				<CampusLoopSponsorCard variant="sidebar" />
			</div>
		</div>
	);
}

/**
 * Persistent desktop sticky collapsible sidebar.
 * Suppresses itself cleanly on embed/renderer routes.
 */
export function SiteSidebar() {
	const pathname = usePathname() || "";
	const [collapsed, setCollapsed] = React.useState(false);

	React.useEffect(() => {
		try {
			setCollapsed(localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === "1");
		} catch {
			// ignore storage restrictions
		}
	}, []);

	if (pathname.startsWith("/embed") || pathname.startsWith("/renderers")) {
		return null;
	}

	const toggleCollapse = () => {
		setCollapsed((prev) => {
			const next = !prev;
			try {
				localStorage.setItem(SIDEBAR_COLLAPSE_KEY, next ? "1" : "0");
			} catch {
				// ignore
			}
			return next;
		});
	};

	if (collapsed) {
		return (
			<aside
				aria-label="Collapsed toolkit navigation rail"
				className="hidden lg:flex lg:flex-col items-center justify-between shrink-0 sticky top-16 h-[calc(100dvh-4rem)] w-14 border-r border-border bg-background/95 py-3 z-20"
			>
				<div className="flex flex-col items-center gap-2">
					<button
						type="button"
						onClick={toggleCollapse}
						aria-label="Expand sidebar navigation"
						title="Expand sidebar"
						className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted transition-colors"
					>
						<PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
					</button>

					<button
						type="button"
						onClick={openUnifiedSearch}
						aria-label="Search tools"
						title="Search tools (Ctrl+K)"
						className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted transition-colors"
					>
						<Search className="h-4 w-4" aria-hidden="true" />
					</button>

					<Link
						href={pageHref("/tools")}
						aria-label="All tools directory"
						title="All tools directory"
						className={cn(
							"flex h-9 w-9 items-center justify-center rounded-xl border border-border transition-colors",
							isRouteActive(pathname, "/tools")
								? "bg-primary/15 border-primary/40 text-primary"
								: "bg-card text-foreground hover:bg-muted",
						)}
					>
						<LayoutGrid className="h-4 w-4" aria-hidden="true" />
					</Link>

					<div className="my-1 h-px w-7 bg-border" />

					{QUICK_RAIL_ITEMS.map((item) => {
						const active = isRouteActive(pathname, item.href);
						return (
							<Link
								key={item.href}
								href={pageHref(item.href)}
								aria-label={item.name}
								title={item.name}
								className={cn(
									"flex h-8 w-9 items-center justify-center rounded-lg border text-[10px] font-bold tracking-tight transition-colors",
									active
										? "border-primary bg-primary/15 text-primary"
										: "border-border/80 bg-card/70 text-foreground/85 hover:bg-muted",
								)}
							>
								<span>{item.short}</span>
							</Link>
						);
					})}
				</div>

				<div className="pt-2">
					<CampusLoopSponsorCard variant="mini" />
				</div>
			</aside>
		);
	}

	return (
		<aside
			aria-label="Toolkit navigation sidebar"
			className="hidden lg:flex lg:flex-col shrink-0 sticky top-16 h-[calc(100dvh-4rem)] w-64 xl:w-72 border-r border-border bg-background/95 z-20"
		>
			<div className="flex items-center justify-between px-3 py-2.5 border-b border-border/70 shrink-0">
				<span className="text-xs font-extrabold uppercase tracking-wider text-foreground">
					Toolkit Explorer
				</span>
				<button
					type="button"
					onClick={toggleCollapse}
					aria-label="Collapse sidebar navigation"
					title="Collapse sidebar"
					className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
				>
					<PanelLeftClose className="h-4 w-4" aria-hidden="true" />
				</button>
			</div>

			<SidebarExplorerTree idPrefix="desktop-sidebar" />
		</aside>
	);
}
