// IFSC format check. RBI: 11 characters, the first four letters are the bank, the fifth is 0
// and the last six are the branch. Nothing here knows whether a branch exists.

/** Bank prefixes of larger banks. Not a full list: more than a thousand prefixes are in use. */
export const BANKS: Record<string, string> = {
	AIRP: "Airtel Payments Bank",
	AUBL: "AU Small Finance Bank",
	BARB: "Bank of Baroda",
	BDBL: "Bandhan Bank",
	BKID: "Bank of India",
	CBIN: "Central Bank of India",
	CIUB: "City Union Bank",
	CNRB: "Canara Bank",
	CSBK: "CSB Bank (formerly Catholic Syrian Bank)",
	DBSS: "DBS Bank",
	DCBL: "DCB Bank",
	DEUT: "Deutsche Bank",
	DLXB: "Dhanlaxmi Bank",
	ESFB: "Equitas Small Finance Bank",
	FDRL: "Federal Bank",
	FINO: "Fino Payments Bank",
	HDFC: "HDFC Bank",
	HSBC: "HSBC",
	IBKL: "IDBI Bank",
	ICIC: "ICICI Bank",
	IDFB: "IDFC FIRST Bank",
	IDIB: "Indian Bank",
	INDB: "IndusInd Bank",
	IOBA: "Indian Overseas Bank",
	IPOS: "India Post Payments Bank",
	JAKA: "Jammu and Kashmir Bank",
	KARB: "Karnataka Bank",
	KKBK: "Kotak Mahindra Bank",
	KVBL: "Karur Vysya Bank",
	MAHB: "Bank of Maharashtra",
	PSIB: "Punjab & Sind Bank",
	PUNB: "Punjab National Bank",
	RATN: "RBL Bank",
	SBIN: "State Bank of India",
	SCBL: "Standard Chartered Bank",
	SIBL: "South Indian Bank",
	SRCB: "Saraswat Co-operative Bank",
	TMBL: "Tamilnad Mercantile Bank",
	UBIN: "Union Bank of India",
	UCBA: "UCO Bank",
	UJVN: "Ujjivan Small Finance Bank",
	UTIB: "Axis Bank",
	YESB: "Yes Bank",
};

/** Public sector banks that were merged, with the bank that took them over. */
export const MERGED: Record<string, { was: string; now: string }> = {
	ALLA: { was: "Allahabad Bank", now: "Indian Bank" },
	ANDB: { was: "Andhra Bank", now: "Union Bank of India" },
	BKDN: { was: "Dena Bank", now: "Bank of Baroda" },
	CORP: { was: "Corporation Bank", now: "Union Bank of India" },
	ORBC: { was: "Oriental Bank of Commerce", now: "Punjab National Bank" },
	SBBJ: { was: "State Bank of Bikaner and Jaipur", now: "State Bank of India" },
	SBHY: { was: "State Bank of Hyderabad", now: "State Bank of India" },
	SBMY: { was: "State Bank of Mysore", now: "State Bank of India" },
	SBTR: { was: "State Bank of Travancore", now: "State Bank of India" },
	STBP: { was: "State Bank of Patiala", now: "State Bank of India" },
	SYNB: { was: "Syndicate Bank", now: "Canara Bank" },
	UTBI: { was: "United Bank of India", now: "Punjab National Bank" },
	VIJB: { was: "Vijaya Bank", now: "Bank of Baroda" },
};

export interface Check {
	label: string;
	ok: boolean;
}

export interface IfscResult {
	/** Capitals, with spaces and dashes taken out. */
	code: string;
	checks: Check[];
	valid: boolean;
	bank: string;
	branch: string;
	/** Name for the prefix, when it is on the short list. */
	bankName: string | null;
	merged: { was: string; now: string } | null;
	/** The likely intended code when the fifth character is the letter O. */
	suggestion: string | null;
}

export function checkIfsc(raw: string): IfscResult {
	const code = raw.toUpperCase().replace(/[\s-]/g, "");
	const bank = code.slice(0, 4);
	const branch = code.slice(5);
	const checks: Check[] = [
		{ label: `11 characters (yours has ${code.length})`, ok: code.length === 11 },
		{ label: "First four are letters", ok: /^[A-Z]{4}/.test(code) },
		{ label: "Fifth is the digit 0", ok: code[4] === "0" },
		{ label: "Last six are letters or digits", ok: /^[A-Z0-9]{6}$/.test(branch) },
	];
	const fixed = code[4] === "O" ? `${bank}0${branch}` : null;
	return {
		code,
		checks,
		valid: checks.every((c) => c.ok),
		bank,
		branch,
		bankName: BANKS[bank] ?? null,
		merged: MERGED[bank] ?? null,
		suggestion: fixed && /^[A-Z]{4}0[A-Z0-9]{6}$/.test(fixed) ? fixed : null,
	};
}
