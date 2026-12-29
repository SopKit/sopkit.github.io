"use client";

import { AlignCenter, AlignLeft, AlignRight, Bold, Italic } from "lucide-react";
import { ToolField } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Size } from "@/lib/image/crop-box";
import { FONT_OPTIONS, type TextBacking, type TextItem } from "@/lib/image/text-draw";
import { NumberField, RangeField, SelectField } from "./controls";

const BACKINGS = [
	["outline", "Outline"],
	["shadow", "Shadow"],
	["box", "Box behind the text"],
	["none", "Nothing"],
] as const satisfies readonly (readonly [TextBacking, string])[];

const ALIGNS = [
	["left", "Align left", AlignLeft],
	["center", "Align center", AlignCenter],
	["right", "Align right", AlignRight],
] as const;

/** A readable size for the picture: the letters take about a fourteenth of its width. */
export const newText = (id: string, size: Size, text: string, share = 0.5): TextItem => ({
	id,
	text,
	font: "sans",
	size: Math.max(10, Math.round(Math.min(size.width / 14, size.height / 6))),
	color: "#ffffff",
	bold: true,
	italic: false,
	backing: "outline",
	backingColor: "#000000",
	align: "center",
	opacity: 100,
	x: Math.round(size.width / 2),
	y: Math.round(size.height * share),
});

/** Every setting of one text. */
export function TextControls({ item, onChange }: { item: TextItem; onChange: (changes: Partial<TextItem>) => void }) {
	return (
		<div className="space-y-4">
			<ToolField label="Text" hint="Press Enter for a new line.">
				<Textarea value={item.text} rows={3} onChange={(event) => onChange({ text: event.target.value })} />
			</ToolField>
			<div className="flex flex-wrap gap-2">
				<Button type="button" size="icon" variant={item.bold ? "default" : "outline"} aria-label="Bold" aria-pressed={item.bold} onClick={() => onChange({ bold: !item.bold })}>
					<Bold aria-hidden="true" className="h-4 w-4" />
				</Button>
				<Button type="button" size="icon" variant={item.italic ? "default" : "outline"} aria-label="Italic" aria-pressed={item.italic} onClick={() => onChange({ italic: !item.italic })}>
					<Italic aria-hidden="true" className="h-4 w-4" />
				</Button>
				{ALIGNS.map(([align, label, Icon]) => (
					<Button key={align} type="button" size="icon" variant={item.align === align ? "default" : "outline"} aria-label={label} aria-pressed={item.align === align} onClick={() => onChange({ align })}>
						<Icon aria-hidden="true" className="h-4 w-4" />
					</Button>
				))}
			</div>
			<div className="grid grid-cols-2 gap-3">
				<SelectField label="Font" value={item.font} options={FONT_OPTIONS} onChange={(font) => onChange({ font })} />
				<NumberField label="Size (px)" value={item.size} min={6} max={4000} onChange={(size) => onChange({ size })} />
				<ToolField label="Color" type="color" value={item.color} onChange={(event) => onChange({ color: event.target.value })} />
				<SelectField label="Edge" value={item.backing} options={BACKINGS} onChange={(backing) => onChange({ backing })} />
				{item.backing !== "none" && (
					<ToolField label="Edge color" type="color" value={item.backingColor} onChange={(event) => onChange({ backingColor: event.target.value })} />
				)}
			</div>
			<RangeField label="Opacity" value={item.opacity} min={5} max={100} unit="%" onChange={(opacity) => onChange({ opacity })} />
		</div>
	);
}
