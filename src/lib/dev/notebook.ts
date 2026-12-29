import { packText, unpackText } from "./pack-text";

/** Code cells that share variables and run in a worker inside a locked frame, away from this site's page and storage. */

interface AstNode {
	type: string;
	range: [number, number];
	[key: string]: unknown;
}

export type ParseCode = (code: string) => Promise<{ body: AstNode[] }>;

/** The parser is loaded with the first run. */
export const parseCode: ParseCode = async (code) => {
	const { parsers } = await import("prettier/plugins/acorn");
	return (await parsers.acorn.parse(code, {} as never)) as { body: AstNode[] };
};

function namesIn(pattern: AstNode | null): string[] {
	if (!pattern) return [];
	if (pattern.type === "Identifier") return [pattern.name as string];
	if (pattern.type === "AssignmentPattern") return namesIn(pattern.left as AstNode);
	if (pattern.type === "RestElement") return namesIn(pattern.argument as AstNode);
	if (pattern.type === "ArrayPattern") return (pattern.elements as (AstNode | null)[]).flatMap(namesIn);
	if (pattern.type === "ObjectPattern") return (pattern.properties as AstNode[]).flatMap((entry) => namesIn(entry.type === "RestElement" ? entry : (entry.value as AstNode)));
	return [];
}

/**
 * Turns a cell into one async function call.
 * Names declared at the top of the cell are published through live accessors, so a later cell sees every change and a const stays a const.
 * The value of a last statement that is an expression becomes the result of the cell.
 */
export async function prepareCell(code: string, label: string, parse: ParseCode = parseCode): Promise<string> {
	let body: AstNode[];
	try {
		({ body } = await parse(code));
	} catch (error) {
		const { message, loc } = error as Error & { loc?: { start?: { line: number } } };
		const text = message.split("\n")[0].replace(/\s*\(\d+:\d+\)$/, "");
		throw new SyntaxError(`${text}${loc?.start ? ` (line ${loc.start.line})` : ""}`);
	}
	const names = new Set<string>();
	for (const node of body) {
		if (node.type === "ImportDeclaration") throw new SyntaxError('A cell cannot use an import statement. Write const lib = await import("https://…") and turn on "Let the code use the internet".');
		if (node.type.startsWith("Export")) throw new SyntaxError("Leave out export: every name declared in a cell is already available in the next cells.");
		if (node.type === "VariableDeclaration") for (const entry of node.declarations as AstNode[]) for (const name of namesIn(entry.id as AstNode)) names.add(name);
		else if (node.type === "FunctionDeclaration" || node.type === "ClassDeclaration") names.add((node.id as AstNode).name as string);
	}
	const last = body[body.length - 1];
	let text = code;
	if (last?.type === "ExpressionStatement") text = `${code.slice(0, last.range[0])}return (${code.slice(...last.range).replace(/;\s*$/, "")}\n)${code.slice(last.range[1])}`;
	const shared = [...names].map((name) => `${JSON.stringify(name)}:[()=>${name},$$v=>{${name}=$$v}]`).join(",");
	// The code starts on the first line, so line numbers in error messages stay right.
	return `(async()=>{${shared ? `__share({${shared}});` : ""}${text}\n})()\n//# sourceURL=${label}.js`;
}

