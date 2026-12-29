import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Enter two or more whole numbers to get their least common multiple and greatest common divisor in one go. For 12, 18 and 30 the LCM is 180, the smallest number all three divide into, and the GCD is 6, the largest number that divides all three. GCD is the same thing as HCF (highest common factor) or GCF.

## Which one does your problem need?

LCM questions are about things lining up again. Buses that leave every 12 and 18 minutes leave together every 36 minutes. A common denominator for 1/12 and 1/18 is 36. Hot dogs in packs of 10 and buns in packs of 8 come out even at 40 of each.

GCD questions are about splitting evenly. A floor of 84 by 126 cm can be covered with square tiles of at most 42 cm without cutting any. The fraction 84/126 becomes 2/3 after dividing both parts by 42.

## How the answer is found

The working under the result uses Euclid's method. Divide the larger number by the smaller, keep the remainder, and repeat with the smaller number and that remainder until nothing is left over.

- 126 = 1 × 84 + 42
- 84 = 2 × 42 + 0

The last remainder above zero is 42, so that is the GCD. The LCM follows from it: multiply the numbers and divide by the GCD, 84 × 126 ÷ 42 = 252. With three or more numbers the calculator does this in pairs and carries the result forward.

Prime factors give the same answers another way, and they are listed too: 84 = 2^2 × 3 × 7 and 126 = 2 × 3^2 × 7. For the GCD take each shared prime at its lowest power, 2 × 3 × 7. For the LCM take every prime at its highest power, 2^2 × 3^2 × 7.

That product rule only works for two numbers at a time. Multiplying three numbers and dividing by their GCD is a common mistake: 12 × 18 × 30 ÷ 6 is 1,080, six times the real LCM.

## Large numbers, zero and negatives

Every digit is kept, however long the numbers are, up to 1,000 digits each. The GCD of 123456789012345678901234567890 and 987654321098765432109876543210 is 9000000000900000000090. Ordinary calculators round such numbers before they start.

Signs are ignored, so −12 and 18 give 6 and 36. If the list contains 0 the LCM is 0, because 0 is a multiple of everything. Two numbers that share no divisor except 1, such as 8 and 9, are called coprime, and their LCM is simply their product.

Decimals and fractions are refused. To find the LCM of 0.6 and 0.8, multiply both by 10, take the LCM of 6 and 8, which is 24, and divide by 10 again to get 2.4.`,
	features: [
		"Takes from 2 to 50 whole numbers in one list",
		"Shows LCM and GCD (HCF, GCF) together",
		"Prints each division of Euclid's method",
		"Lists the prime factors of numbers up to 20 digits",
		"Exact for numbers with hundreds of digits",
		"Says when numbers are coprime and explains results that involve 0",
	],
	howToUse: {
		name: "How to find the LCM and GCD",
		steps: [
			{ name: "List your numbers", text: "Type them in Whole numbers, separated by commas or spaces, for example 12, 18, 30. Leave out thousands commas." },
			{ name: "Press Find GCD and LCM", text: "The first two lines of the result are the answers." },
			{ name: "Follow the working", text: "Prime factors and the steps of Euclid's method are listed below, ready to compare with your own." },
		],
	},
	faqs: [
		{ question: "Is GCD the same as HCF and GCF?", answer: "Yes. Greatest common divisor, highest common factor and greatest common factor are three names for one number." },
		{ question: "How do I find the LCM of three numbers?", answer: "Find the LCM of the first two, then the LCM of that result and the third. For 4, 6 and 10: 4 and 6 give 12, and 12 and 10 give 60." },
		{ question: "Can the LCM be one of the numbers?", answer: "Yes, when the largest number is a multiple of all the others. The LCM of 5, 10 and 20 is 20." },
		{ question: "What does a GCD of 1 mean?", answer: "The numbers are coprime. A fraction made from two coprime numbers cannot be simplified." },
		{ question: "What is the LCM of the numbers from 1 to 10?", answer: "2,520. It is the smallest number that can be divided by each of them without a remainder." },
		{ question: "Why is the LCM 0 when my list has a 0?", answer: "The only multiple of 0 is 0 itself, so it is the only multiple the numbers share. Remove the 0 if it was typed by accident." },
	],
	seoDescription: "Find the least common multiple and greatest common divisor (HCF) of up to 50 whole numbers, with prime factors and every step of Euclid's method.",
};
