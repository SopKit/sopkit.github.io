"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Activity, BarChart3, ExternalLink } from "lucide-react";
import { Section } from "@astryxdesign/core/Section";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Divider } from "@astryxdesign/core/Divider";
import { Container } from "@/components/layout/Container";
import { PrivacyChoicesLink } from "@/components/layout/SiteActions";
import { COMPANY_LINKS, HUB_CATEGORIES, RESOURCE_LINKS, type NavLink } from "@/components/layout/site-nav";
import { VisitorBadge } from "@/components/shared/VisitorBadge";
import { useAnalyticsConsent } from "@/features/analytics/use-analytics-consent";
import { SITE_CONFIG, SITE_URL } from "@/constants/config";
import { STATIC_ROUTES } from "@/constants/routes";
import { pageHref } from "@/seo/canonical";

function normalizeFooterRoute(pathname: string | null): string {
	if (!pathname || pathname === "/") return "/";
	const clean = pathname.split("?")[0]?.split("#")[0]?.replace(/^\/+|\/+$/g, "") ?? "";
	return clean ? `/${clean}/` : "/";
}

function LinkColumn({ title, links }: { title: string; links: readonly NavLink[] }) {
	return (
		<VStack gap={3}>
			<Text as="h2" type="label" weight="semibold">
				{title}
			</Text>
			<VStack as="ul" gap={3}>
				{links.map((link) => (
					<li key={link.href}>
						<Link href={pageHref(link.href)} type="supporting" color="secondary" isStandalone>
							{link.label}
						</Link>
					</li>
				))}
			</VStack>
		</VStack>
	);
}

const CATEGORY_LINKS: NavLink[] = HUB_CATEGORIES.slice(0, 8).map((c) => ({ label: c.name, href: c.href }));

export function Footer() {
	const pathname = usePathname();
	const analyticsAllowed = useAnalyticsConsent();
	if (pathname?.startsWith("/embed") || pathname?.startsWith("/renderers")) {
		return null;
	}
	const currentRoute = normalizeFooterRoute(pathname);
	const fullSiteStatusUrl = `https://visitorbadge.io/status?path=${encodeURIComponent(`${SITE_URL}/`)}`;

	return (
		<footer aria-label="Site footer">
			<Section variant="muted" padding={0} dividers={["top"]}>
				<Container size="xl" className="py-10 sm:py-12">
					<VStack gap={8}>
						<Grid columns={{ minWidth: 180, repeat: "fit" }} gap={8}>
							<VStack gap={3}>
								<HStack gap={2} vAlign="center">
									<img src="/logo-64.webp" alt="" width={24} height={24} loading="lazy" decoding="async" />
									<Text type="large" weight="semibold">
										{SITE_CONFIG.siteName}
									</Text>
								</HStack>
								<Text type="supporting" color="secondary">
									{SITE_CONFIG.toolCount} free browser tools for files, text, code and everyday
									calculations. Each tool page states where its processing happens.
								</Text>
								<Link href={SITE_CONFIG.githubRepoUrl} type="supporting" color="secondary" isStandalone isExternalLink>
									Source code on GitHub
								</Link>
								<div className="mt-1 rounded-xl border border-border bg-card p-3 space-y-2">
									<div className="flex items-center gap-2.5">
										<img
											src={SITE_CONFIG.sponsor.logo}
											alt={SITE_CONFIG.sponsor.name}
											width={32}
											height={32}
											className="h-8 w-8 rounded-lg border border-border object-cover shrink-0"
											loading="lazy"
											decoding="async"
										/>
										<div className="min-w-0">
											<div className="text-[11px] font-semibold uppercase tracking-wider text-primary">
												Our other project
											</div>
											<div className="text-sm font-bold text-foreground truncate">
												{SITE_CONFIG.sponsor.name}
											</div>
										</div>
									</div>
									<p className="text-xs text-muted-foreground leading-relaxed">
										{SITE_CONFIG.sponsor.tagline} {SITE_CONFIG.sponsor.pitch}
									</p>
									<Link
										href={SITE_CONFIG.sponsor.url}
										type="supporting"
										color="primary"
										isStandalone
										isExternalLink
									>
										{SITE_CONFIG.sponsor.cta}
									</Link>
								</div>
							</VStack>
							<LinkColumn title="Categories" links={CATEGORY_LINKS} />
							<LinkColumn title="Resources" links={RESOURCE_LINKS} />
							<LinkColumn title="Company" links={COMPANY_LINKS} />
						</Grid>

						<div className="rounded-xl border border-border bg-card/70 px-4 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
							<div className="min-w-0 space-y-0.5">
								<div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
									<Activity className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
									<span>Live Page &amp; Site Traffic</span>
								</div>
								<p className="text-xs text-muted-foreground truncate">
									{analyticsAllowed ? (
										<>Monitoring <code className="font-mono text-foreground/90">{currentRoute}</code> via VisitorBadge</>
									) : (
										"Visitor counts load only if you allow analytics."
									)}
								</p>
							</div>
							<div className="flex flex-wrap items-center gap-2.5">
								{analyticsAllowed && (
									<div className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-background/80 px-2.5 py-1.5">
										<span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
											This page
										</span>
										<VisitorBadge
											path={currentRoute}
											label="Page"
											labelColor="#1c1917"
											countColor="#2563eb"
										/>
									</div>
								)}
								<a
									href={fullSiteStatusUrl}
									target="_blank"
									rel="noopener noreferrer"
									className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-background/80 px-2.5 py-1.5 text-xs font-medium text-foreground/90 hover:bg-muted transition-colors"
									title={`View full website analytics for ${SITE_URL}/`}
								>
									<BarChart3 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
									<span>Full site stats</span>
									<ExternalLink className="h-3 w-3 text-muted-foreground shrink-0" aria-hidden="true" />
								</a>
							</div>
						</div>

						<Divider />

						<HStack gap={4} wrap="wrap" vAlign="center" hAlign="between">
							<Text type="supporting" color="secondary">
								© {new Date().getFullYear()} {SITE_CONFIG.companyOrOwnerName}. Free to use, no account required.
							</Text>
							<HStack gap={4} wrap="wrap" vAlign="center">
								<Link href={pageHref(STATIC_ROUTES.PRIVACY)} type="supporting" color="secondary" isStandalone>
									Privacy
								</Link>
								<Link href={pageHref(STATIC_ROUTES.TERMS)} type="supporting" color="secondary" isStandalone>
									Terms
								</Link>
								<PrivacyChoicesLink />
							</HStack>
						</HStack>
					</VStack>
				</Container>
			</Section>
		</footer>
	);
}
