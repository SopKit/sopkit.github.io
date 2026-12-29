import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `₹1,50,000 a year in a Public Provident Fund account at 7.1% comes to ₹40,68,209 after 15 years. ₹22,50,000 of it is your own money and ₹18,18,209 is tax-free interest. The calculator shows this for any deposit from ₹500 to ₹1,50,000 a year, and for an account that you extend to 20, 25 or 30 years.

## 5 April is worth more than it looks

PPF pays interest for a month on the lowest balance between the 5th and the month's end. The interest of all twelve months is added once, on 31 March. When you pay in therefore changes the result, even if the yearly total is the same. For ₹1,50,000 a year over 15 years:

- Everything by 5 April: ₹40,68,209
- ₹12,500 by the 5th of every month: ₹39,44,599
- Everything after 5 March: ₹37,98,515

Between the first and the last lie ₹2.7 lakh. Many people pay in March to save tax. Paying a few weeks later, at the start of April, puts the deposit in the next year's 80C limit but earns almost a full year more.

With the first option each year is simple: closing balance = (last balance + deposit) × 1.071.

## After 15 years

You may close the account, or carry on in blocks of five years. The two ways to carry on are the switch in the form:

- Keep depositing. ₹1,50,000 a year for one more block brings the balance to ₹66,58,288 after 20 years.
- Stop depositing and leave the money in. It grows to ₹57,32,587.

To go on with deposits you must hand in a form at the bank or post office within one year of maturity. If you do not, the account runs on without deposits, and after a year of that you cannot switch back.

## Smaller deposits

₹1,000 a month is ₹12,000 a year, and grows to ₹3,25,457 if paid each April or ₹3,15,568 if paid monthly. Deposits have to be in multiples of ₹50. Above ₹1,50,000 a year, counting accounts you hold for a child, the excess earns nothing.

## Details that move the real figure

- The 15 years are counted from the end of the financial year in which you opened the account. One opened in April therefore runs nearly 16 years and has room for a sixteenth deposit, which the estimate leaves out.
- The rate is set for each quarter. It has been 7.1% since April 2020, and nothing guarantees that it stays there. Type 6.5% or 7.5% to see the range.
- Loans and part withdrawals reduce the balance, and with it the interest. Withdrawals are possible from the seventh financial year.

Deposits qualify for the 80C deduction only in the old tax regime. The interest and the maturity amount are free of tax in both.`,
	features: [
		"Maturity amount for 15, 20, 25 or 30 years",
		"April, monthly and March deposits, each with the correct interest",
		"Extension with or without further deposits",
		"Rate of the current quarter filled in, with the date it was checked",
		"Checks the ₹500 minimum and the ₹1,50,000 maximum",
		"Deposit, interest and closing balance for every year",
	],
	howToUse: {
		name: "How to calculate PPF maturity",
		steps: [
			{ name: "Enter Deposit each year", text: "Type the total for a financial year, up to ₹1,50,000." },
			{ name: "Choose when You deposit", text: "Pick the option closest to your habit. By 5 April earns the most." },
			{ name: "Check the Interest rate", text: "The current rate is filled in. Change it to test another one." },
			{ name: "Decide on an extension", text: "Choose a number of blocks under Extension after 15 years, and use the switch if deposits stop." },
			{ name: "Read the Maturity estimate", text: "The maturity amount comes first, then Your deposits and Interest. The yearly table is below." },
		],
	},
	faqs: [
		{ question: "How much is ₹1.5 lakh a year in PPF after 15 years?", answer: "₹40,68,209 at 7.1%, if each deposit is made by 5 April. With monthly deposits it is ₹39,44,599." },
		{ question: "Can I open two PPF accounts?", answer: "Not in your own name. You may run one more for a minor child, but the ₹1,50,000 limit covers both together." },
		{ question: "What if I miss a year?", answer: "The account becomes inactive. You can revive it before maturity by paying ₹500 and a ₹50 fee for each year missed." },
		{ question: "Is PPF better than a fixed deposit?", answer: "PPF interest is tax-free, so 7.1% can beat a higher FD rate once tax is counted. An FD gives you the money back much sooner." },
		{ question: "Can I take money out before 15 years?", answer: "Partly, from the seventh financial year. Closing the account early is allowed after five years for reasons such as serious illness or higher education, at a lower rate." },
	],
	seoDescription: "Calculate the PPF maturity amount at 7.1% for 15 to 30 years. Compare paying by 5 April, monthly or in March, with interest and balance for every year.",
};
