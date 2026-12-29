import type { ComponentProps } from "react";
import NextLink from "next/link";

/**
 * next/link without prefetching. Every page shows dozens of navigation, footer,
 * hub and related links, and Next.js requests the target of each one as soon as
 * it scrolls into view. On a static site that is about 30 extra requests per
 * page view for pages most visitors never open. The page loads on click.
 * Pass `prefetch` where the next page really is known in advance.
 */
export default function AppLink(props: ComponentProps<typeof NextLink>) {
	return <NextLink prefetch={false} {...props} />;
}
