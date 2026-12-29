import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A 1,500 watt heater that runs two hours a day uses 3 kWh. At 0.18 per kWh that is 0.54 a day, 16.43 a month and 197.10 a year. Enter the watts of your own device, how long it runs and what you pay per kWh to get its running cost.

## The formula

Electricity is sold by the kilowatt-hour: 1,000 watts for one hour. So watts × hours ÷ 1,000 gives the kWh, and kWh × price gives the cost. A month here is a twelfth of a 365-day year, and a device used five days a week is counted for five sevenths of it.

## Finding the watts

Look for a W figure on the plate at the back, on the charger or in the manual. If there is only V and A, multiply them: 230 V × 2 A is 460 W. The plate gives the most the device can draw. A heater or kettle really does use that. A computer, a television or a washing machine uses much less most of the time, so the result will be too high.

Three cases need another way in:

- Fridges, freezers and air conditioners switch themselves on and off. Take the yearly kWh from the energy label instead. Divide it by 8.76 to get average watts and set 24 hours. A label of 400 kWh works out at 45.7 watts.
- Things on standby run all day at a low power. A box that draws 8 watts around the clock costs 12.61 a year at 0.18.
- Anything with changing load is best measured with a plug-in energy meter over a day or a week.

## The right price per kWh

Use the full price of one more unit: energy plus delivery plus tax. Leave out the fixed daily or monthly charge, because you pay that anyway. If your tariff has steps or night rates, use the one that applies when the device runs. Mind the decimal point too: 18 cents is 0.18, not 18.

## Is it worth replacing?

Run the sum twice. Ten 60 watt bulbs for five hours a day cost 197.10 a year. Ten 9 watt LED lamps cost 29.57, so the change saves about 168. That gives you a figure to hold against the price of the new ones. For heating, remember that every plug-in heater turns a kWh into the same amount of heat. A smaller one only costs less because it gives less.`,
	features: [
		"Cost per year, per month and per day of use",
		"Energy in kWh, so you can compare with your bill",
		"Several identical devices in one go",
		"Days per week, for things that are not used daily",
		"Works with any currency: the answer is in the same one as your price",
	],
	howToUse: {
		name: "How to calculate what a device costs to run",
		steps: [
			{ name: "Enter the power", text: "Type the watts from the label in Power (watts) and set Number of devices." },
			{ name: "Say how long it runs", text: "Fill in Hours in use each day and Days in use each week." },
			{ name: "Enter your price", text: "Copy the unit price from your bill into Price per kWh, as 0.18 for 18 cents." },
			{ name: "Get the cost", text: "Press Work out the cost." },
		],
	},
	faqs: [
		{ question: "How much does it cost to run a 1,500 watt heater?", answer: "1.5 times your price per kWh for each hour. At 0.18 that is 0.27 an hour, or 2.16 for eight hours." },
		{ question: "How do I convert watts to kWh?", answer: "Multiply by the hours of use and divide by 1,000. A 100 watt device running for ten hours uses 1 kWh." },
		{ question: "How do I work out the cost of running a fridge?", answer: "Multiply the yearly kWh on its energy label by your price. Watts on the back plate give too high a figure, because the compressor is off for part of the day." },
		{ question: "Does a device use power when it is switched off?", answer: "Many do if they stay plugged in, such as televisions with a remote control. It is a few watts or less, but it runs for 24 hours." },
		{ question: "Why is my electricity bill higher than the total of my devices?", answer: "The bill also has fixed charges, and it is easy to forget water heating, the oven or a dryer. Hours of use are usually guessed too low as well." },
	],
	seoDescription: "See what a device costs to run per day, month and year from its watts, hours of use and your price per kWh. Includes tips for fridges and standby.",
};