/** Runs in the worker. Sends printed lines, tables, results and errors as text. */
export const RUNTIME = String.raw`(()=>{
const post=postMessage.bind(self),run=eval,define=Object.defineProperty,now=()=>performance.now();
let cell="",label="",lines=0;
const LIMIT=1000,WIDE=76;
const show=(value,depth=0,seen=[])=>{
if(typeof value==="string")return JSON.stringify(value);
if(typeof value==="bigint")return value+"n";
if(typeof value==="symbol")return String(value);
if(typeof value==="function")return (/^class\b/.test(Function.prototype.toString.call(value))?"class ":"function ")+(value.name||"(no name)");
if(typeof value!=="object"||value===null)return Object.is(value,-0)?"-0":String(value);
if(value instanceof Error)return value.name+": "+value.message;
if(value instanceof Date)return isNaN(value)?"Invalid Date":value.toISOString();
if(value instanceof RegExp)return String(value);
if(value instanceof Promise)return "Promise {}";
if(seen.includes(value))return "[circular]";
const list=Array.isArray(value)||(ArrayBuffer.isView(value)&&!(value instanceof DataView));
if(depth>4)return list?"[…]":"{…}";
const next=[...seen,value],deep=v=>show(v,depth+1,next);
const wrap=(open,items,close)=>{
const rest=items.length-100;if(rest>0)items=[...items.slice(0,100),"… "+rest+" more"];
if(!items.length)return open+close;
const gap=close==="]"?"":" ",flat=open+gap+items.join(", ")+gap+close;
if(flat.length+depth*2<=WIDE&&!flat.includes("\n"))return flat;
const pad="  ".repeat(depth);
return open+"\n"+items.map(item=>pad+"  "+item).join(",\n")+"\n"+pad+close;
};
if(value instanceof Map)return wrap("Map("+value.size+") {",[...value].map(([k,v])=>deep(k)+" => "+deep(v)),"}");
if(value instanceof Set)return wrap("Set("+value.size+") {",[...value].map(deep),"}");
if(list)return wrap((value.constructor&&value.constructor!==Array?value.constructor.name+" ":"")+"[",Array.from(value,deep),"]");
const name=value.constructor&&value.constructor!==Object&&value.constructor.name?value.constructor.name+" ":"";
return wrap(name+"{",Object.keys(value).map(key=>{let text;try{text=deep(value[key])}catch(error){text="(error: "+error+")"}return (/^[A-Za-z_$][\w$]*$/.test(key)?key:JSON.stringify(key))+": "+text}),"}");
};
const cut=text=>text.length>20000?text.slice(0,20000)+"…":text;
const send=(kind,text,more)=>{if(++lines>LIMIT){if(lines===LIMIT+1)post({kind:"warn",cell,text:"More than 1,000 lines. The rest is left out."});return}post({kind,cell,text:cut(text),...more})};
const plain=items=>{try{return items.map(item=>typeof item==="string"?item:show(item)).join(" ")}catch(error){return String(error)}};
const where=error=>{
const found=/notebook-cell-(\d+)\.js:(\d+)/.exec(error&&error.stack||"");
return found?" ("+("notebook-cell-"+found[1]===label?"line ":"run ["+found[1]+"], line ")+found[2]+")":"";
};
const fail=error=>send("error",error instanceof Error?error.name+": "+error.message+where(error):"Thrown: "+show(error));
const timers={},counts={};
Object.assign(console,{
log:(...items)=>send("log",plain(items)),debug:(...items)=>send("log",plain(items)),dir:item=>send("log",show(item)),
info:(...items)=>send("info",plain(items)),warn:(...items)=>send("warn",plain(items)),error:(...items)=>send("error",plain(items)),
group:(...items)=>items.length&&send("log",plain(items)),groupCollapsed:(...items)=>items.length&&send("log",plain(items)),groupEnd(){},
clear(){lines=0;post({kind:"clear",cell})},
count(name="default"){counts[name]=(counts[name]||0)+1;send("log",name+": "+counts[name])},countReset(name="default"){counts[name]=0},
assert(ok,...items){if(!ok)send("error","Assertion failed"+(items.length?": "+plain(items):""))},
time(name="default"){timers[name]=now()},
timeLog(name="default"){if(name in timers)send("log",name+": "+(now()-timers[name]).toFixed(1)+" ms")},
timeEnd(name="default"){if(name in timers){send("log",name+": "+(now()-timers[name]).toFixed(1)+" ms");delete timers[name]}},
trace:(...items)=>send("log",plain(items)),
table(data){
if(!data||typeof data!=="object")return send("log",plain([data]));
const entries=data instanceof Map?[...data]:Array.isArray(data)?data.map((row,index)=>[index,row]):Object.entries(data),columns=[];
const rows=entries.slice(0,200).map(([key,row])=>{
const cells={};
if(row&&typeof row==="object")for(const column of Object.keys(row)){if(!columns.includes(column)&&columns.length<30)columns.push(column);cells[column]=plain([row[column]])}
else{if(!columns.includes("Value"))columns.push("Value");cells.Value=plain([row])}
return [key,cells];
});
send("table",entries.length>200?"The first 200 of "+entries.length+" rows":"",{columns:["",...columns],rows:rows.map(([key,cells])=>[plain([key]),...columns.map(column=>column in cells?cut(cells[column]):"")])});
}});
self.__share=names=>{for(const name in names)try{define(self,name,{configurable:true,enumerable:true,get:names[name][0],set:names[name][1]})}catch{}};
addEventListener("unhandledrejection",event=>{event.preventDefault();fail(event.reason)});
addEventListener("message",async event=>{
({cell,label}=event.data);lines=0;
const from=now();let ok=true;
try{const value=await run(event.data.source);if(value!==undefined)send("result",show(value))}catch(error){ok=false;fail(error)}
post({kind:"done",cell,ok,time:now()-from});
});
})();`;

