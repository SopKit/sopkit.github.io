/** HTML character references: encoding, and decoding with a per-reference report. */

/** The 252 entity names of HTML 4.01 as "name hex", ordered by code point; code points follow the current HTML standard. */
const NAMES =
	"quot 22,amp 26,lt 3c,gt 3e,nbsp a0,iexcl a1,cent a2,pound a3,curren a4,yen a5,brvbar a6,sect a7,uml a8,copy a9,ordf aa,laquo ab,not ac,shy ad,reg ae," +
	"macr af,deg b0,plusmn b1,sup2 b2,sup3 b3,acute b4,micro b5,para b6,middot b7,cedil b8,sup1 b9,ordm ba,raquo bb,frac14 bc,frac12 bd,frac34 be,iquest bf," +
	"Agrave c0,Aacute c1,Acirc c2,Atilde c3,Auml c4,Aring c5,AElig c6,Ccedil c7,Egrave c8,Eacute c9,Ecirc ca,Euml cb,Igrave cc,Iacute cd,Icirc ce,Iuml cf," +
	"ETH d0,Ntilde d1,Ograve d2,Oacute d3,Ocirc d4,Otilde d5,Ouml d6,times d7,Oslash d8,Ugrave d9,Uacute da,Ucirc db,Uuml dc,Yacute dd,THORN de,szlig df," +
	"agrave e0,aacute e1,acirc e2,atilde e3,auml e4,aring e5,aelig e6,ccedil e7,egrave e8,eacute e9,ecirc ea,euml eb,igrave ec,iacute ed,icirc ee,iuml ef," +
	"eth f0,ntilde f1,ograve f2,oacute f3,ocirc f4,otilde f5,ouml f6,divide f7,oslash f8,ugrave f9,uacute fa,ucirc fb,uuml fc,yacute fd,thorn fe,yuml ff," +
	"OElig 152,oelig 153,Scaron 160,scaron 161,Yuml 178,fnof 192,circ 2c6,tilde 2dc,Alpha 391,Beta 392,Gamma 393,Delta 394,Epsilon 395,Zeta 396,Eta 397," +
	"Theta 398,Iota 399,Kappa 39a,Lambda 39b,Mu 39c,Nu 39d,Xi 39e,Omicron 39f,Pi 3a0,Rho 3a1,Sigma 3a3,Tau 3a4,Upsilon 3a5,Phi 3a6,Chi 3a7,Psi 3a8," +
	"Omega 3a9,alpha 3b1,beta 3b2,gamma 3b3,delta 3b4,epsilon 3b5,zeta 3b6,eta 3b7,theta 3b8,iota 3b9,kappa 3ba,lambda 3bb,mu 3bc,nu 3bd,xi 3be,omicron 3bf," +
	"pi 3c0,rho 3c1,sigmaf 3c2,sigma 3c3,tau 3c4,upsilon 3c5,phi 3c6,chi 3c7,psi 3c8,omega 3c9,thetasym 3d1,upsih 3d2,piv 3d6,ensp 2002,emsp 2003," +
	"thinsp 2009,zwnj 200c,zwj 200d,lrm 200e,rlm 200f,ndash 2013,mdash 2014,lsquo 2018,rsquo 2019,sbquo 201a,ldquo 201c,rdquo 201d,bdquo 201e,dagger 2020," +
	"Dagger 2021,bull 2022,hellip 2026,permil 2030,prime 2032,Prime 2033,lsaquo 2039,rsaquo 203a,oline 203e,frasl 2044,euro 20ac,image 2111,weierp 2118," +
	"real 211c,trade 2122,alefsym 2135,larr 2190,uarr 2191,rarr 2192,darr 2193,harr 2194,crarr 21b5,lArr 21d0,uArr 21d1,rArr 21d2,dArr 21d3,hArr 21d4," +
	"forall 2200,part 2202,exist 2203,empty 2205,nabla 2207,isin 2208,notin 2209,ni 220b,prod 220f,sum 2211,minus 2212,lowast 2217,radic 221a,prop 221d," +
	"infin 221e,ang 2220,and 2227,or 2228,cap 2229,cup 222a,int 222b,there4 2234,sim 223c,cong 2245,asymp 2248,ne 2260,equiv 2261,le 2264,ge 2265,sub 2282," +
	"sup 2283,nsub 2284,sube 2286,supe 2287,oplus 2295,otimes 2297,perp 22a5,sdot 22c5,lceil 2308,rceil 2309,lfloor 230a,rfloor 230b,loz 25ca,spades 2660," +
	"clubs 2663,hearts 2665,diams 2666,lang 27e8,rang 27e9";

export const HTML4_ENTITIES: { name: string; char: string; code: number }[] = NAMES.split(",").map((entry) => {
	const [name, hex] = entry.split(" ");
	const code = Number.parseInt(hex, 16);
	return { name, code, char: String.fromCodePoint(code) };
});

const NAME_BY_CODE = new Map(HTML4_ENTITIES.map(({ name, code }) => [code, name]));
const CHAR_BY_NAME = new Map(HTML4_ENTITIES.map(({ name, char }) => [name, char]));

export type EncodeScope = "markup" | "non-ascii" | "everything";
export type EntityFormat = "named" | "decimal" | "hex";

