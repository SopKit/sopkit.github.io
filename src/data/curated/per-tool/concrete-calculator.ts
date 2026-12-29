import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A 10 ft by 10 ft slab that is 4 inches thick needs 1.23 cubic yards of concrete, or 33.33 cubic feet. With 10% extra for waste that becomes 1.36 cubic yards, which is 62 bags of 80 lb premix. This calculator works out the same figures for slabs, footings, columns, steps, walls and curbs, adds several pours together, and tells you what to buy: bags, a ready-mix order, or cement, sand and aggregate to mix on site.

## How the volume is worked out

Every shape is reduced to length × width × height in one unit. For the slab, 4 inches is one third of a foot, so 10 × 10 × 1/3 = 33.33 cubic feet, and there are 27 cubic feet in a cubic yard.

- Round columns and post holes use the diameter: π × diameter² ÷ 4 × height. Six holes 12 inches across and 4 feet deep hold 18.85 cubic feet.
- Steps are treated as solid. Three steps with a 7 inch rise and an 11 inch tread, 4 feet wide, take 12.83 cubic feet. A landing behind the top step is added at full height.
- A curb and gutter is the gutter slab plus the curb standing on it. Leave the gutter boxes empty for a plain curb or edging.

Put each part of the job in as its own item. The slab, the six holes and the steps above come to 65.02 cubic feet, or 2.41 cubic yards before waste.

## Bags of premix

Bag count is the volume divided by the yield of one bag, rounded up. The yields come from data sheets, not from a guess based on weight. Quikrete gives about 0.30 cubic feet for a 40 lb bag of its standard Concrete Mix, 0.375 for 50 lb, 0.45 for 60 lb, 0.60 for 80 lb and 0.675 for 90 lb. A cubic yard therefore takes 45 bags of 80 lb or 60 bags of 60 lb.

For metric bags the page uses 0.014 cubic metres for 30 kg, from Sakrete's Canadian data sheet, and 108 bags of 20 kg to the cubic metre, from an Australian one. Fast-setting and high-strength mixes can yield a different amount, so type the figure from your own bag into the yield box.

## Mixing on site

Nominal mixes are written as cement : sand : aggregate by volume. In India 1 : 1.5 : 3, 1 : 2 : 4 and 1 : 3 : 6 are usually called M20, M15 and M10, and IS 456 allows nominal mixes only up to M20.

Loose dry materials pack down when they are mixed with water, so you need more than one cubic metre of them for one cubic metre of concrete. The usual allowance is 1.54, and you can change it. Take a slab of 5 m by 4 m, 10 cm thick, with 10% extra:

- Concrete: 2.2 cubic metres. Dry material: 2.2 × 1.54 = 3.388 cubic metres.
- At 1 : 1.5 : 3 the cement share is 1 ÷ 5.5, or 0.616 cubic metres.
- At 1,440 kg per cubic metre that is 887 kg, or 17.74 bags of 50 kg. Buy 18.
- Sand is 0.924 cubic metres and aggregate 1.848.

The 1,440 kg figure for loose ordinary cement is the one in IS 875 Part 1. A US 94 lb bag is labelled as one cubic foot, which works out slightly denser, so the calculator switches the density when you pick that bag. Damp sand weighs more than the dry figure used here and takes up more room, so order sand by volume with some to spare.

## Mistakes that leave a pour short

- Calling a form made from 2×4 lumber 4 inches deep. The board is really 3 1/2 inches, so set the thickness to what you will actually fill.
- Uneven digging. One extra inch under a 10 ft by 10 ft slab adds 8.33 cubic feet, close to 14 more bags of 80 lb.
- Entering a radius in the diameter box, which gives a quarter of the right volume.
- Counting wastage twice. Some guides already include it in the 1.54 factor; if yours does, set the extra to 0.

## What it does not tell you

The result is a quantity, not a design. It does not say how thick a slab should be, which mix is strong enough, where rebar goes or whether the ground can carry the load. Footings, columns, retaining walls, suspended slabs and anything else structural need an engineer's drawings and your local code. Rebar and openings are not taken out of the volume. Ready-mix orders are rounded up to the next quarter of a yard or metre as a planning figure; the supplier decides the real steps and the smallest load.`,
	features: [
		"Seven shapes: slab, strip footing, round column or post hole, square column, steps, wall, curb and gutter",
		"Up to 20 items with quantities, added into one total",
		"Feet and inches with fractions such as 3 1/2, or metres and centimetres, converted when you switch",
		"Exact and with-waste volumes in cubic yards, cubic feet and cubic metres",
		"Bag counts for 40 to 90 lb, 20 kg and 30 kg premix from manufacturers' yields, with your own yield if it differs",
		"Cement, sand and aggregate for 1:1.5:3, 1:2:4, 1:3:6 or a custom mix, with the dry volume factor and densities open to change",
		"Optional cost from a price per bag, or a price per cubic yard or metre plus delivery",
	],
	howToUse: {
		name: "How to work out how much concrete you need",
		steps: [
			{ name: "Choose the units", text: "Pick Feet and inches or Metric at the top. Sizes you have already typed are converted." },
			{ name: "Describe the pour", text: "Choose a shape under Item 1, enter its sizes and set Quantity if there are several the same." },
			{ name: "Add the other parts", text: "Press Add another item for each footing, column or set of steps. Concrete needed shows the running total." },
			{ name: "Set the waste", text: "Change Extra for waste (%) from 10 if your forms are tight or the ground is rough." },
			{ name: "Get the shopping list", text: "Open Bags, Ready-mix or Site mix under How you will get it, and add a price if you want a cost." },
		],
	},
	faqs: [
		{ question: "How much concrete do I need for a 10x10 slab?", answer: "At 4 inches thick, 1.23 cubic yards exactly, or 1.36 with 10% extra. At 6 inches it is 1.85 cubic yards, or 2.04 with 10% extra." },
		{ question: "How many 80 lb bags make a cubic yard?", answer: "45 bags, at the 0.60 cubic feet per bag that Quikrete gives for its standard mix. With 60 lb bags it is 60, and with 40 lb bags it is 90." },
		{ question: "How many bags of cement are in 1 cubic metre of concrete?", answer: "About 8.1 bags of 50 kg for 1:1.5:3, 6.3 for 1:2:4 and 4.4 for 1:3:6, using a dry volume factor of 1.54 and cement at 1,440 kg per cubic metre." },
		{ question: "What is the 1.54 in concrete calculations?", answer: "It is the ratio of loose dry material to finished concrete. Cement and water fill the gaps between sand and stone, so about 1.54 cubic metres of dry ingredients make 1 cubic metre of concrete." },
		{ question: "How much extra concrete should I order?", answer: "5 to 10% is a common allowance for a well-formed slab. Go higher for footings dug by hand, because trench sides and depth are rarely exact." },
		{ question: "How do I calculate concrete for steps?", answer: "Multiply rise × tread × width by 1 + 2 + 3 and so on up to the number of steps. The Steps shape does this and adds a landing if you enter one." },
		{ question: "Is premix or ready-mix the better choice?", answer: "Compare the counts: two cubic yards is 90 bags of 80 lb to lift and mix, and a slab should be placed without long breaks. Enter prices in both tabs to compare cost." },
	],
	seoDescription: "Work out concrete for slabs, footings, columns and steps in yards or metres, then get premix bags, a ready-mix order, or cement, sand and aggregate.",
};
