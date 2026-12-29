import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This CSS clamp() calculator turns two sizes and two screen widths into one line of CSS that moves smoothly between them. Use it for font sizes, or choose padding, gap or a custom property instead. It also lists the size at common screen widths and checks whether readers can still zoom the text to twice its size.

With the values that are loaded, 16px at 360px wide and 32px at 1440px wide, the result is:

font-size: clamp(1rem, 0.6667rem + 1.4815vw, 2rem);

## The arithmetic behind it

The size has to grow by 16 pixels while the screen grows by 1080. That is 0.014815 pixels per pixel of width, or 1.4815vw, since 1vw is a hundredth of the width. At 360 pixels wide, this part gives 5.33 pixels, so a fixed 10.67 pixels (0.6667rem) is missing from the 16. The first and last values in clamp() stop the text from getting smaller or larger than you planned.

We opened a page with this line in Chrome and read the computed size at several widths:

- 375 px wide: 16.22 px
- 768 px wide: 22.05 px
- 1024 px wide: 25.84 px
- 1280 px wide: 29.63 px

## Why there is a zoom check

Browser zoom makes the window narrower in CSS pixels, and vw units react to that by shrinking. Large fluid headings can therefore grow much less than the reader asked for. The accessibility rule WCAG 1.4.4 wants text to reach 200%.

Try 16 to 48 pixels on the same two widths. The calculator reports a failure for windows from 1171 to 2339 pixels wide: even the maximum zoom of 500% does not double the text there. It also names the largest size that always passes, 40 pixels in this case. The rule behind that number is simple. As long as the big size is at most 2.5 times the small one, zoom keeps working.

## Choosing the four numbers

- Body text needs little range. 16 to 18 or 17 to 20 pixels is plenty.
- Main headings often go from 28 or 32 up to 48 or 64.
- Take the width of the narrowest phone you design for, usually 360 or 375, and the width at which your layout stops growing, for example 1280.
- Keep rem as the unit. Text in px ignores the font size a reader has set in the browser.

## Limits

The line depends on the browser window and not on the column the text sits in. For a card that can be narrow on a wide screen, replace vw with cqi and make the card a container. Root font size (px) must match your style sheet: leave 16 unless your CSS sets another size on the html element.

## Spacing that grows with the screen

Set CSS property to padding, gap or margin-block to get the same kind of line for space. A section with 24 pixels of padding on a phone and 64 on a desktop needs no media query then. The zoom check is about text, so it is left out for these three. With --fluid-size you get a custom property that several rules can share.

clamp() needs Chrome 79, Firefox 75 or Safari 13.1, all from 2019 and 2020. For older browsers, write a fixed font-size on the line before it.`,
	features: [
		"One clamp() line from two sizes and two screen widths, for text or for spacing",
		"Output in rem or px, with a root size you can change",
		"Table of the resulting size at 320 to 1920 pixels and at your own two widths",
		"Zoom check against WCAG 1.4.4 with the window widths that fail",
		"Largest safe size when the check does not pass",
		"Also works for text that should get smaller on wide screens",
	],
	howToUse: {
		name: "How to calculate a clamp() value",
		steps: [
			{ name: "Enter the two sizes", text: "Fill in Size on small screens (px) and Size on large screens (px)." },
			{ name: "Enter the two widths", text: "Set Small screen width (px) and Large screen width (px), the points where scaling begins and ends." },
			{ name: "Choose the property", text: "Leave CSS property on font-size, or pick padding, gap, margin-block or --fluid-size. Then look through Size at common screen widths." },
			{ name: "Read the zoom check", text: "If it fails, lower the large size to the value it suggests or raise the small one." },
			{ name: "Copy the CSS", text: "Paste the line into the rule for your heading, paragraph or box." },
		],
	},
	faqs: [
		{ question: "Do I still need media queries for font sizes?", answer: "Usually not, because the size already follows the width between your two limits. You may still want them for other changes such as line length or alignment." },
		{ question: "Why not just use font-size: 4vw?", answer: "It has no lower or upper limit, so text gets tiny on phones and huge on wide screens, and it does not react to zoom at all." },
		{ question: "What does the middle value in clamp() do?", answer: "It is the preferred size: a fixed part plus a part that grows with the window. The browser uses it whenever it lies between the first and the last value." },
		{ question: "Can I use the result for padding or gaps?", answer: "Yes. Choose padding, gap or margin-block under CSS property. The zoom check only matters for text." },
		{ question: "Why does the table show 22.04 px where the browser says 22.05?", answer: "The CSS is rounded to four decimals, and the table is calculated from the exact values. The difference is far too small to see." },
	],
	seoDescription: "Get one clamp() line from a phone and a desktop font size. See the size at common screen widths and check that the text still passes the 200% zoom rule.",
};
