import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Divide the classes you attended by the classes held and multiply by 100. If the answer is 75 or more, this page tells you how many classes you can still skip; if it is lower, it tells you how many you have to attend in a row to get back.

## Above the line: how many you can miss

Say 50 classes were held and you went to 45. That is 90%. You can miss the next 10, because 45 out of 60 is exactly 75%. Miss an eleventh and you are at 73.77%.

Students often guess this wrong. A quarter of the classes held so far is not your remaining allowance, since every class you skip also raises the total.

## Below the line: how many you need

With 22 out of 32 you are at 68.75%. Attending the next 8 without a break gives 30 out of 40, which is 75%. Climbing back is slow: at this target, every class missed beyond your allowance takes three attended classes to repair.

Fill in Classes left this term and the page also answers the more useful question. If 30 classes remain in that example, you need at least 25 of them and can afford to miss 5. When even full attendance would not be enough, it says so, and that is the moment to talk to your department.

## Where the 75% rule comes from

In India the figure goes back to University Grants Commission regulations of 2003, which leave the minimum to each university but say it should ordinarily not be below 75% of lectures, tutorials, seminars and practicals. So the rule that binds you is your own university's. Some courses differ:

- Medical students need 75% in theory and 80% in practicals and clinics under the National Medical Commission's rules.
- Law has had a 70% minimum from the Bar Council of India. In November 2025 the Delhi High Court told law colleges not to bar students from exams over attendance while the Council reviews its rules, so ask your college what applies now.

Change the target to 65, 80, 85 or any other figure and all counts follow.

## Before you rely on the number

- Percentages here are cut off at two decimals, not rounded up. 74.99% is shown as 74.99%, because a strict office will not call it 75%.
- Practicals sometimes count double or are recorded separately. Run them as their own course.
- Medical and duty leave are handled by local rules. Some colleges add the days back, others only consider them in an appeal.`,
	features: [
		"Counts the classes you can skip and the classes you must attend, whichever applies",
		"Plans the rest of the term when you know how many classes are left",
		"Accepts any target from just above 0 to 100 percent",
		"Tracks up to 20 courses, names the ones below the target and remembers your list in this browser",
		"Refuses more classes attended than held, and half classes",
		"Slider that shows your percentage after the next 1 to 30 attended classes",
	],
	howToUse: {
		name: "How to check your attendance",
		steps: [
			{ name: "Set the target", text: "Leave Target Attendance Requirement at 75 or press 65%, 80% or 85%." },
			{ name: "Enter your record", text: "Fill in Classes Attended and Total Classes Conducted from the college portal." },
			{ name: "Add what is left", text: "Classes left this term is optional. It adds a sentence on how many of them you need." },
			{ name: "Read the plan", text: "Safe Bunks Left and Classes Needed are next to the percentage." },
			{ name: "Do every subject", text: "Open Semester Multi-Course Tracker and give each course its own row." },
		],
	},
	faqs: [
		{ question: "Does 74.9% count as 75%?", answer: "Not by the arithmetic. Whether an office rounds it up is a local decision, so do not plan on it." },
		{ question: "How many classes can I miss out of 40 at 75%?", answer: "Ten. You need 30 out of 40." },
		{ question: "Is the total or each subject checked?", answer: "Many colleges check every subject. The tracker therefore gives a result per course as well as one for all of them." },
		{ question: "Why can I no longer reach 100%?", answer: "One missed class stays in the record for good. The share can come close to 100 but never get there." },
		{ question: "Is my list of courses saved?", answer: "Yes, in this browser on this device. Clearing the site data deletes it, and it does not appear on your other devices." },
	],
	seoDescription: "Enter classes attended and held to see your attendance, how many classes you can still miss at 75%, or how many you must attend to get back above it.",
};
