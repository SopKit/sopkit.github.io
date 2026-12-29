import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Fuel cost is distance divided by mileage, times the price of fuel. For a 300 km drive in a car that does 15 km per litre with petrol at ₹100, you need 20 litres and pay ₹2,000.

## Three sets of units

Countries measure this differently, so the page has a tab for each habit.

- km and litres: mileage in km per litre, as in India, or in litres per 100 km, as in most of Europe. When you change the unit the figure is converted, so 15 km per litre becomes 6.67 litres per 100 km.
- US miles and gallons: 200 miles at 28 mpg and $3.50 a gallon costs $25.
- UK miles and litres: mileage in miles per gallon but fuel sold by the litre. A UK gallon is 4.546 litres and a US gallon 3.785, which is why the same car has a higher mpg figure in Britain.

Each tab keeps its own numbers. A price per litre left in a field meant for gallons would be wrong by a factor of almost four.

## Both ways, and split between people

Return trip doubles the distance. With it switched on and four people in the car, the example comes to ₹4,000 for 40 litres, or ₹1,000 each. The cost per km stays at ₹6.67, which is handy when a colleague pays you for part of the way.

## Where a real trip differs

The mileage in the brochure was measured on a test bench. To find your own, fill the tank, note the odometer, drive as usual, fill up again and divide the kilometres by the litres it took. Do that over two or three tanks.

These raise the bill compared with a steady drive:

- Stop-and-go traffic, and air conditioning in slow traffic
- Speeds well above 90 km/h, because air resistance grows quickly
- A roof box, soft tyres or a full load
- Mountain roads

If in doubt, enter a mileage 10 to 15 percent lower than usual and treat the difference as your reserve.

## Fuel is not the whole cost of driving

Tolls, parking and a night on the way are extra. So are tyres, servicing and loss of value, which an employer's mileage allowance is meant to cover. If you compare the car with a train ticket, the fuel alone makes the car look cheaper than it is.`,
	features: [
		"Tabs for km and litres, US miles and gallons, and UK miles and litres",
		"Mileage in km per litre, litres per 100 km, US mpg or UK mpg",
		"Return trip switch and a share for each person in the car",
		"Cost of a single km or mile",
		"Fuel needed for the trip, so you know whether one tank is enough",
	],
	howToUse: {
		name: "How to work out the fuel for a trip",
		steps: [
			{ name: "Pick your units", text: "Choose one of the three tabs at the top." },
			{ name: "Describe the trip", text: "Enter Distance one way and switch on Return trip if you drive back." },
			{ name: "Describe the car", text: "Enter Mileage and the fuel price you paid last." },
			{ name: "Share it", text: "Set People sharing the cost and read Each person." },
		],
	},
	faqs: [
		{ question: "How do I turn litres per 100 km into km per litre?", answer: "Divide 100 by the figure. 5 litres per 100 km is 20 km per litre." },
		{ question: "Does it work for diesel, CNG or a motorbike?", answer: "Yes, as long as mileage and price use the same unit. For CNG enter km per kg as the mileage and the price per kg, and read litres as kilograms." },
		{ question: "Can I use it for an electric car?", answer: "Only as a trick: enter km per kWh and the price per kWh. The result is right although the page calls the units litres." },
		{ question: "Where does the fuel price come from?", answer: "From you. Prices change daily and by town, so the page starts with a round example and does not look anything up." },
		{ question: "Should passengers pay for the fuel only?", answer: "That is for you to agree. Many people split fuel and tolls and leave out wear on the car." },
	],
	seoDescription: "Work out the fuel and money for a drive from distance, mileage and price. For km and litres or miles and gallons, with return trip and a split by person.",
};