/** The frame has no origin, so cookies, storage and the page around it are out of reach. Its policy blocks the network unless it is allowed. */
export function sessionPage(allowWeb: boolean): string {
	const web = allowWeb ? " https: http:" : "";
	const policy = `default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:${web}; worker-src blob:; connect-src data: blob:${web}`;
	const script = `const worker=new Worker(URL.createObjectURL(new Blob([${JSON.stringify(RUNTIME).replace(/</g, "\\u003c")}],{type:"text/javascript"})));worker.onmessage=e=>parent.postMessage(e.data,"*");worker.onerror=e=>{e.preventDefault();parent.postMessage({kind:"late",text:e.message||"The code runner stopped."},"*")};addEventListener("message",e=>{if(e.source===parent)worker.postMessage(e.data)});parent.postMessage({kind:"ready"},"*");`;
	return `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><script>${script}</script>`;
}

const toText = (value: unknown) => (Array.isArray(value) ? value.join("") : typeof value === "string" ? value : "");

/** Reads the notebooks this tool saves and the code cells of a Jupyter .ipynb file. */
export function readNotebook(text: string): string[] {
	let data: { cells?: { code?: unknown; source?: unknown; cell_type?: string }[] };
	try {
		data = JSON.parse(text);
	} catch {
		throw new Error("This file is not a notebook: it is not valid JSON.");
	}
	if (!Array.isArray(data?.cells)) throw new Error("This file is not a notebook: it has no cells.");
	const cells = data.cells.flatMap((cell) => {
		if (cell?.cell_type && cell.cell_type !== "code") return [toText(cell.source).split("\n").map((line) => `// ${line}`).join("\n")];
		return [toText(cell?.code ?? cell?.source)];
	});
	if (cells.length === 0) throw new Error("This notebook has no cells.");
	return cells;
}

export const writeNotebook = (cells: string[], indent?: number) => JSON.stringify({ cells: cells.map((code) => ({ code })) }, null, indent);

/** Notebook text for the part of an address after #. Works with every script and emoji. */
export const toHash = (cells: string[]) => `nb=${packText(writeNotebook(cells))}`;

export function fromHash(hash: string): string[] | null {
	const text = hash.replace(/^#/, "");
	if (!text) return null;
	try {
		if (!text.startsWith("nb=")) return readNotebook(atob(decodeURIComponent(text)));
		return readNotebook(unpackText(text.slice(3)));
	} catch {
		return null;
	}
}
