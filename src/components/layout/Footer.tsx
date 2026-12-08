"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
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
import { SITE_CONFIG } from "@/constants/config";
import { STATIC_ROUTES } from "@/constants/routes";
import { pageHref } from "@/seo/canonical";

// Mirrors the consent gate in ConsentAwareThirdPartyScripts: the visitor badge
// is a third-party image request, so it renders only after analytics consent.
function useAnalyticsConsent(): boolean {
	const [granted, setGranted] = React.useState(false);

	React.useEffect(() => {
		const read = () => {
			try {
				setGranted(localStorage.getItem("sopkit_consent_analytics") === "granted");
			} catch {
				setGranted(false);
			}
		};
		read();
		window.addEventListener("sopkit-consent-updated", read);
		return () => window.removeEventListener("sopkit-consent-updated", read);
	}, []);

	return granted;
}

function LinkColumn({ title, links }: { title: string; links: readonly NavLink[] }) {
	return (
		<VStack gap={3}>
			<Text as="h2" type="label" weight="semibold">
				{title}
			</Text>
			<VStack as="ul" gap={2}>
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
	const analyticsConsent = useAnalyticsConsent();
	if (pathname?.startsWith("/embed") || pathname?.startsWith("/renderers")) {
		return null;
	}

	return (
		<footer aria-label="Site footer">
			<Section variant="muted" padding={0} dividers={["top"]}>
				<Container size="xl" className="py-10 sm:py-12">
					<VStack gap={8}>
						<Grid columns={{ minWidth: 180, repeat: "fit" }} gap={8}>
							<VStack gap={3}>
								<HStack gap={2} vAlign="center">
									<img src="/logo.png" alt="" width={24} height={24} loading="lazy" decoding="async" />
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
								<HStack gap={3} wrap="wrap" vAlign="center">
									<Text type="supporting" color="secondary">
										Support:
									</Text>
									<Link href={SITE_CONFIG.supportLinks.razorpay} type="supporting" color="secondary" isStandalone isExternalLink>
										Razorpay
									</Link>
									<Link href={SITE_CONFIG.supportLinks.paypal} type="supporting" color="secondary" isStandalone isExternalLink>
										PayPal
									</Link>
								</HStack>
							</VStack>
							<LinkColumn title="Categories" links={CATEGORY_LINKS} />
							<LinkColumn title="Resources" links={RESOURCE_LINKS} />
							<LinkColumn title="Company" links={COMPANY_LINKS} />
						</Grid>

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
								{analyticsConsent ? <VisitorBadge path="global" label="TOTAL VISITORS" /> : null}
							</HStack>
						</HStack>
					</VStack>
				</Container>
			</Section>
		</footer>
	);
}
