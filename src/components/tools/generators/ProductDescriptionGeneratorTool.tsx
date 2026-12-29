"use client";

import { useCallback, useState } from "react";
import { Tag } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { buildListing, checkListing, type ListingInput, type Shop } from "@/lib/writers/product-listing";
import { AreaRow, DraftPanel, ExampleButtons, TextRow } from "./writer-kit";

const EMPTY: ListingInput = { name: "", brand: "", product: "", features: "", material: "", size: "", colour: "", inBox: "", care: "", buyer: "", notFor: "", shop: "own" };

const EXAMPLE: Omit<ListingInput, "shop"> = {
	name: "Fold 6",
	brand: "Hidewright",
	product: "Card wallet",
	features: "Six card slots | room for the cards you use in a week\nVegetable-tanned leather | it darkens and softens with use\n8 mm thick when full | it sits flat in a front pocket",
	material: "Vegetable-tanned cow leather",
	size: "10 x 7 cm",
	colour: "Tan",
	inBox: "wallet, cotton pouch",
	care: "Wipe with a dry cloth; keep away from water",
	buyer: "people who pay by card",
	notFor: "you carry coins, as there is no zip pocket",
};

export default function ProductDescriptionGeneratorTool() {
	const [form, setForm] = useState<ListingInput>({ ...EXAMPLE, shop: "own" });
	const set = (key: Exclude<keyof ListingInput, "shop">) => (value: string) => setForm((c) => ({ ...c, [key]: value }));
	const check = useCallback((text: string) => checkListing(text, form.shop), [form.shop]);

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Where you sell"
				tabs={[
					{ value: "own", label: "My own shop" },
					{ value: "amazon", label: "Amazon" },
					{ value: "etsy", label: "Etsy" },
				]}
				value={form.shop}
				onChange={(value) => setForm((c) => ({ ...c, shop: value as Shop }))}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Tag className="h-4 w-4" aria-hidden="true" />} title="The product" subtitle="The boxes start with a made-up wallet. Clear them and type your own." />
						<ExampleButtons onExample={() => setForm((c) => ({ ...EXAMPLE, shop: c.shop }))} onClear={() => setForm((c) => ({ ...EMPTY, shop: c.shop }))} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="What it is" value={form.product} onChange={set("product")} placeholder="ceramic mug" />
							<TextRow label="Product name (optional)" value={form.name} onChange={set("name")} />
							<TextRow label="Brand (optional)" value={form.brand} onChange={set("brand")} />
							<TextRow label="Who buys it" value={form.buyer} onChange={set("buyer")} />
						</div>
						<AreaRow label="Facts, one per line, then | and why it matters" value={form.features} onChange={set("features")} hint="Put the strongest one first; it opens the description." />
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Details buyers look for" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Material" value={form.material} onChange={set("material")} />
							<TextRow label="Size" value={form.size} onChange={set("size")} />
							<TextRow label="Colour" value={form.colour} onChange={set("colour")} />
							<TextRow label="In the box" value={form.inBox} onChange={set("inBox")} />
						</div>
						<TextRow label="Care" value={form.care} onChange={set("care")} />
						<TextRow label="Not the right choice if..." value={form.notFor} onChange={set("notFor")} hint="Saying it here saves you a return" />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<DraftPanel title="Listing text" draft={buildListing(form)} filename="product-description.txt" tall check={check} note="The first line is the title. Nothing is added to your facts, so check that each one is true for every unit you sell." />
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
