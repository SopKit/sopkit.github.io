import type { SearchToolRecord } from "@/lib/tools";
import { SITE_CONFIG } from "@/constants/config";
import { Container } from "@/components/layout/Container";
import { PageIntro } from "@/components/layout/PageBlocks";
import { SearchButton } from "@/components/layout/SiteActions";

// Kept for API compatibility with hub pages that still pass a tool list. The
// hero is now a server component and search opens the global search dialog,
// so the list is never serialized to the client.
export type PremiumHeroTool = Pick<SearchToolRecord, "id" | "name" | "route"> &
	Partial<Pick<SearchToolRecord, "description" | "category">>;

/** Hub page introduction (the page's <h1>) composed from Astryx components. */
export function PremiumHero({
	title = `Free Online Tools — ${SITE_CONFIG.toolCountString} Browser Utilities`,
	subtitle = `Run ${SITE_CONFIG.toolCountString} utilities in your browser. No account required.`,
}: {
	title?: string;
	subtitle?: string;
	tools?: PremiumHeroTool[];
}) {
	return (
		<Container size="xl" className="pt-8 sm:pt-12">
			<PageIntro
				title={title}
				description={subtitle}
				actions={<SearchButton label="Search all tools" />}
			/>
		</Container>
	);
}
