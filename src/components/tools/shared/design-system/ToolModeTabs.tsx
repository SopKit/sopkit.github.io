"use client";

import * as React from "react";
import { TabList, Tab } from "@astryxdesign/core/TabList";

export interface ToolModeTab {
	value: string;
	label: string;
}

interface ToolModeTabsProps {
	/** Available modes (2+). */
	tabs: ToolModeTab[];
	/** Currently selected value. */
	value: string;
	/** Called when the user picks a mode. */
	onChange?: (value: string) => void;
	/** Alias for onChange for standard tab compatibility. */
	onValueChange?: (value: string) => void;
	/** Accessible label for the tablist (defaults to "Tool mode"). */
	ariaLabel?: string;
	/**
	 * Id of the element that shows the selected mode. Without it the tabs are
	 * tied to whatever follows them on the page (see `usePanelLink`).
	 */
	panelId?: string;
	className?: string;
}

/** Content of the current mode: the elements after the tab strip, at the nearest level that has any. */
function elementsAfter(strip: HTMLElement): HTMLElement[] {
	let node: HTMLElement | null = strip;
	// Tabs sit in a panel header or straight in the shell; more levels up is somebody else's content.
	for (let level = 0; node && level < 5; level++) {
		const found: HTMLElement[] = [];
		for (let next = node.nextElementSibling; next; next = next.nextElementSibling) {
			// Skip live regions and other helpers that show nothing.
			if (next instanceof HTMLElement && next.getAttribute("role") !== "status" && next.offsetParent !== null) found.push(next);
		}
		if (found.length > 0) return found;
		node = node.parentElement;
		if (!node || node.matches('[data-slot="tool-shell"], main')) return [];
	}
	return [];
}

/**
 * Ties the tabs to the content they switch. Tools place `ToolModeTabs` above
 * their fields without wrapping those in a panel, so the link is made on the
 * rendered page: `aria-controls` lists the elements that follow the strip, and
 * when that is one plain element it becomes the `tabpanel`, named by its tab.
 */
function usePanelLink(baseId: string, selectedTabId: string, panelId: string | undefined) {
	const stripRef = React.useRef<HTMLElement>(null);
	const linked = React.useRef<HTMLElement | null>(null);
	const idCount = React.useRef(0);
	const [controls, setControls] = React.useState<string | undefined>(`${baseId}-panel`);

	// Every commit: switching modes can replace the elements that were linked before.
	// The state only changes when the ids do, so this settles after one pass.
	// eslint-disable-next-line react-hooks/exhaustive-deps
	React.useEffect(() => {
		if (panelId || !stripRef.current) return;
		const targets = elementsAfter(stripRef.current);
		for (const element of targets) {
			if (element.id) continue;
			element.id = idCount.current === 0 ? `${baseId}-panel` : `${baseId}-panel-${idCount.current}`;
			idCount.current += 1;
		}

		const only = targets.length === 1 && /^(DIV|SECTION)$/.test(targets[0].tagName) ? targets[0] : null;
		const panel = only && (!only.hasAttribute("role") || only === linked.current) ? only : null;
		if (linked.current && linked.current !== panel) unlink(linked.current);
		if (panel) {
			panel.setAttribute("role", "tabpanel");
			panel.setAttribute("aria-labelledby", selectedTabId);
		}
		linked.current = panel;
		setControls(targets.map((element) => element.id).join(" ") || undefined);
	});
	React.useEffect(
		() => () => {
			if (linked.current) unlink(linked.current);
			linked.current = null;
		},
		[],
	);

	return { stripRef, controls: panelId ?? controls };
}

function unlink(panel: HTMLElement) {
	panel.removeAttribute("role");
	panel.removeAttribute("aria-labelledby");
}

/**
 * Canonical control for switching tool modes (photo/signature, encode/decode,
 * …), built on the Astryx `TabList` with `role="tablist"`: a single Tab stop
 * with roving tabindex, Arrow/Home/End navigation and equal-width tabs.
 */
export function ToolModeTabs({
	tabs,
	value,
	onChange,
	onValueChange,
	ariaLabel = "Tool mode",
	panelId,
	className,
}: ToolModeTabsProps) {
	const handleSelect = React.useCallback(
		(val: string) => {
			onChange?.(val);
			onValueChange?.(val);
		},
		[onChange, onValueChange],
	);
	// An unknown value falls back to the first tab, as before.
	const selected = tabs.some((tab) => tab.value === value) ? value : (tabs[0]?.value ?? "");
	const baseId = React.useId();
	const tabId = (tab: string) => `${baseId}-tab-${tab.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
	const { stripRef, controls } = usePanelLink(baseId, tabId(selected), panelId);

	return (
		<TabList
			ref={stripRef}
			role="tablist"
			aria-label={ariaLabel}
			value={selected}
			onChange={handleSelect}
			layout="fill"
			size="md"
			className={className}
		>
			{tabs.map((tab) => (
				<Tab key={tab.value} id={tabId(tab.value)} value={tab.value} label={tab.label} panelId={controls} />
			))}
		</TabList>
	);
}
