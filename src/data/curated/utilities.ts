import type { ManualToolContent } from "../tool-manual-content";

// Hand-written page content for everyday utilities and student/health
// calculators, each entry checked against the tool component.
export const UTILITIES_CONTENT: Record<string, ManualToolContent> = {
	"cgpa-to-percentage-calculator": {
		whatItIs: `Job portals, scholarship forms and postgraduate admissions in India often ask for "percentage of marks" even when your marksheet only prints a CGPA on a 10-point scale. This page converts one into the other by multiplying your CGPA by a factor you choose. The page opens on the CGPA to % tab of a four-tab academic calculator; the other tabs (SGPA, CGPA and Required Marks) are one click away when you need them.

## The three factors on offer

The Conversion Factor Formula dropdown has three choices, and the result is always CGPA × factor, rounded to one decimal place:

- CBSE / Standard (9.5x): the multiplier CBSE published for its 10-point grading years. Many colleges that adopted a 10-point system copy it, which is why it is the default.
- Direct Ratio (10.0x): treats a CGPA of 8.2 as 82%. Some autonomous institutes and foreign evaluators use this straight scaling.
- Custom University (9.0x): a lower multiplier used by a few universities. Pick it only if your institution's ordinance actually says 9.0.

## Worked examples

- CGPA 8.8 with the 9.5 factor: 8.8 × 9.5 = 83.6%.
- CGPA 7.2 gives 68.4% at 9.5x, 72.0% at 10x and 64.8% at 9x. The same grade can land on either side of a 70% cut-off depending on the formula, so the choice matters.
- Working backwards: if a recruiter's filter is 60% and your university uses 9.5x, you need a CGPA of at least 60 ÷ 9.5 ≈ 6.32.

## When a multiplier is the wrong answer

Not every university converts by straight multiplication. VTU, for example, uses Percentage = (CGPA − 0.75) × 10 for its older schemes, which turns an 8.8 into 80.5% rather than 83.6%, and CGPA × 10 for the 2022 scheme. Other universities subtract or add a constant, or print an official equivalence table on the transcript. The calculator does not include those university-specific formulas, so if your grade card or ordinance names one, use that and do the arithmetic by hand. When a form asks you to "mention the conversion formula used", quote the one your university certifies, not the one that gives the higher number.

## What the other tabs do

If you do not yet have a cumulative figure, the CGPA tab averages the SGPA of each semester you type (a simple mean of every non-empty box), and the SGPA tab computes a credit-weighted average from course credits and grade points (O/A+ = 10 down to P = 4, F = 0). The Required Marks tab tells you how many marks the final exam needs for a target percentage given your internal score. These are the same tools as the separate CGPA Calculator and Required Marks Calculator pages.

## Privacy

The conversion is plain arithmetic in the page script. Nothing you type is saved, and there is no account or sign-in.`,
		features: [
			"Opens directly on the CGPA to % tab with an 8.8 example already filled in",
			"Three multipliers in one dropdown: 9.5x (CBSE), 10x direct ratio and 9.0x",
			"Shows the formula used under the result, so you can quote it on a form",
			"Result rounded to one decimal place, the way most application forms ask for it",
			"SGPA, CGPA and Required Marks tabs share the same screen for related sums",
			"No sign-in and no stored marks: closing the tab clears everything",
		],
		howToUse: {
			name: "How to convert a CGPA to a percentage",
			steps: [
				{ name: "Check your university's rule", text: "Look at the back of your grade card or the academic ordinance for the official CGPA-to-percentage formula before converting." },
				{ name: "Enter your CGPA", text: "Type your cumulative CGPA in the Your Cumulative CGPA box, for example 7.85." },
				{ name: "Pick the factor", text: "Choose CBSE / Standard (9.5x), Direct Ratio (10.0x) or Custom University (9.0x) in the Conversion Factor Formula dropdown." },
				{ name: "Read and record", text: "Copy the Equivalent Percentage Marks figure and note the formula line shown beneath it in case the form asks how you converted." },
			],
		},
		faqs: [
			{ question: "Why is CGPA multiplied by 9.5?", answer: "CBSE derived 9.5 by comparing the average marks of students in each grade band with their grade points across several years of results. Many colleges adopted the same factor when they moved to a 10-point scale, but it is a convention, not a universal law." },
			{ question: "My university uses a different formula. Can I still use this?", answer: "Only if the formula is a straight multiplication by 9.5, 10 or 9. Formulas that subtract or add a constant, such as VTU's (CGPA − 0.75) × 10 for its older schemes, are not built in; apply them by hand using the figure on your transcript." },
			{ question: "What CGPA do I need for 60 percent?", answer: "With the 9.5 factor you need 60 ÷ 9.5 ≈ 6.32. With the 10x ratio you need 6.0, and with 9x you need about 6.67." },
			{ question: "Is 8 CGPA equal to 80 percent?", answer: "Only under the direct 10x ratio. Under the CBSE 9.5 convention, an 8.0 CGPA equals 76%, and under 9x it equals 72%." },
			{ question: "Does the calculator round my percentage up?", answer: "It rounds to one decimal place in the usual way (8.85 × 9.5 = 84.075, shown as 84.1). If a form wants two decimals or no rounding, work from the raw product." },
		],
		seoDescription: "Convert CGPA to percentage with the CBSE 9.5 multiplier, a direct 10x ratio or 9x, see the formula used, and check worked examples before filling a form.",
	},

	"bmi-calculator": {
		whatItIs: `Body Mass Index divides your weight in kilograms by the square of your height in metres. This calculator takes weight in kg and height in cm, converts the height to metres, and shows the BMI to one decimal place together with the adult category it falls into. Both fields update the result as you type; there is no submit button.

## The formula with a real example

BMI = weight (kg) ÷ height (m)². For 70 kg at 175 cm: 1.75 × 1.75 = 3.0625, and 70 ÷ 3.0625 = 22.86, shown as 22.9. For 85 kg at 170 cm: 1.70² = 2.89, and 85 ÷ 2.89 = 29.4.

If you only know imperial figures, convert first: 1 lb = 0.4536 kg and 1 inch = 2.54 cm. Someone who is 5 ft 9 in (69 inches, about 175.3 cm) and 160 lb (about 72.6 kg) has a BMI of roughly 23.6.

## Category cut-offs used

The labels follow the World Health Organization's adult bands:

- Below 18.5: Underweight
- 18.5 up to 24.9: Normal weight
- 25.0 up to 29.9: Overweight
- 30.0 and above: Obese

For a fixed height you can turn the bands into a weight range. At 175 cm, BMI 18.5 corresponds to about 56.7 kg and BMI 25 to about 76.6 kg, so the "normal" band spans roughly 57 to 76 kg at that height.

## What BMI does not tell you

BMI is a screening number, not a diagnosis. It cannot distinguish muscle from fat, so a muscular athlete can read as overweight, and an older adult who has lost muscle can read as normal while carrying excess fat. It also says nothing about where fat sits; waist circumference is a better marker of abdominal fat. The categories are for adults, not for children or teenagers, whose BMI is judged against age- and sex-specific growth percentiles. It is not meant for pregnancy either.

Population differences matter as well. A WHO expert consultation noted that many Asian populations face higher cardiometabolic risk at lower BMI values, and Indian clinical guidance commonly treats 23 and above as overweight and 25 and above as obese. This calculator applies the standard international cut-offs only, so if you are of South Asian origin, read a result of 23 to 25 with that in mind and discuss it with a doctor.

## Related calculators

For energy needs rather than body size, the BMR calculator estimates calories burned at rest and the TDEE calculator adds activity. The ideal body weight calculator gives formula-based weight targets for a given height.

## Privacy

Height and weight are used only for the on-screen division. They are not stored, sent or remembered between visits.`,
		features: [
			"Metric inputs: weight in kilograms and height in centimetres",
			"BMI shown to one decimal place and recalculated on every keystroke",
			"Adult WHO category label: underweight, normal weight, overweight or obese",
			"Starts with a 70 kg, 175 cm example so the output format is visible at once",
			"Plain-language reminder that BMI ignores muscle mass and body composition",
			"Works offline once loaded, with no health data saved",
		],
		howToUse: {
			name: "How to calculate your BMI",
			steps: [
				{ name: "Measure accurately", text: "Weigh yourself in the morning in light clothing and measure height without shoes against a wall." },
				{ name: "Convert if needed", text: "Turn pounds into kilograms (multiply by 0.4536) and feet and inches into centimetres (total inches × 2.54)." },
				{ name: "Enter both values", text: "Type your weight in the Weight (kg) box and your height in the Height (cm) box." },
				{ name: "Read the result", text: "The BMI and Category fields fill in instantly. Treat the category as a prompt for a conversation with a clinician, not a verdict." },
			],
		},
		faqs: [
			{ question: "What is a healthy BMI for adults?", answer: "Under the WHO adult bands used here, 18.5 to 24.9 is classed as normal weight. Several Asian health bodies, including Indian guidance, use a lower upper limit of about 23." },
			{ question: "Why does my BMI say overweight when I am muscular?", answer: "BMI only uses height and weight, so dense muscle counts the same as fat. Strength athletes often score 25 to 29 without excess body fat. Waist measurement or a body composition test gives a better picture." },
			{ question: "Can I use this calculator for my child?", answer: "No. Children and teenagers are assessed against BMI-for-age percentile charts, not the fixed adult cut-offs this tool applies." },
			{ question: "Can I enter my weight in pounds?", answer: "The inputs are metric only. Multiply pounds by 0.4536 to get kilograms, and multiply total inches by 2.54 to get centimetres." },
			{ question: "Is my weight saved anywhere?", answer: "No. The two numbers stay in the page while it is open and are discarded when you close or reload it." },
		],
		seoDescription: "Work out your BMI from weight in kg and height in cm, see the WHO adult category, and learn why BMI is a screening number rather than a diagnosis.",
	},

	"date-difference-calculator": {
		whatItIs: `Pick a start date and an end date and this calculator reports the gap between them two ways: as a calendar duration in years, months and days, and as running totals of days, weeks, hours and minutes. Results update as soon as either date changes, and both fields begin on today's date.

## How the count works

The total is the number of midnights between the two dates. The start date is the first day of the span and the end date is not counted, which is the same convention as subtracting one date from another in a spreadsheet. From 1 March to 31 March 2026 is therefore 30 days. If you need to count both the first and last day, as many leave policies and hotel stay rules do, add one to the total yourself.

The years-months-days breakdown counts whole calendar months first and then the leftover days. Weeks are the total days divided by seven, with the remainder shown separately. Hours and minutes are simply days × 24 and days × 1,440; they do not adjust for daylight-saving clock changes.

## A worked example

From 15 January 2026 to 15 November 2026 the calculator shows:

- 0 years, 10 months, 0 days
- 304 total days
- 43 weeks and 3 days
- 7,296 hours and 437,760 minutes

Leap years are handled by the calendar itself: 1 January 2024 to 1 January 2025 is 366 days, reported as exactly 1 year.

If you enter the end date before the start date, the calculator swaps them, shows the positive duration, and displays a notice saying the values were swapped.

## Typical uses

- Notice periods: check whether the days between a resignation date and a last working day match a 30, 60 or 90-day clause.
- Rent and deposits: count the days a tenant occupied a flat when prorating the final month.
- Deadlines and project spans: see how many weeks remain before a submission or launch.
- Visa and travel rules: count days spent in a country between entry and exit dates, adding one if both days count under the rule you are checking.

## When to use a different tool

This calculator counts calendar days, including weekends and holidays. To count only business days, use the working days calculator. To get an exact age from a date of birth, including the weekday you were born and the next birthday, use the age calculator.

The Copy Summary button copies the duration, total days and total hours as plain text for an email or a note.

## Privacy

Dates are compared with the browser's own date functions. Nothing is uploaded or remembered after you leave the page.`,
		features: [
			"Calendar breakdown in years, months and days",
			"Totals in days, weeks plus remaining days, hours and minutes",
			"End date excluded, matching spreadsheet date subtraction",
			"Reversed dates are swapped automatically with a visible notice",
			"Copy Summary puts the duration and totals on your clipboard",
			"Both pickers default to today, so you only change one date for 'days until' questions",
		],
		howToUse: {
			name: "How to find the number of days between two dates",
			steps: [
				{ name: "Set the start date", text: "Choose the first day of the period in the Start Date picker." },
				{ name: "Set the end date", text: "Choose the closing date in the End Date picker. It is not itself counted." },
				{ name: "Read both views", text: "Use the years, months and days boxes for a human-readable span and Total Days for contracts or invoices." },
				{ name: "Adjust for inclusive rules", text: "If your rule counts both the first and last day, add one to Total Days." },
				{ name: "Copy the result", text: "Press Copy Summary to paste the figures into an email, ticket or spreadsheet note." },
			],
		},
		faqs: [
			{ question: "Does the calculator include the end date?", answer: "No. It counts the days from the start date up to, but not including, the end date. Add one day if your policy counts both ends." },
			{ question: "How many days are there from 15 January to 15 November 2026?", answer: "304 days, which is 43 weeks and 3 days, or exactly 10 calendar months." },
			{ question: "Does it count weekends and public holidays?", answer: "Yes, every calendar day is counted. For business days only, use the working days calculator instead." },
			{ question: "What happens if I put the dates in the wrong order?", answer: "The tool swaps them, shows the positive difference and tells you it did so." },
			{ question: "Are leap years handled?", answer: "Yes. The day count comes from real calendar dates, so 29 February is included whenever the range crosses it." },
		],
		seoDescription: "Count the days between two dates and see the span in years, months and days plus weeks, hours and minutes. End date excluded, reversed dates swapped.",
	},

	"qr-code-generator": {
		whatItIs: `This generator turns a link or a short piece of text into a static QR code, previews it as you type, and saves it as a PNG or an SVG. It uses the open-source qrcode JavaScript library, which picks the smallest QR version that fits your content at the library's default medium error-correction level (M, able to recover roughly 15% of damaged modules).

## What goes into the code

The single content field accepts a URL or plain text. The page starts with the SopKit home address as an example; replace it with your own. Whatever you type is encoded exactly as written, so double-check the link, including https:// and any trailing path, before you print anything.

For special payloads there are dedicated pages that build the correct format for you: the WiFi QR page writes the network name, password and security type in the format phone cameras recognise, and the UPI QR page builds a payment link for Indian UPI apps. The business QR code generator adds layout options for flyers and shop counters.

## Style and size settings

- Foreground and background colour: pick from the colour wheel or type a hex value. Keep the dark modules darker than the background; light-on-dark codes fail on some older scanners.
- Size: the canvas width in pixels, 256 by default, settable from 128 to 1024.
- Quiet zone (margin): the blank border around the code, measured in modules. The default is 4, which is what the QR specification recommends; going below 2 makes scanning less reliable, especially on busy backgrounds.

## PNG or SVG?

PNG saves the exact pixel canvas you see, which is fine for websites, slides and messaging. SVG is a vector file that stays sharp at any size, so it is the better choice for print. As a rule of thumb for PNG printing, a 1024-pixel code printed at 300 DPI comes out about 8.7 cm wide. For a poster, use the SVG.

## Static codes: what that means

The content is written directly into the pattern. There is no redirect service in between, so the code never expires, nobody counts your scans, and nothing breaks if a third-party service shuts down. The trade-off is that you cannot change the destination after printing. If you may need to update the link later, point the code at a page you control and change that page instead.

## Keep content short

Each extra character makes the grid denser. A 25-character URL produces a small, easy-to-scan code; a 300-character tracking URL produces a dense one that struggles at small print sizes. Shorten long links first, and test-scan the final file with two different phones before printing a batch. The QR code reader page can decode an image of your code to confirm the content.

## Privacy and network use

The QR pattern is drawn in your browser. The qrcode library ships with SopKit, so the page contacts no third-party server to make a code, and the text you encode is not sent anywhere.`,
		features: [
			"Live preview that redraws as you type, change colours or resize",
			"PNG download of the on-screen canvas and SVG download for print",
			"Custom foreground and background colours by picker or hex code",
			"Size from 128 to 1024 pixels and an adjustable quiet-zone margin",
			"Static codes with no redirect, no expiry date and no scan tracking",
			"Medium (M) error correction chosen by the open-source qrcode library",
		],
		howToUse: {
			name: "How to make a QR code for a link",
			steps: [
				{ name: "Paste your content", text: "In the Content tab, replace the example address with your URL or short text." },
				{ name: "Choose colours", text: "In the Style tab, set the foreground and background colours, keeping strong contrast between them." },
				{ name: "Set size and margin", text: "In the Config tab, pick a pixel size and keep the quiet zone at 4 modules unless you have a reason to change it." },
				{ name: "Download", text: "Press PNG for screens or SVG for print. Files are saved as qrcode-<timestamp>.png or .svg." },
				{ name: "Test before printing", text: "Scan the saved file with at least two phones, from the distance people will actually use." },
			],
		},
		faqs: [
			{ question: "Do these QR codes expire?", answer: "No. They are static: the link or text is stored in the pattern itself, so the code works for as long as the destination exists." },
			{ question: "Can I change the link after printing the code?", answer: "Not for a static code. Point the code at a page you control if you expect the destination to change, then update that page instead." },
			{ question: "Should I download PNG or SVG?", answer: "PNG for websites, documents and chat. SVG for anything printed, because it scales to any size without blurring." },
			{ question: "Why won't my coloured QR code scan?", answer: "Scanners need strong contrast with dark modules on a light background. Pale foregrounds, inverted colours or a quiet zone below about 2 modules are the usual causes." },
			{ question: "Can I make a WiFi or UPI payment QR here?", answer: "This page encodes the text exactly as typed. Use the dedicated WiFi QR and UPI QR pages, which build the special formats those apps expect." },
		],
		seoDescription: "Make a static QR code for a link or text, set colours, size and quiet zone, and download PNG or SVG. No expiry, no scan tracking, no sign-up.",
	},

	"word-counter": {
		whatItIs: `Paste or type into the box and three numbers update on every keystroke: words, characters and lines. The counter is deliberately simple, and knowing its rules helps you match the number a teacher, editor or form will see.

## How words are counted

The text is trimmed and split wherever there is whitespace: spaces, tabs or line breaks. Every run of non-space characters is one word. In practice that means:

- "state-of-the-art" is one word, because hyphens do not split.
- "don't" and "e.g." are one word each.
- Numbers such as 2026 or 18.5 count as words.
- A dash typed with spaces on both sides, as in "fast — and cheap", counts as a word of its own. Close the gaps if you want it ignored.
- Chinese, Japanese and Thai text written without spaces counts as one word per unbroken run, so the word figure is not meaningful for those scripts; use the character count instead.

## How characters and lines are counted

Characters are counted including spaces and line breaks. The count follows how browsers store text, so most emoji count as two characters and some combined emoji count as more. Lines are counted by splitting on line breaks, which means blank lines count, and a final line break after your last sentence adds one more line.

A quick check: "The quick brown fox" on one line and "jumps over the lazy dog." on the next gives 9 words, 44 characters (19 + 1 line break + 24) and 2 lines.

## Matching common limits

- Essays and assignments: most word limits are judged by a word processor that counts much like this tool, but hyphen and dash handling can differ by a word or two. Leave a small margin.
- Social posts: X (Twitter) allows 280 characters for standard accounts but weighs links and some scripts differently, so treat this character count as a close estimate.
- Search snippets: page titles around 50 to 60 characters and meta descriptions around 150 to 160 characters usually display in full.
- Reading time: divide the word count by roughly 200 to 250 words per minute for silent reading, or about 130 to 150 for a talk. A 1,000-word article is a four to five minute read and roughly a seven minute speech.

## When you need more detail

For a frequency table of which words you repeat most, use the word frequency counter. For character counts with and without spaces, or in bytes, use the string length calculator. To change capitalisation in bulk, use the case converter.

## Privacy

Counting happens in the page as you type. The text is not saved and disappears when you close or reload the tab, so copy anything you want to keep.`,
		features: [
			"Live word, character and line totals as you type or paste",
			"Words split on any whitespace, so hyphenated terms count once",
			"Character total includes spaces and line breaks",
			"Line count includes blank lines, useful for poems, lyrics and code",
			"Large text area that accepts long essays and reports",
			"Text is never stored; closing the tab clears it",
		],
		howToUse: {
			name: "How to count the words in a document",
			steps: [
				{ name: "Copy your text", text: "Select the body text in your document and copy it. Leave out titles or references if your limit excludes them." },
				{ name: "Paste into the box", text: "Paste into the text area. The totals below it update immediately." },
				{ name: "Check the figures", text: "Read Words for essay limits, Characters for posts and form fields, and Lines for verse or code." },
				{ name: "Edit to fit", text: "Trim or expand the text in the box and watch the counts change until you are within the limit." },
			],
		},
		faqs: [
			{ question: "Does a hyphenated word count as one word or two?", answer: "One. Words are separated only by spaces, tabs and line breaks, so 'well-known' is a single word, which matches most word processors." },
			{ question: "Does the character count include spaces?", answer: "Yes. Every character is counted, including spaces and line breaks. For a count without spaces, use the string length calculator." },
			{ question: "Why is my emoji counted as two characters?", answer: "Browsers store most emoji as two code units, and the counter reports that stored length. Platforms that count each emoji as one may show a slightly lower number." },
			{ question: "How long does it take to read 1,500 words?", answer: "About six to seven and a half minutes at a typical silent reading speed of 200 to 250 words per minute, and around ten to eleven minutes read aloud." },
			{ question: "Is my text uploaded?", answer: "No. Counting happens in your browser and nothing is saved after you close the page." },
		],
		seoDescription: "Count words, characters and lines as you type. See how hyphens, dashes and emoji are counted so your total matches essay and post limits.",
	},

	"password-generator": {
		whatItIs: `This generator builds random passwords from the character sets you tick: uppercase A to Z, lowercase a to z, digits 0 to 9, and 26 symbols (! @ # $ % ^ & * ( ) _ + - = [ ] { } | ; : , . < > ?). The length slider runs from 4 to 128 characters and starts at 16. Each character is drawn using the browser's crypto.getRandomValues, the cryptographically secure random source built into the Web Crypto API, not the predictable Math.random.

## How strong is the result?

Strength comes from length and the size of the character pool. With all four sets ticked the pool is 88 characters, so each character adds log2(88) ≈ 6.46 bits of entropy:

- 12 characters, all sets: about 77 bits.
- 16 characters, all sets: about 103 bits, far beyond what any offline guessing attack can search.
- 16 characters, lowercase only: about 75 bits, roughly as strong as 12 mixed characters.
- 4 digits only: 10,000 combinations (about 13 bits), fine for a phone PIN with lockouts and nothing else.

Adding length beats adding symbol types. A 20-character lowercase password (about 94 bits) is stronger than a 12-character one using every set.

## About the strength bar

The bar under the password is a checklist score, not an entropy measurement. It awards points for reaching 12 and 16 characters and for containing uppercase, lowercase, digits and symbols, then labels the result Weak, Moderate or Strong. That means a very long lowercase-only password can show as Moderate even though it is extremely hard to guess. Use the entropy figures above for a real comparison, or paste the result into the password strength checker for a second opinion.

## Character classes are not forced

Every character is picked independently from the combined pool, so a given password may happen to contain no digit or no symbol even with those boxes ticked. With all sets on and a length of 16, about one password in seven has no digit. If a site insists on at least one of each type, check the result and press Generate Password again if something is missing. Some sites also reject certain symbols; untick Symbols for those and add two or three characters of length to make up the difference.

## Using generated passwords safely

- Use a different password for every account, so one breach does not unlock the others.
- Store them in a password manager rather than a note or spreadsheet; you only need to remember the manager's passphrase.
- Turn on two-factor authentication for email and banking, where a password alone is not enough protection.
- Never send a password over chat or email in plain text.

## Privacy

The password is created inside your browser tab and is not sent to SopKit or stored anywhere; it is gone when you leave the page. The copy button places it on your system clipboard, so clear the clipboard or copy something else afterwards on a shared computer.`,
		features: [
			"Randomness from crypto.getRandomValues, the browser's secure generator",
			"Length slider from 4 to 128 characters, defaulting to 16",
			"Toggle uppercase, lowercase, digits and a 26-symbol set independently",
			"One-click copy button next to the generated password",
			"Weak, Moderate or Strong checklist bar after each generation",
			"Nothing is stored or transmitted; a reload discards the password",
		],
		howToUse: {
			name: "How to generate a strong random password",
			steps: [
				{ name: "Set the length", text: "Drag the Length slider. Use at least 16 for important accounts; longer is better if the site allows it." },
				{ name: "Choose character types", text: "Tick Uppercase, Lowercase, Digits and Symbols. Untick Symbols only if the site rejects them." },
				{ name: "Generate", text: "Press Generate Password. Press it again for a new one if a required character type is missing." },
				{ name: "Copy and save", text: "Use the copy button, paste the password into the site and save it in your password manager straight away." },
			],
		},
		faqs: [
			{ question: "Is this password generator truly random?", answer: "It uses crypto.getRandomValues, the cryptographically secure random number source browsers provide for security work. Characters are picked independently from the pool you select." },
			{ question: "How long should my password be?", answer: "Sixteen characters with all sets ticked gives about 103 bits of entropy, which is plenty for any online account. Go longer for a password manager's master password, or use a multi-word passphrase you can remember." },
			{ question: "Why does my password have no number even though Digits is ticked?", answer: "Each character is drawn at random from the whole pool, so a digit is likely but not guaranteed. Generate again if the site requires one." },
			{ question: "Why does a long lowercase password show as Moderate?", answer: "The bar is a simple checklist that rewards mixing character types. A 24-character lowercase password is still about 113 bits strong; judge strength by length and pool size." },
			{ question: "Does SopKit see or keep my password?", answer: "No. It is generated in your browser and never leaves your device unless you paste it somewhere." },
		],
		seoDescription: "Generate random passwords from 4 to 128 characters using the browser's secure crypto source, choose character sets, and see real entropy numbers.",
	},
};
