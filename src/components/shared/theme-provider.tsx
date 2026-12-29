"use client";

import * as React from "react";
import Link from "@/components/shared/AppLink";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import type { ThemeProviderProps } from "next-themes";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

/**
 * Astryx root theme. next-themes persists the user's choice and writes
 * `data-theme` on <html> before hydration (no flash); Astryx reads the same
 * attribute to drive `color-scheme` and every light-dark() token.
 */
function AstryxTheme({ children }: { children: React.ReactNode }) {
	const { resolvedTheme } = useTheme();
	// next-themes knows the stored theme on the client's first render but not
	// on the server; render "system" until mounted so hydration matches. The
	// pre-hydration script has already set data-theme on <html>, so no flash.
	const [mounted, setMounted] = React.useState(false);
	React.useEffect(() => setMounted(true), []);
	const mode = !mounted ? "system" : resolvedTheme === "dark" ? "dark" : resolvedTheme === "light" ? "light" : "system";
	return (
		<Theme theme={neutralTheme} mode={mode}>
			<LinkProvider component={Link}>{children}</LinkProvider>
		</Theme>
	);
}

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
	return (
		<NextThemesProvider
			attribute="data-theme"
			defaultTheme="system"
			enableSystem
			disableTransitionOnChange
			{...props}
		>
			<AstryxTheme>{children}</AstryxTheme>
		</NextThemesProvider>
	);
}