export interface EncodeEntitiesOptions {
	/** Which characters to replace: only & < > " ', those plus every non-ASCII character, or all of them. */
	scope?: EncodeScope;
	format?: EntityFormat;
	/** Leave references that are already in the text (&amp;, &#39;) alone instead of encoding their &. */
	keepExisting?: boolean;
}

const MARKUP = new Set(["&", "<", ">", '"', "'"]);
const REFERENCE = /&(?:#[xX][0-9a-fA-F]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);/y;

function reference(code: number, format: EntityFormat): string {
	if (format === "hex") return `&#x${code.toString(16).toUpperCase()};`;
	const name = format === "named" ? NAME_BY_CODE.get(code) : undefined;
	return name ? `&${name};` : `&#${code};`;
}

export function encodeEntities(
	text: string,
	{ scope = "markup", format = "named", keepExisting = false }: EncodeEntitiesOptions = {},
): { output: string; replaced: number } {
	let output = "";
	let replaced = 0;
	for (let i = 0; i < text.length; ) {
		const code = text.codePointAt(i) as number;
		const char = String.fromCodePoint(code);
		if (keepExisting && char === "&") {
			REFERENCE.lastIndex = i;
			const existing = REFERENCE.exec(text)?.[0];
			if (existing) {
				output += existing;
				i += existing.length;
				continue;
			}
		}
		const layout = code === 9 || code === 10 || code === 13;
		const control = code < 32 || (code >= 127 && code < 160) || (code >= 0xd800 && code <= 0xdfff);
		const wanted =
			MARKUP.has(char) || (!control && !layout && (scope === "everything" || (scope === "non-ascii" && code > 126)));
		if (wanted) {
			output += reference(code, format);
			replaced++;
		} else output += char;
		i += char.length;
	}
	return { output, replaced };
}

/** Numbers 128–159 mean Windows-1252 characters in the HTML standard, not C1 controls. */
const WINDOWS_1252: Record<number, number> = {
	0x80: 0x20ac, 0x82: 0x201a, 0x83: 0x0192, 0x84: 0x201e, 0x85: 0x2026, 0x86: 0x2020, 0x87: 0x2021, 0x88: 0x02c6, 0x89: 0x2030,
	0x8a: 0x0160, 0x8b: 0x2039, 0x8c: 0x0152, 0x8e: 0x017d, 0x91: 0x2018, 0x92: 0x2019, 0x93: 0x201c, 0x94: 0x201d, 0x95: 0x2022,
	0x96: 0x2013, 0x97: 0x2014, 0x98: 0x02dc, 0x99: 0x2122, 0x9a: 0x0161, 0x9b: 0x203a, 0x9c: 0x0153, 0x9e: 0x017e, 0x9f: 0x0178,
};

/** Numeric character reference to text, following the HTML standard's end state. */
export function decodeNumeric(code: number): { char: string; note?: string } {
	if (code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff) || Number.isNaN(code)) {
		return { char: "\ufffd", note: "Not a character, so browsers show the replacement character" };
	}
	const mapped = WINDOWS_1252[code];
	if (mapped) return { char: String.fromCodePoint(mapped), note: "Read as a Windows-1252 number, as browsers do" };
	return { char: String.fromCodePoint(code) };
}

export interface DecodedReference {
	reference: string;
	result: string;
	count: number;
	note?: string;
}

export interface DecodeEntitiesResult {
	output: string;
	references: DecodedReference[];
	unknown: string[];
	/** References still present in the output: a sign that the text was encoded twice. */
	remaining: number;
}

const ANY_REFERENCE = /&(?:#[xX][0-9a-fA-F]+;?|#[0-9]+;?|[A-Za-z][A-Za-z0-9]*;?)/g;

/**
 * @param parseHtml turns one reference into text with the browser's HTML
 * parser, which knows all 2,125 names; without it only the HTML 4 names work.
 */
export function decodeEntities(
	text: string,
	{ requireSemicolon = false, parseHtml }: { requireSemicolon?: boolean; parseHtml?: (reference: string) => string } = {},
): DecodeEntitiesResult {
	const seen = new Map<string, DecodedReference>();
	const unknown = new Set<string>();
	const output = text.replace(ANY_REFERENCE, (reference) => {
		const closed = reference.endsWith(";");
		if (!closed && requireSemicolon) return reference;
		let result: string;
		let note: string | undefined;
		if (reference[1] === "#") {
			const digits = reference.replace(/^&#|;$/g, "");
			const decoded = decodeNumeric(/^x/i.test(digits) ? Number.parseInt(digits.slice(1), 16) : Number.parseInt(digits, 10));
			result = decoded.char;
			note = decoded.note;
		} else {
			const known = closed ? CHAR_BY_NAME.get(reference.slice(1, -1)) : undefined;
			result = known ?? parseHtml?.(reference) ?? reference;
			if (result === reference) {
				if (closed) unknown.add(reference);
				return reference;
			}
		}
		if (!closed) note = note ?? "No semicolon; browsers accept this for older names in text, but not inside a link address";
		const entry = seen.get(reference);
		if (entry) entry.count++;
		else seen.set(reference, { reference, result, count: 1, note });
		return result;
	});
	const remaining = (output.match(/&(?:#[xX][0-9a-fA-F]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);/g) ?? []).filter((item) => !unknown.has(item)).length;
	return { output, references: [...seen.values()], unknown: [...unknown], remaining };
}
