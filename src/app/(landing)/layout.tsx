// Landing page uses generateMetadata() in page.tsx for dynamic metadata.
// No static metadata here to avoid conflicts with the page-level metadata export.
// The page renders its own <main id="main-content">, so this layout adds no
// landmark of its own (a nested <main> is invalid).

export default function LandingGroupLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return <>{children}</>;
}
