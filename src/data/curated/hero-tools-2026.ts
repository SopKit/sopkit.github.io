import type { ManualToolContent } from "../tool-manual-content";

// Hand-written page content for tools added in the 2026-12-12 hero-tools pass.
export const HERO_TOOLS_2026_CONTENT: Record<string, ManualToolContent> = {
	"nps-calculator": {
	"whatItIs": "National Pension System is India's market-linked retirement account: you contribute through your working years, the corpus compounds, and at 60 you split it between a tax-free lump sum and an annuity that pays a monthly pension. This calculator models that whole arc from a monthly contribution, your current age and an expected return.\n\nThe exit split is the part most people miss. At 60 you may withdraw up to 60% tax-free, but at least 40% must buy an annuity. The pension estimate therefore depends as much on the annuity rate you assume as on market returns, so both are editable. Try a conservative 8% return alongside the 10% default to see a realistic range rather than a single optimistic number.",
	"features": [
		"Monthly contribution compounded to retirement age",
		"60% lump sum and 40% annuity split shown separately",
		"Monthly pension estimated from an editable annuity rate",
		"Invested versus gains breakdown",
		"Copyable summary for planning discussions"
	],
	"howToUse": {
		"name": "How to estimate your NPS corpus and pension",
		"steps": [
			{
				"name": "Enter monthly contribution",
				"text": "Type what you invest in NPS Tier-I each month."
			},
			{
				"name": "Set ages",
				"text": "Current age and retirement age decide the compounding years."
			},
			{
				"name": "Choose return",
				"text": "Use 8-11% to test conservative and optimistic cases."
			},
			{
				"name": "Read the split",
				"text": "Compare lump sum, annuity corpus and monthly pension."
			}
		]
	},
	"faqs": [
		{
			"question": "Is NPS return guaranteed?",
			"answer": "No. NPS invests in equity, corporate bonds and government securities, so returns are market-linked. The calculator is an illustration, not a promise."
		},
		{
			"question": "How much can I withdraw at 60?",
			"answer": "Under current rules up to 60% of the corpus can be withdrawn tax-free, and at least 40% must purchase an annuity."
		},
		{
			"question": "What tax benefit does NPS give?",
			"answer": "Contributions qualify under section 80CCD within overall limits, with an additional exclusive deduction. Check current rules before filing."
		},
		{
			"question": "Can I start NPS after 60?",
			"answer": "Entry age rules have been relaxed over time; check the latest PFRDA guidelines for your age group."
		}
	],
	"seoDescription": "Estimate your NPS retirement corpus, tax-free lump sum and monthly annuity pension from monthly contributions, age and expected returns. Free, no signup."
},
	"sukanya-samriddhi-yojana-calculator": {
	"whatItIs": "Sukanya Samriddhi Yojana is the government savings scheme for a girl child: deposits for 15 years, interest set quarterly by the government, and maturity 21 years after the account opens. This calculator applies those exact rules, including the Rs 1.5 lakh yearly deposit cap, so the maturity figure matches how the account actually behaves.\n\nBecause interest is government-set rather than market-linked, the main variable is how much you deposit each year. Depositing the full Rs 1.5 lakh early in the financial year earns more than the same amount spread late, since interest is calculated on monthly balances. The rate field is editable for when the quarterly rate changes.",
	"features": [
		"15-year deposit period and 21-year maturity modelled exactly",
		"Rs 1.5 lakh yearly cap applied automatically",
		"Editable government interest rate",
		"Girl's age at opening shown against maturity age",
		"Deposits versus interest breakdown"
	],
	"howToUse": {
		"name": "How to calculate SSY maturity value",
		"steps": [
			{
				"name": "Enter yearly deposit",
				"text": "Type your planned yearly deposit, up to Rs 1.5 lakh."
			},
			{
				"name": "Check the rate",
				"text": "Update the interest rate if the government has revised it."
			},
			{
				"name": "Add her age",
				"text": "Age at account opening shows her age at maturity."
			},
			{
				"name": "Read maturity",
				"text": "Compare total deposits with interest earned."
			}
		]
	},
	"faqs": [
		{
			"question": "Who can open an SSY account?",
			"answer": "A parent or guardian for a girl child below 10 years of age, at a post office or authorised bank."
		},
		{
			"question": "What is the minimum deposit?",
			"answer": "Rs 250 per financial year, with a maximum of Rs 1.5 lakh per year across the account."
		},
		{
			"question": "Is SSY maturity tax-free?",
			"answer": "Under current rules deposits qualify under 80C, interest is exempt, and maturity is tax-free."
		},
		{
			"question": "When can money be withdrawn early?",
			"answer": "Partial withdrawal is allowed for education after the girl turns 18, within scheme limits."
		}
	],
	"seoDescription": "Calculate Sukanya Samriddhi Yojana maturity value, total deposits and interest with the 15-year deposit and 21-year maturity rules. Free, no signup."
},
	"notice-period-calculator": {
	"whatItIs": "Resigning is simple; knowing your exact last working day and what an early exit costs is not. This calculator counts your notice period from the resignation date and prices the buyout for any days you will not serve, which is the number HR will quote when you ask for an early relieving date.\n\nThe two details that change the answer are whether the resignation day counts as day one and whether buyout is charged on basic pay or gross salary. Both vary by offer letter, so the salary field accepts whichever component your policy uses. Enter days you will serve to model a negotiated early exit.",
	"features": [
		"Last working day from resignation date and notice days",
		"Buyout estimate for unserved days",
		"Serve-partial-notice scenarios supported",
		"30, 60 and 90 day notice periods handled",
		"Copyable summary for HR discussions"
	],
	"howToUse": {
		"name": "How to calculate your last working day and buyout",
		"steps": [
			{
				"name": "Pick resignation date",
				"text": "Choose the date you submit your resignation."
			},
			{
				"name": "Enter notice days",
				"text": "Use the period in your offer letter, commonly 30, 60 or 90."
			},
			{
				"name": "Add salary basis",
				"text": "Enter basic or gross monthly pay, per your buyout policy."
			},
			{
				"name": "Model early exit",
				"text": "Set days you will serve to see the buyout amount."
			}
		]
	},
	"faqs": [
		{
			"question": "Does the resignation day count in notice period?",
			"answer": "Most Indian offer letters count it as day one, which is what this calculator does. If yours counts from the next day, add one day."
		},
		{
			"question": "How is notice buyout calculated?",
			"answer": "Usually daily salary multiplied by unserved days, on basic pay or gross depending on company policy."
		},
		{
			"question": "Can earned leave reduce notice period?",
			"answer": "Many companies adjust earned leave against notice, but it is policy-dependent and needs HR approval."
		},
		{
			"question": "What if the company relieves me early?",
			"answer": "Then the company typically pays salary for the remaining notice period instead of charging you."
		}
	],
	"seoDescription": "Calculate your last working day from resignation date and notice period, and estimate the notice buyout amount for unserved days. Free, no signup."
},
	"salary-hike-calculator": {
	"whatItIs": "A hike percentage only becomes real when it turns into monthly money. This calculator converts your current CTC and hike into new CTC and extra pay per month, then compounds the same hike over several years so you can compare a job switch against staying for annual appraisals.\n\nThe compounding view is the honest comparison: five years of 8% appraisals grows pay by about 47%, while one 30% switch followed by normal appraisals usually stays ahead for years. Enter CTC or monthly salary consistently and results follow your unit.",
	"features": [
		"New CTC from any hike percentage",
		"Extra monthly pay shown directly",
		"Multi-year compounding projection",
		"Works for CTC or monthly salary inputs",
		"Copyable result for offer discussions"
	],
	"howToUse": {
		"name": "How to calculate salary after a hike",
		"steps": [
			{
				"name": "Enter current CTC",
				"text": "Type your annual CTC or monthly salary."
			},
			{
				"name": "Enter hike percentage",
				"text": "Use the appraisal or offer hike being discussed."
			},
			{
				"name": "Set projection years",
				"text": "See compounding if the same hike repeats."
			},
			{
				"name": "Compare monthly gain",
				"text": "Judge the offer on extra pay per month."
			}
		]
	},
	"faqs": [
		{
			"question": "Is a 30% hike on CTC the same in hand?",
			"answer": "Not exactly. PF, gratuity and tax grow with CTC, so in-hand rises slightly less. Use the Salary Calculator India tool for take-home."
		},
		{
			"question": "What is a good hike when switching jobs?",
			"answer": "Market practice in India is often 30-50% for a switch, depending on role demand and current pay band."
		},
		{
			"question": "How does compounding change the picture?",
			"answer": "Each hike applies to a larger base, so repeated percentage hikes grow faster than the same rupee amount yearly."
		},
		{
			"question": "Can I enter monthly salary instead of CTC?",
			"answer": "Yes, keep the unit consistent and the monthly gain result scales accordingly."
		}
	],
	"seoDescription": "Calculate new CTC after a salary hike percentage, extra monthly pay, and multi-year compounding at the same increment rate. Free, no signup."
},
	"marks-to-percentage-calculator": {
	"whatItIs": "Board and semester results rarely share one maximum mark: theory papers out of 100, practicals out of 50, internals out of 20. This calculator adds subject-wise scored and maximum marks correctly, then shows total, percentage and the typical division band.\n\nAdd or remove subjects freely; each row keeps its own maximum, so mixed patterns total correctly. The division shown follows the common Indian convention of First at 60%, Second at 45% and Third at 33%, which most boards use even when their grace-mark rules differ.",
	"features": [
		"Unlimited subjects with individual maximum marks",
		"Total, percentage and division in one view",
		"Mixed theory and practical patterns supported",
		"Rows can be added and removed live",
		"Copyable result summary"
	],
	"howToUse": {
		"name": "How to convert marks to percentage",
		"steps": [
			{
				"name": "Enter each subject",
				"text": "Type scored marks and maximum marks per subject."
			},
			{
				"name": "Add rows",
				"text": "Use Add subject for every paper or practical."
			},
			{
				"name": "Check the total",
				"text": "Confirm total scored against total maximum."
			},
			{
				"name": "Read percentage",
				"text": "Percentage and division update instantly."
			}
		]
	},
	"faqs": [
		{
			"question": "How is percentage calculated from marks?",
			"answer": "Total scored divided by total maximum, multiplied by 100."
		},
		{
			"question": "What percentage is First Division?",
			"answer": "Typically 60% and above in Indian boards, with Second at 45% and Third at 33%."
		},
		{
			"question": "Can I mix subjects out of 50 and 100?",
			"answer": "Yes, each row has its own maximum and totals are summed correctly."
		},
		{
			"question": "Is percentage the same as CGPA?",
			"answer": "No. CGPA is a grade-point average; use the CGPA converter tools for that conversion."
		}
	],
	"seoDescription": "Convert subject-wise marks into total, percentage and division for board and semester results. Add any number of subjects free, no signup."
},
	"ifsc-code-validator": {
	"whatItIs": "Every NEFT, RTGS and IMPS transfer needs the branch IFSC, and a single wrong character sends money to the wrong place or fails the transfer. This validator checks the 11-character structure locally and splits the code into its bank and branch parts so you can eyeball it against the cheque book.\n\nThe format is fixed: four letters for the bank, a reserved zero, then six alphanumeric characters for the branch. Format validation catches typos like a letter O in the reserved position, but it cannot confirm a branch exists, so always match the code from the bank statement before paying.",
	"features": [
		"All four IFSC format rules checked separately",
		"Bank code and branch code split out",
		"Catches reserved-zero and length typos",
		"Runs locally, code never uploaded",
		"Works for NEFT, RTGS and IMPS codes"
	],
	"howToUse": {
		"name": "How to validate an IFSC code",
		"steps": [
			{
				"name": "Paste the IFSC",
				"text": "Type or paste the 11-character code."
			},
			{
				"name": "Check each rule",
				"text": "Green ticks confirm length, bank letters, reserved zero and branch code."
			},
			{
				"name": "Match the branch",
				"text": "Compare bank and branch codes with the cheque book."
			},
			{
				"name": "Transfer safely",
				"text": "Use the verified code in your banking app."
			}
		]
	},
	"faqs": [
		{
			"question": "What does IFSC stand for?",
			"answer": "Indian Financial System Code, an 11-character code identifying a bank branch for electronic transfers."
		},
		{
			"question": "Why is the fifth character always zero?",
			"answer": "It is reserved for future use in the IFSC standard, so a valid code always has 0 there."
		},
		{
			"question": "Can this tool tell me the branch address?",
			"answer": "No, it validates format locally. Branch details come from the bank or RBI directory."
		},
		{
			"question": "Is IFSC needed for UPI?",
			"answer": "No, UPI uses the VPA handle. IFSC is for NEFT, RTGS and IMPS bank transfers."
		}
	],
	"seoDescription": "Check whether an IFSC code follows the 11-character bank and branch format before making a NEFT, RTGS or IMPS transfer. Free, runs in your browser."
},
	"upi-id-validator": {
	"whatItIs": "A UPI ID, or VPA, is the handle@bank address behind every UPI payment. This tool validates its format and builds a standard upi://pay link with an optional amount, ready to share on WhatsApp or encode into a QR code for a shop counter.\n\nFormat checks catch the common failures: spaces from copy-paste, a missing bank suffix, or illegal characters in the handle. What no local tool can do is confirm the account exists or show the holder name, so always verify the name your UPI app displays before paying someone new.",
	"features": [
		"Handle and bank suffix validated separately",
		"Builds upi://pay link with optional amount",
		"Catches spaces and illegal characters",
		"Copyable link for sharing or QR generation",
		"Runs locally, ID never uploaded"
	],
	"howToUse": {
		"name": "How to validate a UPI ID and build a pay link",
		"steps": [
			{
				"name": "Enter the UPI ID",
				"text": "Type the full handle@bank address."
			},
			{
				"name": "Add amount optionally",
				"text": "Set a fixed amount for the pay link."
			},
			{
				"name": "Check format ticks",
				"text": "All four checks should pass."
			},
			{
				"name": "Copy the link",
				"text": "Share it or turn it into a QR code."
			}
		]
	},
	"faqs": [
		{
			"question": "What is a VPA in UPI?",
			"answer": "Virtual Payment Address, the handle@bank identifier that maps to your bank account without exposing account numbers."
		},
		{
			"question": "Can this verify the account holder name?",
			"answer": "No. Name lookup happens inside UPI apps through the payment network; always confirm it there before paying."
		},
		{
			"question": "What are common UPI suffixes?",
			"answer": "okhdfcbank, okicici, oksbi, ybl, paytm, ibl and similar PSP or bank handles."
		},
		{
			"question": "Is sharing a pay link safe?",
			"answer": "A pay link only requests payment to your ID; it cannot pull money. Still, share it only where you intend to receive payments."
		}
	],
	"seoDescription": "Validate a UPI ID format, split handle and bank suffix, and build a upi://pay link with amount for sharing or QR codes. Free, no signup."
},
	"indian-number-formatter": {
	"whatItIs": "Indian digit grouping confuses everyone once: 1,23,45,678 is one crore twenty-three lakh, not twelve million. This formatter groups any number the Indian way, shows the lakh and crore shorthand people actually speak, and puts the western grouping beside it for comparison.\n\nUse it when reading salary slips, property prices, government budgets or news figures, and when writing amounts for Indian readers who expect lakh-crore grouping. Decimals are preserved to two places for money values.",
	"features": [
		"Indian lakh-crore grouping instantly",
		"Spoken shorthand like 1.23 crore",
		"Western grouping shown for comparison",
		"Decimals preserved for money amounts",
		"Copyable formatted number"
	],
	"howToUse": {
		"name": "How to format numbers the Indian way",
		"steps": [
			{
				"name": "Enter the number",
				"text": "Type digits without commas."
			},
			{
				"name": "Read Indian format",
				"text": "First comma after three digits, then every two."
			},
			{
				"name": "Check shorthand",
				"text": "Lakh and crore value shown in words."
			},
			{
				"name": "Copy if needed",
				"text": "Paste the grouped number into your document."
			}
		]
	},
	"faqs": [
		{
			"question": "How many zeros in one lakh and one crore?",
			"answer": "One lakh is 100,000 with five zeros; one crore is 10,000,000 with seven zeros."
		},
		{
			"question": "Why does Indian grouping differ?",
			"answer": "It follows the lakh-crore naming system instead of the thousand-million system."
		},
		{
			"question": "How do I write 25 lakh in figures?",
			"answer": "25,00,000 in Indian grouping, or 2,500,000 in western grouping."
		},
		{
			"question": "Does it handle decimals?",
			"answer": "Yes, up to two decimal places are kept for money amounts."
		}
	],
	"seoDescription": "Format any number with Indian digit grouping like 1,23,45,678 and see lakh and crore shorthand plus western format. Free, no signup."
},
	"data-size-converter": {
	"whatItIs": "File sizes use two rival systems: decimal units where 1 GB is 1000 MB, and binary units where 1 GiB is 1024 MiB. That gap is why a 500 GB drive shows about 465 GiB in your operating system. This converter translates between both systems and estimates download time at your broadband speed.\n\nEnter a size in any unit to see bytes, KB, MB, GB and the binary equivalents together. Download time uses megabits per second, the unit internet plans are sold in, which is eight times smaller than megabytes per second.",
	"features": [
		"Decimal and binary units side by side",
		"Download time from Mbps speed",
		"Explains the 500 GB versus 465 GiB gap",
		"Bytes through terabytes covered",
		"Instant conversion, no upload"
	],
	"howToUse": {
		"name": "How to convert data sizes and download time",
		"steps": [
			{
				"name": "Enter the size",
				"text": "Type the file or storage size."
			},
			{
				"name": "Pick the unit",
				"text": "Choose decimal or binary unit."
			},
			{
				"name": "Add internet speed",
				"text": "Enter your plan speed in Mbps."
			},
			{
				"name": "Read conversions",
				"text": "Compare MB, GB, GiB and download time."
			}
		]
	},
	"faqs": [
		{
			"question": "Why does my 500 GB drive show 465 GB?",
			"answer": "Manufacturers use decimal GB while operating systems report binary GiB; 500 GB equals about 465 GiB."
		},
		{
			"question": "How many MB in 1 GB?",
			"answer": "1000 MB in decimal units, or 1024 MiB in binary units."
		},
		{
			"question": "Why is download slower than my plan speed?",
			"answer": "Plans are in megabits per second; files are measured in megabytes. Divide Mbps by 8 for MB per second."
		},
		{
			"question": "What is a KiB?",
			"answer": "A kibibyte, 1024 bytes, the binary counterpart of the 1000-byte kilobyte."
		}
	],
	"seoDescription": "Convert between bytes, KB, MB, GB, TB and binary KiB, MiB, GiB units, and estimate download time at your Mbps speed. Free, no signup."
},
	"paper-size-converter": {
	"whatItIs": "Print work fails on dimensions: a poster designed at screen pixels prints blurry, and a form scan at the wrong size gets rejected. This converter gives exact millimetre, centimetre, inch and pixel dimensions for A-series, Letter, Legal and Tabloid paper at any DPI.\n\nPixels depend entirely on DPI. Use 300 for print and exam form uploads, 150 for large posters viewed from a distance, and 72 to 96 only for screens. Landscape toggle swaps width and height for certificates and slides.",
	"features": [
		"A0 to A7 plus Letter, Legal and Tabloid",
		"Pixels at any DPI from 1 to 1200",
		"Portrait and landscape orientations",
		"mm, cm and inch shown together",
		"300 DPI print size always visible"
	],
	"howToUse": {
		"name": "How to get paper dimensions in pixels",
		"steps": [
			{
				"name": "Choose paper size",
				"text": "Pick A4, A3, Letter or another size."
			},
			{
				"name": "Set DPI",
				"text": "300 for print, 150 for posters, 96 for screen."
			},
			{
				"name": "Pick orientation",
				"text": "Toggle portrait or landscape."
			},
			{
				"name": "Use pixel size",
				"text": "Create your canvas at the exact pixel dimensions."
			}
		]
	},
	"faqs": [
		{
			"question": "What is A4 size in pixels at 300 DPI?",
			"answer": "2480 by 3508 pixels, from 210 by 297 millimetres."
		},
		{
			"question": "What DPI should I use for printing?",
			"answer": "300 DPI for sharp print, 150 DPI for large posters, 72-96 DPI only for screens."
		},
		{
			"question": "What is the difference between A4 and Letter?",
			"answer": "A4 is 210 by 297 mm; US Letter is 216 by 279 mm, slightly wider and shorter."
		},
		{
			"question": "Why do A sizes halve neatly?",
			"answer": "Each A size is half the previous one, keeping the 1 to 1.414 aspect ratio."
		}
	],
	"seoDescription": "Get exact A4, A3, A5, Letter and Legal paper dimensions in millimetres, inches and pixels at 300 DPI or any DPI. Free, no signup."
},
	"env-file-converter": {
	"whatItIs": "Moving configuration between environments means rewriting the same variables for Docker flags, Compose files, Kubernetes manifests and shell scripts. This converter parses a .env file once and emits all four formats plus JSON, entirely in your browser so secrets never leave the machine.\n\nQuoted values, export prefixes, comments and inline comments are handled the way dotenv parsers handle them. Lines that are not KEY=value are reported instead of silently dropped. Review output before committing anywhere; real secrets belong in a secret manager, not a git repository.",
	"features": [
		"JSON, Docker, Compose, Kubernetes and shell output",
		"Quotes, export prefix and comments parsed",
		"Invalid lines reported with line numbers",
		"Secrets processed locally, never uploaded",
		"Copyable output per format"
	],
	"howToUse": {
		"name": "How to convert a .env file",
		"steps": [
			{
				"name": "Paste .env contents",
				"text": "Copy the file contents into the box."
			},
			{
				"name": "Check parsed count",
				"text": "Confirm variables and any line errors."
			},
			{
				"name": "Pick output format",
				"text": "Switch between JSON, Docker, Compose, Kubernetes and shell."
			},
			{
				"name": "Copy the result",
				"text": "Paste into your deployment config."
			}
		]
	},
	"faqs": [
		{
			"question": "Is it safe to paste secrets here?",
			"answer": "Parsing runs entirely in your browser with no network call. Still, avoid pasting production secrets into any web page on a shared computer."
		},
		{
			"question": "Does it handle quoted values?",
			"answer": "Yes, single and double quotes are stripped and inline comments after unquoted values are removed."
		},
		{
			"question": "What format does Kubernetes need?",
			"answer": "A list of name and value pairs under env in the container spec, which the Kubernetes tab generates."
		},
		{
			"question": "Why did a line fail to parse?",
			"answer": "Keys must start with a letter or underscore and use KEY=value form; the tool reports the line number."
		}
	],
	"seoDescription": "Convert .env files to JSON, Docker -e flags, Docker Compose, Kubernetes env and shell exports entirely in your browser. Secrets never upload."
},
	"snowflake-id-decoder": {
	"whatItIs": "Discord and Twitter IDs are snowflakes: 64-bit numbers that pack a millisecond timestamp, worker, process and sequence into one value. That means any message, account or post ID secretly carries its exact creation time, which this decoder extracts locally.\n\nThe catch is the epoch. Discord counts from 1 January 2015 and Twitter from November 2010, so picking the wrong epoch shifts the date by years. Choose the platform, paste the ID, and read the timestamp in your timezone and UTC.",
	"features": [
		"Discord and Twitter epochs supported",
		"Timestamp in local time and ISO UTC",
		"Worker, process and sequence split out",
		"BigInt-accurate for 64-bit IDs",
		"Runs locally, ID never uploaded"
	],
	"howToUse": {
		"name": "How to decode a snowflake ID",
		"steps": [
			{
				"name": "Copy the ID",
				"text": "In Discord, enable Developer Mode and copy the message or user ID."
			},
			{
				"name": "Paste it here",
				"text": "Digits only; formatting is stripped automatically."
			},
			{
				"name": "Pick the epoch",
				"text": "Discord for Discord IDs, Twitter for tweet IDs."
			},
			{
				"name": "Read the timestamp",
				"text": "Creation time appears in local and UTC formats."
			}
		]
	},
	"faqs": [
		{
			"question": "How do I get a Discord message ID?",
			"answer": "Enable Developer Mode in settings, then right-click any message and choose Copy Message ID."
		},
		{
			"question": "Why does epoch choice matter?",
			"answer": "The timestamp counts milliseconds from a platform-specific start date, so the wrong epoch shifts the result by years."
		},
		{
			"question": "Can I date an account from its ID?",
			"answer": "Yes, user IDs are snowflakes too, so the decoded time is approximately when the account was created."
		},
		{
			"question": "What are worker and process bits?",
			"answer": "They identify which server generated the ID, useful for debugging distributed systems."
		}
	],
	"seoDescription": "Extract creation date and time, worker, process and sequence from Discord and Twitter snowflake IDs instantly. Free, runs in your browser."
},
	"typing-speed-test": {
	"whatItIs": "Typing tests for SSC, court and data-entry exams measure two numbers: words per minute and accuracy. This test times you on a full paragraph, colours every character as you type, and reports both figures the moment you finish.\n\nThe timer starts on your first keystroke, so there is no countdown pressure. Forty words per minute is a comfortable everyday speed, sixty is fast, and eighty plus is professional. For exam preparation, build accuracy above 95% before chasing speed, since errors usually cost more than slowness.",
	"features": [
		"Live per-character accuracy colouring",
		"WPM, accuracy and time reported together",
		"Three practice paragraphs",
		"Timer starts on first keystroke",
		"No signup, runs in your browser"
	],
	"howToUse": {
		"name": "How to take the typing speed test",
		"steps": [
			{
				"name": "Read the paragraph",
				"text": "Skim the text before starting."
			},
			{
				"name": "Start typing",
				"text": "Timer begins on your first keystroke."
			},
			{
				"name": "Watch colours",
				"text": "Green is correct, red needs fixing."
			},
			{
				"name": "See your score",
				"text": "WPM and accuracy appear at the end."
			}
		]
	},
	"faqs": [
		{
			"question": "What is a good typing speed?",
			"answer": "40 WPM is solid for everyday work, 60 WPM is fast, and 80 plus is professional level."
		},
		{
			"question": "How is WPM calculated?",
			"answer": "Words in the paragraph divided by minutes taken, measured from first keystroke to completion."
		},
		{
			"question": "Does accuracy matter more than speed?",
			"answer": "For exams and data entry, yes. Most tests penalise errors heavily, so aim for 95% accuracy first."
		},
		{
			"question": "Can I practise again?",
			"answer": "Retry the same paragraph to build muscle memory or move to the next one for variety."
		}
	],
	"seoDescription": "Test your typing speed in words per minute with live character accuracy on practice paragraphs. Free online WPM test, no signup needed."
},
	"quotation-generator": {
	"whatItIs": "Freelancers and small businesses lose deals in the gap between a WhatsApp chat and a formal quote. This generator builds an itemised quotation with quantity, rate and GST breakup in seconds, formatted as clean text ready to paste into WhatsApp, email or a proposal.\n\nSet GST to zero for a plain estimate, or use 5, 12, 18 or 28 percent as your service requires. A quotation is not a tax invoice; once the client accepts, bill through the GST invoice generator with your GSTIN and a proper invoice number.",
	"features": [
		"Unlimited line items with quantity and rate",
		"GST breakup and grand total",
		"Copy-ready text for WhatsApp and email",
		"Business and client names included",
		"Validity line built into the quote"
	],
	"howToUse": {
		"name": "How to create a quotation",
		"steps": [
			{
				"name": "Add business and client",
				"text": "Type both names at the top."
			},
			{
				"name": "List items",
				"text": "Enter service, quantity and rate per line."
			},
			{
				"name": "Set GST rate",
				"text": "Choose the slab that applies, or zero."
			},
			{
				"name": "Copy the quote",
				"text": "Paste the formatted quotation anywhere."
			}
		]
	},
	"faqs": [
		{
			"question": "Is a quotation the same as an invoice?",
			"answer": "No. A quotation is a price offer before work; an invoice is the tax document issued for payment."
		},
		{
			"question": "What GST rate should I charge?",
			"answer": "It depends on your service classification, commonly 18% for professional services. Confirm with your accountant."
		},
		{
			"question": "How long should a quote stay valid?",
			"answer": "Fifteen to thirty days is standard; the generated text states 15 days."
		},
		{
			"question": "Can I add more items?",
			"answer": "Yes, add unlimited line items and totals recalculate instantly."
		}
	],
	"seoDescription": "Create an itemised quotation with quantity, rate, GST breakup and total, ready to copy into WhatsApp or email. Free, no signup."
},
};
