import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A logarithm answers the question "which power?". The log base 2 of 64 is 6, because 2^6 = 64. Give this calculator a positive value and a base and it returns that power, together with the natural log (ln), the common log (base 10) and the binary log (base 2) of the same value.

## Which base do people mean?

It depends on the field, and that causes mistakes.

- In school and in chemistry, log without a base is base 10. pH is one example: a hydrogen ion concentration of 0.001 mol/l has log −3, so the pH is 3.
- In calculus, statistics and most programming languages, log means the natural logarithm with base e, about 2.71828. School calculators call that one ln.
- In computing, base 2 is common. The log base 2 of 1,000,000 is about 19.93, so 20 yes-or-no questions are enough to find one item in a sorted list of a million.

Type the letter e in the base field for the natural logarithm.

## Changing the base

Any logarithm can be worked out from another one: log base b of x = ln(x) ÷ ln(b). The last line of the result fills in this formula. For log base 3 of 50 it is 3.912 ÷ 1.0986 = 3.5609. You can use it with the ln key on any calculator.

## Rules worth remembering

- log(a × b) = log(a) + log(b)
- log(a ÷ b) = log(a) − log(b)
- log(a^n) = n × log(a)

The third one solves equations with the unknown in the exponent. Money that grows by 7% a year has doubled when 1.07^n = 2. The answer is the log base 1.07 of 2: enter 2 and 1.07 to get 10.24 years.

## What has no logarithm

The log of 0 does not exist, since no power of a positive base gives 0. The log of a negative number is not a real number. The base has to be positive and cannot be 1, because every power of 1 is 1. In each of these cases you get a sentence with the reason.

Values between 0 and 1 are fine and have a negative logarithm when the base is above 1. If the base is below 1 the signs swap: the log base 0.5 of 8 is −3.

Whole answers are confirmed by raising the base to the result, so the log base 10 of 1,000 is shown as 3. Many programs return 2.9999999999999996 for it. Other answers are rounded to 12 digits and carry the ≈ sign.`,
	features: [
		"Logarithm to any positive base, including e and decimals",
		"ln, log base 10 and log base 2 in the same result",
		"The matching power shown as a check, such as 2^6 = 64",
		"Change of base formula with your numbers filled in",
		"Handles values such as 1e400 that overflow other calculators",
		"Reasons given for 0, negative values and invalid bases",
	],
	howToUse: {
		name: "How to calculate a logarithm",
		steps: [
			{ name: "Enter the Positive value", text: "This is the number you want the logarithm of. 0.001, 1/8 and 1e-12 all work." },
			{ name: "Enter the Logarithm base", text: "Use 10 for the common log, e for the natural log or any other positive number except 1." },
			{ name: "Press Calculate logarithm", text: "The first line is the answer, and the second shows why it is right." },
		],
	},
	faqs: [
		{ question: "What is the difference between log and ln?", answer: "ln always has base e. log means base 10 in school mathematics and often base e in programming, so check the context. ln(x) is about 2.3026 times log base 10 of x." },
		{ question: "How do I undo a logarithm?", answer: "Raise the base to it. If the log base 10 of x is 2.5, then x = 10^2.5, about 316.2. This is called the antilogarithm." },
		{ question: "What is log base 2 of 1024?", answer: "10, because 2^10 = 1024." },
		{ question: "Why is the log of 1 always 0?", answer: "Every positive base raised to the power 0 gives 1." },
		{ question: "Can a logarithm be negative?", answer: "Yes. With a base above 1, every value between 0 and 1 has a negative logarithm. log base 10 of 0.01 is −2." },
	],
	seoDescription: "Find the logarithm of a number to any base, with ln, log base 10 and log base 2, the change of base step, and a check such as 2^6 = 64.",
};
