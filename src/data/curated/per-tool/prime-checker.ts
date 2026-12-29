import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Enter a whole number of up to 20 digits to find out whether it is prime. If it is not, you get its prime factorization and its divisors. 91 looks prime to many people, but the checker shows 7 × 13. For 97 it answers that the only divisors are 1 and 97, and it names the primes on either side, 89 and 101.

## What counts as prime

A prime number has exactly two divisors, 1 and itself. That wording settles the odd cases.

- 1 is not prime, because it has only one divisor.
- 2 is prime, and it is the only even one. Every other even number can be divided by 2.
- 0 and negative numbers are not prime. The definition is about whole numbers above 1.

There are 25 primes below 100: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89 and 97. The impostors in that range that people most often fall for are 51 (3 × 17), 57 (3 × 19), 87 (3 × 29) and 91.

## Checking by hand

You only need to try primes up to the square root. For 113 the root is a little under 11, so testing 2, 3, 5 and 7 is enough. None of them divides 113, so it is prime. Quick tests help: a number is divisible by 3 when its digits add up to a multiple of 3, and by 5 when it ends in 0 or 5.

## How the checker does it

Trying every possible divisor would take too long for a 20-digit number. The page uses the Miller-Rabin test instead, with the first 13 primes as bases. That test is only probabilistic in general, but mathematicians have proved that this set of bases makes no mistake below 3.3 × 10^24, far above the limit here. The answer is a fact, not a likelihood.

Factors are found with a combination of trial division and Pollard's rho method. The number 2305843009213693951, which is 2^61 − 1, is confirmed as prime at once. 4294967297, which Fermat believed to be prime, splits into 641 × 6700417.

Being able to factor 20 digits quickly is no threat to encryption. RSA keys are built from primes with hundreds of digits.`,
	features: [
		"Yes or no answer for whole numbers up to 20 digits",
		"Prime factorization with exponents, such as 360 = 2^3 × 3^2 × 5",
		"List of all divisors when there are 200 or fewer",
		"The previous and the next prime",
		"Proven method for this range, with no chance of a false prime",
		"Explains why 0, 1 and negative numbers are not prime",
	],
	howToUse: {
		name: "How to check whether a number is prime",
		steps: [
			{ name: "Type the number", text: "Enter it in Whole number. Thousands commas are allowed, decimals are not." },
			{ name: "Press Check number", text: "The first line says whether it is prime and, if not, names its smallest divisor." },
			{ name: "Use the details", text: "Prime factorization, Divisors and the neighbouring primes are listed below." },
		],
	},
	faqs: [
		{ question: "Is 1 a prime number?", answer: "No. A prime needs exactly two different divisors and 1 has only one. Leaving it out also means that every number has a single prime factorization." },
		{ question: "Is 2 a prime number?", answer: "Yes, the smallest one and the only even one." },
		{ question: "Is 57 prime?", answer: "No, 57 is 3 × 19. Its digits add up to 12, which is a multiple of 3, and that gives it away." },
		{ question: "How many prime numbers are there?", answer: "Endlessly many. Euclid showed that any finite list of primes can be used to find one that is missing from it." },
		{ question: "What are twin primes?", answer: "Two primes that differ by 2, such as 11 and 13 or 101 and 103. Look at the previous and next prime in the result to see whether your number has a twin." },
	],
	seoDescription: "Check whether a number of up to 20 digits is prime. Shows the prime factorization, all divisors when there are 200 or fewer, and the primes next to it.",
};
