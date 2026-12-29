import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `An IFSC has 11 characters: four letters for the bank, then a zero, then six letters or digits for the branch. This page checks a code against that pattern and names the bank for the larger ones. It does not look up the branch, so a correct format is not proof that the code is in use.

## Reading a code

Take SBIN0000001. SBIN stands for State Bank of India, the 0 in fifth place is the same in every code, and 000001 is the branch. Banks choose the last six characters themselves. Many use digits only, others mix in letters.

The code decides which bank and branch a NEFT, RTGS or IMPS transfer goes to. RBI describes it in its questions and answers on NEFT and publishes the list of all codes on its website. Your own bank prints it on cheque leaves and in the passbook.

## Mistakes it finds

- The letter O in place of the zero. HDFCO001234 looks right at a glance. The page points at the fifth character and offers HDFC0001234.
- A character too many or too few. Nothing is cut off, so a pasted code with 12 characters fails as it should.
- Spaces and dashes from a scanned document. They are removed before the check, and small letters are read as capitals.

## Mistakes it cannot find

Two swapped digits in the branch part give another code that looks just as good. It may belong to a different branch or to none. For that you need the RBI list or the bank's branch finder.

The account number matters even more. RBI states that money sent by NEFT is credited solely on the basis of the account number. The name you type is not what decides, so read the number twice and send a small amount first when the payee is new.

## Banks that no longer exist

Several public sector banks were merged between 2017 and 2020. A code that starts with ANDB, CORP, SYNB, ORBC, ALLA, VIJB or BKDN belongs to a bank that is now part of another. The page tells you which one took it over. Get the present code from the payee or from that bank, because old cheque books and saved payees still carry the former one.

If the bank is shown as not on the list, that says nothing against the code. More than a thousand co-operative and regional banks have their own four letters, and only the larger banks are named here.`,
	features: [
		"Checks length, bank letters, the fixed zero and the branch part one by one",
		"Names the bank for 43 common prefixes",
		"Warns when the prefix belongs to a bank that has been merged, and says into which",
		"Spots a letter O typed for the zero and offers the corrected code",
		"Cleans spaces, dashes and small letters, and never shortens what you paste",
	],
	howToUse: {
		name: "How to check the format of an IFSC",
		steps: [
			{ name: "Copy the code", text: "Take it from a cheque leaf, a passbook or the message of the payee." },
			{ name: "Paste it", text: "Put it into the IFSC field. Each of the four checks shows a tick or a cross." },
			{ name: "Compare the bank", text: "The Bank line should name the bank you expect." },
			{ name: "Confirm the branch", text: "Look the code up on the website of RBI or of the bank before a large transfer." },
		],
	},
	faqs: [
		{ question: "Does a correct format mean the branch exists?", answer: "No. The page compares the pattern only. Branch lists are published by RBI and by each bank." },
		{ question: "Can I find a branch or address from the code here?", answer: "No, only the bank for the larger prefixes. The bank's own branch finder gives the address." },
		{ question: "Is the fifth character a zero or an O?", answer: "Always the digit zero." },
		{ question: "What happens if I send money with a wrong IFSC?", answer: "The transfer may be returned, or go through if the account number exists at the bank that code belongs to. Tell your bank at once if you notice a mistake." },
		{ question: "Is an IFSC the same as a MICR code?", answer: "No. MICR is a nine-digit number at the foot of a cheque, used for clearing paper cheques." },
	],
	seoDescription: "Check whether an IFSC has the right format: bank letters, the fixed zero and the branch part. Names larger and merged banks. No branch look-up.",
};
