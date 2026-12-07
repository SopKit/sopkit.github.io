// Landing page uses generateMetadata() in page.tsx for dynamic metadata.
// No static metadata here to avoid conflicts with the page-level metadata export.
// Root layout owns the single main landmark, so this group layout adds none.

export default function LandingGroupLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return <>{children}</>;
}
