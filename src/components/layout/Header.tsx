"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { MenuIcon } from "lucide-react";
import {
	TopNav,
	TopNavHeading,
	TopNavItem,
	TopNavMegaMenu,
	TopNavMegaMenuItem,
	TopNavRenderContext,
} from "@astryxdesign/core/TopNav";
import { MobileNav } from "@astryxdesign/core/MobileNav";
import { Button } from "@astryxdesign/core/Button";
import { Section } from "@astryxdesign/core/Section";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Container } from "@/components/layout/Container";
import { SearchButton, ThemeSwitch } from "@/components/layout/SiteActions";
import { VisitorBadge } from "@/components/shared/VisitorBadge";
import { SidebarExplorerTree } from "@/components/layout/SiteSidebar";
import { HUB_CATEGORIES, PRIMARY_NAV } from "@/components/layout/site-nav";
import { SITE_NAME, TOOL_COUNT_STRING } from "@/constants/config";
import { STATIC_ROUTES } from "@/constants/routes";
import { pageHref } from "@/seo/canonical";

function isActive(pathname: string, href: string): boolean {
	const clean = pathname.replace(/\/$/, "") || "/";
	return clean === href || clean.startsWith(`${href}/`);
}

const brandLogo = (
	// Decorative: the heading text next to it carries the name.
	<img src="/logo-64.webp" alt="" width={24} height={24} decoding="async" />
);

export function Header() {
	const pathname = usePathname() || "";
	const [isMenuOpen, setIsMenuOpen] = React.useState(false);

	// Close the drawer whenever the route changes.
	React.useEffect(() => {
		setIsMenuOpen(false);
	}, [pathname]);

	if (pathname?.startsWith("/embed") || pathname?.startsWith("/renderers")) {
		return null;
	}

	const closeMenu = () => setIsMenuOpen(false);

	return (
		<header className="sticky top-0 z-40">
			<Section variant="section" padding={0} dividers={["bottom"]}>
				<Container size="full" className="px-3 sm:px-5 lg:px-6">
					<TopNav
						label="Main navigation"
						heading={
							<TopNavHeading
								heading={SITE_NAME}
								headingHref={STATIC_ROUTES.HOME}
								logo={brandLogo}
								logoLabel={`${SITE_NAME} home`}
							/>
						}
						startContent={
							<div className="hidden md:flex md:items-center md:gap-1">
								<TopNavMegaMenu
									label="Categories"
									items={
										<Grid columns={2} gap={1}>
											{HUB_CATEGORIES.map((category) => (
												<TopNavMegaMenuItem
													key={category.key}
													title={category.name}
													description={category.blurb}
													href={pageHref(category.href)}
												/>
											))}
										</Grid>
									}
								/>
								{PRIMARY_NAV.map((item) => (
									<TopNavItem
										key={item.href}
										label={item.label}
										href={pageHref(item.href)}
										isSelected={isActive(pathname, item.href)}
									/>
								))}
							</div>
						}
						endContent={
							<HStack gap={2} vAlign="center">
								<div className="hidden min-[400px]:inline-flex h-5 items-center shrink-0">
									<VisitorBadge
										path="global"
										label="Site"
										labelColor="#1c1917"
										countColor="#263759"
										loading="eager"
									/>
								</div>
								<div className="hidden lg:block">
									<SearchButton label={`Search ${TOOL_COUNT_STRING} tools`} />
								</div>
								<div className="lg:hidden">
									<SearchButton variant="ghost" isIconOnly />
								</div>
								<ThemeSwitch />
								<div className="lg:hidden">
									<Button
										label="Open menu"
										tooltip="Menu"
										variant="ghost"
										isIconOnly
										icon={<MenuIcon size={18} aria-hidden="true" />}
										aria-expanded={isMenuOpen}
										onClick={() => setIsMenuOpen(true)}
									/>
								</div>
							</HStack>
						}
					/>
				</Container>
			</Section>

			<MobileNav
				isOpen={isMenuOpen}
				onOpenChange={setIsMenuOpen}
				side="end"
				label="Site menu"
				header={
					<HStack gap={2} vAlign="center">
						{brandLogo}
						<Text type="label" weight="semibold">
							{SITE_NAME}
						</Text>
					</HStack>
				}
			>
				<TopNavRenderContext value="drawer">
					<div className="-mx-2 h-[calc(100dvh-5rem)]">
						<SidebarExplorerTree idPrefix="mobile-sidebar" onNavigate={closeMenu} />
					</div>
				</TopNavRenderContext>
			</MobileNav>
		</header>
	);
}
