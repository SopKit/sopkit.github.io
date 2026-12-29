import { describe, expect, test } from "bun:test";
import { calculators } from "../../src/lib/engines/calculators.js";
import { divisors, isPrime, nextPrime, previousPrime, primeFactors, primeReport } from "../../src/lib/calculators/integers";

describe("prime-checker", () => {
	test("counts of primes match the published values", () => {
		const count = (limit: number) => Array.from({ length: limit + 1 }, (_, i) => BigInt(i)).filter(isPrime).length;
		expect(count(100)).toBe(25);
		expect(count(1000)).toBe(168);
		expect(count(10000)).toBe(1229);
	});
	test("numbers that fool weaker tests", () => {
		// Carmichael numbers, and the smallest strong pseudoprime to bases 2, 3, 5 and 7.
		for (const n of [561n, 1105n, 1729n, 3215031751n, 3474749660383n]) expect(isPrime(n)).toBe(false);
	});
	test("known large primes", () => {
		expect(isPrime(2n ** 61n - 1n)).toBe(true);
		expect(isPrime(1000000007n)).toBe(true);
		expect(isPrime(18446744073709551557n)).toBe(true); // largest prime below 2^64
	});
	test("factorizations", () => {
		expect(primeFactors(4294967297n)).toEqual([641n, 6700417n]); // Euler, 1732
		expect(primeFactors(600851475143n)).toEqual([71n, 839n, 1471n, 6857n]);
		expect(primeFactors(2n ** 67n - 1n)).toEqual([193707721n, 761838257287n]); // Cole, 1903
	});
	test("neighbours and divisors", () => {
		expect(nextPrime(113n)).toBe(127n);
		expect(previousPrime(2n)).toBeNull();
		expect(divisors(360n)).toHaveLength(24);
	});
	test("0, 1, negatives and bad input", () => {
		expect(primeReport("1")).toStartWith("1 is not a prime number");
		expect(primeReport("0")).toStartWith("0 is not a prime number");
		expect(primeReport("-7")).toStartWith("−7 is not a prime number");
		expect(() => primeReport("")).toThrow("Enter a whole number");
		expect(() => primeReport("1.5")).toThrow("Only whole numbers");
	});
	test("the page runs this code", async () => {
		expect(await calculators["prime-checker"].run({ number: "91" })).toBe(primeReport("91"));
	});
});
