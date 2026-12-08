"use client";

/**
 * Small interactive islands for the site chrome. Server components render
 * these where they need behaviour (opening search, toggling the theme,
 * reopening the consent dialog); everything around them stays server-rendered.
 */
import * as React from "react";
import { useTheme } from "next-themes";
import { MoonIcon, SearchIcon, SunIcon } from "lucide-react";
import { Button, type ButtonProps } from "@astryxdesign/core/Button";
import { Link } from "@astryxdesign/core/Link";
import { openUnifiedSearch } from "@/components/shared/search-events";
import { trackThemeChange } from "@/lib/analytics";

/** Opens the global search dialog (loaded on demand by SearchModalHost). */
export function SearchButton({
	label = "Search tools",
	variant = "secondary",
	size,
	isIconOnly = false,
}: {
	label?: string;
	variant?: ButtonProps["variant"];
	size?: ButtonProps["size"];
	isIconOnly?: boolean;
}) {
	return (
		<Button
			label={label}
			tooltip={isIconOnly ? label : undefined}
			variant={variant}
			size={size}
			isIconOnly={isIconOnly}
			icon={<SearchIcon size={16} aria-hidden="true" />}
			onClick={openUnifiedSearch}
		/>
	);
}

/**
 * Light/dark switch. Both icons are always rendered and CSS picks the visible
 * one from the `data-theme` attribute next-themes writes before hydration, so
 * the first paint never shows the wrong icon and nothing shifts.
 */
export function ThemeSwitch() {
	const { resolvedTheme, setTheme } = useTheme();
	const toggle = () => {
		const next = resolvedTheme === "dark" ? "light" : "dark";
		setTheme(next);
		trackThemeChange(next);
	};
	return (
		<Button
			label="Toggle light or dark theme"
			tooltip="Theme"
			variant="ghost"
			isIconOnly
			icon={
				<>
					<SunIcon size={16} aria-hidden="true" className="dark:hidden" />
					<MoonIcon size={16} aria-hidden="true" className="hidden dark:block" />
				</>
			}
			onClick={toggle}
		/>
	);
}

/** Reopens the cookie / consent dialog rendered by ConsentBanner. */
export function PrivacyChoicesLink() {
	return (
		<Link
			type="supporting"
			color="secondary"
			isStandalone
			onClick={() => window.dispatchEvent(new CustomEvent("sopkit-open-consent"))}
		>
			Privacy choices
		</Link>
	);
}
