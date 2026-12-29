import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `$100 in 1990 bought about as much as $246.29 in 2025. That comes from the US consumer price index, which went from 130.7 to 321.9 between those years. Prices rose 146.3% in total, or 2.61% a year on average.

The calculator has three tabs, because "inflation" questions come in three kinds.

## US prices since 1913

Pick any two years from 1913 to 2025. The figures are yearly averages of CPI-U, the index for all urban consumers from the Bureau of Labor Statistics. You can also go backwards: what costs $100 now would have cost $40.60 in 1990.

Some spans are surprising. From 2020 to 2025 prices rose 24.4%, which is 4.46% a year. From 1929 to 1933 they fell, and $100 of goods dropped to $75. To check a pay rise, enter your old salary and the year you started. $50,000 in 2015 needs to be $67,911 in 2025 just to stand still.

The BLS website has its own calculator that works by month. Ours uses averages for whole years, so the two can differ by a few percent when prices moved quickly within a year. The index has one decimal place here, which matters only for the early decades: a figure for 1915 is good to about half a percent.

## Future prices

Nobody can look up the future, so this tab uses a rate you choose. At 3%, something that costs $1,000 today costs $1,343.92 in ten years, and $1,000 kept in a drawer buys what $744.09 buys now. People often expect that second number to be $700. It is not, because each year's loss is taken from a smaller amount.

Central banks in the US, the UK and the euro area aim for 2%, and India's aims for 4%. Those are targets and not forecasts.

## Find the rate

Enter an old price, a new price and the years between them. A gym membership that went from $40 to $65 in eight years rose 6.26% a year. This works in any currency, and for house prices, school fees or rent, which often move quite differently from the general index.

## What an index cannot tell you

CPI follows an average shopping basket. If most of your money goes on rent or medical care, your own inflation may be higher. The quality of goods changes as well, so a 1990 television and a 2025 one are not really the same item. The historical tab covers US dollars only. For other countries, use Find the rate with index values from the national statistics office in place of prices.`,
	features: [
		"Any two years between 1913 and 2025 for US dollars, in either direction",
		"Shows the CPI-U values used, the total change and the average yearly rate",
		"Future cost and remaining buying power at a rate you choose",
		"Average yearly increase between any two prices",
		"Year-by-year table for future prices",
		"Accepts falling prices as well as rising ones",
	],
	howToUse: {
		name: "How to adjust an amount for inflation",
		steps: [
			{ name: "Choose a tab", text: "US prices since 1913 for the past, Future prices for planning, or Find the rate for two known prices." },
			{ name: "Enter the amount", text: "Type the dollars, the amount today, or the old and new price." },
			{ name: "Set the period", text: "Give two years for the past, or a number of years and a yearly percentage for the future." },
			{ name: "Read the average rate", text: "For past years, Average rise a year tells you the steady rate that would produce the same change." },
		],
	},
	faqs: [
		{ question: "How much is $100 from 2000 worth now?", answer: "About $186.93 in 2025 prices. The index was 172.2 in 2000 and 321.9 in 2025." },
		{ question: "Why does the calculator stop at 2025?", answer: "It uses averages for full calendar years, and the 2026 average is published only after December's figures come out in January." },
		{ question: "What inflation rate should I use for retirement planning?", answer: "Try more than one. US prices rose 2.61% a year from 1990 to 2025, so 2.5% to 3% is a reasonable middle, and running 4% as well shows how much depends on it." },
		{ question: "Does it work for Indian rupees or British pounds?", answer: "Future prices and Find the rate do. The historical tab holds US data only and does not convert currencies." },
		{ question: "Is a 3% raise good if inflation is 3%?", answer: "It keeps you level before tax. Only the part of a raise above inflation lets you buy more than last year." },
	],
	seoDescription: "Compare US dollars between any two years from 1913 to 2025 using CPI-U, project future prices, or find the average rate between two prices.",
};
