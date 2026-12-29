import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Multiply US gallons per minute by 3.785 to get liters per minute: a 10 gpm pump moves 37.9 L/min, which is 2.27 m³/h. The converter covers thirteen flow units used for taps, pumps, fans, rivers and water supply.

## Taps, showers and pumps

A standard American showerhead lets through 2.5 gpm, or 9.5 L/min. One with the WaterSense label uses no more than 2 gpm, 7.6 L/min.

To measure your own, time a bucket. If 10 liters takes 40 seconds, the flow is 10 ÷ 40 × 60 = 15 L/min. Enter 15 and read 3.96 gpm or 0.9 m³/h.

Pump sheets often plot m³/h, while garden pumps are sold in L/min or L/h. 1 m³/h is 16.7 L/min.

## US gpm or imperial gpm

A pump sheet from the UK or an older Indian one may use the imperial gallon. The same dial reading is then 20% more water: 1 UK gpm is 4.55 L/min, against 3.79 for 1 US gpm. If the sheet does not say, look for a second column in liters and divide.

## Fans and ducts

Air is quoted in CFM, cubic feet per minute. 100 CFM is 169.9 m³/h, or 47.2 L/s. These are volumes at the conditions in the duct. Compressor sheets may say SCFM, which means the volume is worked out for a fixed temperature and pressure, and that correction is not made here.

## Dams and rivers: cusec and cumec

A cusec is one cubic foot per second, 28.3 L/s. A cumec is one cubic meter per second, or 35.3 cusecs. When a flood bulletin reports a release of 100,000 cusecs, that is 2,832 m³/s.

City supply is counted by the day. MLD is a million liters per day, 11.6 L/s. The American MGD is a million US gallons per day, 3.785 MLD.

## Flow is not pressure

A pump can move a lot of water at low pressure or a little at high pressure. No unit conversion turns bar or psi into liters per minute. For that you need the curve of the pump or the size of the opening.`,
	features: [
		"L/min, L/s, L/h, mL/min, m³/h, m³/s and MLD",
		"US gpm, gph and MGD, with imperial gpm kept separate",
		"CFM for fans, cusec and cumec for rivers and dams",
		"Common values for gpm, L/min and CFM, including shower and duct sizes",
		"Definition of the gallon or cubic foot shown under the result",
	],
	howToUse: {
		name: "How to convert gpm to L/min",
		steps: [
			{ name: "Enter the flow", text: "Type the number from the pump, meter or fan in Value." },
			{ name: "Pick the unit on the label", text: "From starts on US gallon per minute. Cusec is listed as Cubic foot per second, and cumec as Cubic meter per second." },
			{ name: "Pick the unit you need", text: "To starts on Liter per minute. All the others are listed as well." },
		],
	},
	faqs: [
		{ question: "How many L/min is 1 gpm?", answer: "3.785 L/min for a US gallon and 4.546 L/min for an imperial one." },
		{ question: "How do I convert m³/h to L/s?", answer: "Divide by 3.6. A flow of 36 m³/h is 10 L/s." },
		{ question: "How many cusecs make a cumec?", answer: "35.31. One cusec is 0.0283 m³/s." },
		{ question: "How do I convert CFM to m³/h?", answer: "Multiply by 1.699. A 350 CFM fan moves about 595 m³/h." },
		{ question: "Can it convert kg/h or lb/h?", answer: "No. Those are mass flows. Divide by the density first: 1,000 kg/h of water is about 1 m³/h." },
	],
	seoDescription: "Convert gpm to L/min, m³/h, CFM, cusec and MLD for pumps, showers, fans and dams. US and imperial gallons are kept apart. No SCFM correction.",
};
