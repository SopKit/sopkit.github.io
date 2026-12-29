import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `CGPA is the credit-weighted average of your semester results: multiply each semester's SGPA by that semester's credits, add the products, and divide by the total credits. Enter one row per semester here and the CGPA appears as you type, along with the plain average if the two differ.

## The formula, with the UGC's own example

The University Grants Commission writes it as CGPA = Σ(Ci × Si) ÷ ΣCi, where Si is the SGPA of a semester and Ci its credits. The rows loaded when you open the page are the illustration printed in the UGC guidelines: SGPAs of 6.9, 7.8, 5.6, 6.0, 6.3 and 8.0 with 20, 22, 25, 26, 26 and 25 credits.

The products add up to 969.4 and the credits to 144, so the CGPA is 6.73. Adding the six SGPAs and dividing by six gives 6.77. The difference is small here, but it can cost you a cutoff such as 6.75.

## When you do not know the credits

Clear the credits column in every row and you get the plain average. That is exact when all semesters carry the same credits and close when they are nearly equal. Lateral entry, a light final year or a semester with a big project are the usual reasons for credits to differ.

The calculator will not mix the two. If some rows have credits and others do not, it asks you to finish the column or clear it.

## Planning the next semester

Add a row with the SGPA you hope for. Continuing the example, a seventh semester of 20 credits at 9.0 lifts 6.73 to 7.01. The more credits you already have, the less one semester can move the total, so an early poor result is easier to repair than a late one.

## Why your marksheet may show another number

- Some universities replace the old grade after a repeat exam, others keep both attempts. Use the SGPA from your latest marksheet.
- Audit courses and non-credit papers have no credits and do not belong here.
- A few universities weigh later years more heavily or count only a set number of credits. Your academic regulations say so if it applies.
- Working from SGPAs already rounded to two decimals can shift the last digit by one compared with a sum over every course.`,
	features: [
		"Weights every semester by its credits, as the UGC guidelines set out",
		"Falls back to a plain average when no credits are entered, and says so",
		"Shows the plain average next to the weighted one whenever they differ",
		"Lets you add up to 20 semesters, including one you are still planning",
		"Rejects an SGPA above 10 and tells you which semester is wrong",
	],
	howToUse: {
		name: "How to calculate your CGPA",
		steps: [
			{ name: "Clear the example", text: "Press Clear all to empty the UGC sample rows." },
			{ name: "Fill in SGPA", text: "Type the SGPA of each finished semester from your marksheets." },
			{ name: "Fill in Total credits", text: "Enter the credits of that semester, or leave the whole column empty for a plain average." },
			{ name: "Add semesters", text: "Use Add semester for more rows. Rows without an SGPA are ignored." },
		],
	},
	faqs: [
		{ question: "Can I just average my SGPAs?", answer: "Only if every semester has the same number of credits. Otherwise a semester with 26 credits should count for more than one with 18, and a plain average hides that." },
		{ question: "How is CGPA different from SGPA?", answer: "SGPA covers one semester and is built from course grades. CGPA covers every semester so far. Use the SGPA tab first if you only have course grades." },
		{ question: "Does a failed subject lower my CGPA?", answer: "A fail has a grade point of 0, so it pulls down that semester's SGPA and through it the CGPA. What happens after you clear the paper depends on your university's rules for repeats." },
		{ question: "How many decimals should I report?", answer: "The UGC guidelines round SGPA and CGPA to two decimals, and this page does the same. Do not round up further on a form, because recruiters compare it with your marksheet." },
		{ question: "Can I use it for a 4-point or 7-point scale?", answer: "The sum is the same on any scale, so results up to 10 work. The check for wrong entries only catches numbers above 10." },
	],
	seoDescription: "Work out your CGPA from semester SGPAs and credits with the UGC formula. Leave credits blank for a plain average, or add a semester to plan ahead.",
};
