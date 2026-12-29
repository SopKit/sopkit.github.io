import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Shorten JavaScript with Terser, the program many build tools use. It removes comments and spaces, shortens the names of local variables and computes what is already known, and the code still does the same.

## Example

function withTax(price, rate) { const tax = price * rate; return price + tax; } followed by console.log(withTax(100, 0.18)); becomes

function withTax(n,o){return n+n*o}console.log(withTax(100,.18));

The variable tax is gone, price and rate have one letter each, and withTax keeps its name because other files might call it.

## Two settings

ECMAScript module is for files with import and export at the top. In a module, nothing outside can see a function that is not exported, so its name can be shortened as well. For a classic script leave it off.

Shorten local names can be switched off if an error log should show real names, or if your code uses eval or reads the names of parameters. Old AngularJS code without annotations is the usual example: it breaks when names change.

## What stays

Names of properties are never changed, because item.price may come from a server. Comments with @license, @preserve or a beginning of /*! stay in the file. TypeScript and JSX are not accepted. Compile them first.

## Is it safe to publish?

Shorter is not secret. Anyone can format the file again and read it. Keys and passwords do not belong into code for the browser, minified or not. Keep your source and create a source map in a real build, so that an error in line 1, column 48,120 can be traced.`,
	features: [
		"Uses Terser with its usual rules for safe compression",
		"Shortens local names, and top-level names in modules",
		"Keeps property names and licence comments",
		"Reports syntax errors with their place",
		"Loads the program only when you press the button",
	],
	howToUse: {
		name: "How to minify JavaScript",
		steps: [
			{ name: "Paste the code", text: "Put plain JavaScript into Input." },
			{ name: "Choose the settings", text: "Switch on ECMAScript module for files with import or export." },
			{ name: "Run it", text: "Press Run JavaScript Minifier." },
			{ name: "Test the result", text: "Load minified.js in your page and look at the console before you publish it." },
		],
	},
	faqs: [
		{ question: "What is the difference between minifying and obfuscating?", answer: "Minifying makes a file small, and hard to read only by accident. Obfuscating makes it hard to read on purpose and often larger." },
		{ question: "Does minified code run faster?", answer: "It loads and is read a little sooner. The speed of the calculations stays the same." },
		{ question: "Why do I get an error for valid TypeScript?", answer: "Types are not JavaScript. Run the TypeScript compiler or a bundler first." },
		{ question: "Can I join several files?", answer: "Paste them one after another in the order your page loads them. Look out for the same name in two files." },
	],
	seoDescription: "Minify JavaScript with Terser in your browser. Shortens local names, keeps property names and licence comments, and accepts modules.",
};
