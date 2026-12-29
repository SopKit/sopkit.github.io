import { describe, expect, test } from "bun:test";
import { makeReadable, obfuscate, unpack } from "@/lib/text/js-code";

const SOURCE = `"use strict";
// A comment with a "string" in it
const greeting = "Hello, \\"World\\"";
class Shop {
  #count = 0;
  static kind = 'shop';
  add(item) { this.#count++; return \`\${item} // not a comment: \${this.#count}\`; }
  get "full name"() { return Shop.kind + " no. 1"; }
}
function total(list) { return list.reduce((sum, { price: p = 0 }) => sum + p, 0); }
const shop = new Shop();
const url = "https://example.com/a?b=1"; /* block */
const re = /["'/]/g;
let maybe = null;
const out = [greeting, shop.add("tea"), shop["full name"], total([{ price: 2.5 }, { price: 4 }, {}]), url.replace(re, "-"), maybe?.name, "😀 नमस्ते".length, typeof undefinedThing, (1.5).toFixed(2), 3..toString(), [..."ab"].map((x) => x.toUpperCase()).join("")];
out;`;

const run = (code: string) => JSON.stringify(new Function(code.replace(/([;}\n])out;?\s*$/, "$1return out;"))());

describe("obfuscate", () => {
	const wanted = run(SOURCE);
	test("keeps what the code does", async () => {
		for (const options of [
			{ strings: false, properties: false, topLevel: false },
			{ strings: true, properties: false, topLevel: false },
			{ strings: true, properties: true, topLevel: false },
			{ strings: false, properties: true, topLevel: false },
		]) {
			const code = await obfuscate(SOURCE, options);
			expect(run(`${code}\nout;`.replace(/out;\nout;$/, "\nout;"))).toBe(wanted);
			if (options.strings) expect(code).not.toContain("Hello");
			if (options.properties) expect(code).not.toMatch(/\.reduce|\.map/);
			expect(code).toStartWith('"use strict"');
		}
	});
	test("renames the outer level when asked", async () => {
		const code = await obfuscate('function secretName(value) { return value + "!"; } console.log(secretName(String(Date.now()) + "a"), secretName);', { strings: true, properties: true, topLevel: true });
		expect(code).not.toContain("secretName");
	});
	test("modules keep their import addresses and export names", async () => {
		const code = await obfuscate('import { a } from "./a.js"; export const price = a("x") + a("y"); export default { "z z": 1 };', { strings: true, properties: true, topLevel: false });
		expect(code).toContain('"./a.js"');
		expect(code).toContain("price");
		expect(code).not.toContain('"x"');
	});
	test("mistakes name the line", async () => {
		expect(obfuscate("let a = 1;\nlet = = 2;", { strings: true, properties: true, topLevel: false })).rejects.toThrow(/^Line 2, column /);
	});
});

describe("make readable", () => {
	test("escapes, brackets, numbers and the string list", async () => {
		const source = String.raw`var _0x1=['\x6c\x6f\x67','\x48\x69\x20\u{1F600}'];(function(){console[_0x1[0]](_0x1[0x1],0xff,!0,void 0)})();`;
		const { code } = await makeReadable(source, { simplify: true, indent: 2 });
		expect(code).toContain('console.log("Hi 😀", 255, true, undefined)');
	});
	test("a list that changes is left alone", async () => {
		const { code } = await makeReadable("var a=['x','y'];a.push('z');log(a[0],a[1])", { simplify: true, indent: 2 });
		expect(code).toContain("log(a[0], a[1])");
		expect((await makeReadable("var b=['x','y'];b[0]='q';log(b[0])", { simplify: true, indent: 2 })).code).toContain("log(b[0])");
	});
	test("without simplifying, the structure stays", async () => {
		const { code, notes } = await makeReadable(String.raw`a["\x62"]["c d"]=1["toFixed"]();if(x)y();else{z?.["w"]}`, { simplify: false, indent: 4 });
		expect(code).toBe('a.b["c d"] = (1)["toFixed"]();\nif (x) y();\nelse {\n    z?.w;\n}\n');
		expect(notes).toContain('2 names changed from ["name"] to .name.');
	});
	test("packed code", async () => {
		const packed = `eval(function(p,a,c,k,e,d){e=function(c){return c};if(!''.replace(/^/,String)){while(c--){d[c]=k[c]||c}k=[function(e){return d[e]}];e=function(){return'\\\\w+'};c=1};while(c--){if(k[c]){p=p.replace(new RegExp('\\\\b'+e(c)+'\\\\b','g'),k[c])}}return p}('0 1=\\'2 3\\';4(1);',5,5,'var|text|Hello|there|alert'.split('|'),0,{}))`;
		expect(unpack(packed)).toBe("var text='Hello there';alert(text);");
		const { code, notes } = await makeReadable(packed, { simplify: false, indent: 2 });
		expect(code).toBe('var text = "Hello there";\nalert(text);\n');
		expect(notes[0]).toContain("One packed layer");
	});
	test("reads back its own string list only in part, but keeps the meaning", async () => {
		const code = await obfuscate(SOURCE, { strings: true, properties: true, topLevel: false });
		const readable = await makeReadable(code, { simplify: true, indent: 2 });
		expect(run(`${readable.code}\nout;`)).toBe(run(SOURCE));
	});
	test("mistakes name the line", async () => {
		expect(makeReadable("var a = 1;\nvar b = ;", { simplify: false, indent: 2 })).rejects.toThrow(/^Line 2, column 9/);
	});
});
