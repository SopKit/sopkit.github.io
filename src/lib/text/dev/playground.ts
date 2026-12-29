/** Builds the page that runs inside the locked preview frame. The frame has no address of its own, so it cannot reach this site's data. */

export interface PlaygroundParts {
	html: string;
	css: string;
	js: string;
}

export interface ConsoleLine {
	kind: "log" | "info" | "warn" | "error";
	text: string;
}

/** Runs first in the frame. Sends console lines and errors to the page around it. */
const REPORTER = `(()=>{
const channel=__CHANNEL__;let count=0;
const show=(value,depth=0,seen=[])=>{
if(typeof value==="string")return depth?JSON.stringify(value):value;
if(typeof value==="bigint")return value+"n";
if(typeof value==="function")return "function "+(value.name||"(no name)")+"()";
if(typeof value!=="object"||value===null)return Object.is(value,-0)?"-0":String(value);
if(value instanceof Error)return value.stack&&value.stack.includes(value.message)?value.stack.split("\\n")[0]:value.name+": "+value.message;
if(typeof Node!=="undefined"&&value instanceof Node)return value.outerHTML?value.outerHTML.slice(0,300):value.nodeName;
if(seen.includes(value))return "[circular]";
if(depth>3)return Array.isArray(value)?"[…]":"{…}";
const next=[...seen,value];
if(value instanceof Date)return isNaN(value)?"Invalid Date":value.toISOString();
if(value instanceof RegExp)return String(value);
if(value instanceof Promise)return "Promise {}";
const cut=(items)=>items.length>100?[...items.slice(0,100),"… "+(items.length-100)+" more"]:items;
if(value instanceof Map)return "Map("+value.size+") {"+cut([...value].map(([k,v])=>show(k,depth+1,next)+" => "+show(v,depth+1,next))).join(", ")+"}";
if(value instanceof Set)return "Set("+value.size+") {"+cut([...value].map(v=>show(v,depth+1,next))).join(", ")+"}";
if(Array.isArray(value)||ArrayBuffer.isView(value))return "["+cut(Array.from(value).map(v=>show(v,depth+1,next))).join(", ")+"]";
const name=value.constructor&&value.constructor!==Object?value.constructor.name+" ":"";
return name+"{ "+cut(Object.keys(value).map(k=>k+": "+show(value[k],depth+1,next))).join(", ")+" }";
};
const send=(kind,items)=>{if(count++>1000)return;let text;try{text=count>1000?"More than 1,000 lines. The rest is left out.":items.map(v=>show(v)).join(" ")}catch(e){text=String(e)}parent.postMessage({channel,kind,text:text.slice(0,20000)},"*")};
for(const [name,kind] of [["log","log"],["debug","log"],["info","info"],["warn","warn"],["error","error"]])console[name]=(...items)=>send(kind,items);
console.table=(rows)=>send("log",[rows]);
const timers={};console.time=(label="default")=>{timers[label]=performance.now()};console.timeEnd=(label="default")=>send("log",[label+": "+(performance.now()-timers[label]).toFixed(1)+" ms"]);
console.assert=(ok,...items)=>{if(!ok)send("error",["Assertion failed:",...items])};
addEventListener("error",e=>{if(e.message)send("error",[e.message+(e.lineno?" (line "+Math.max(1,e.lineno-(window.__firstLine||0))+")":"")])});
addEventListener("unhandledrejection",e=>send("error",["Unhandled promise error:",e.reason]));
})();`;

const isWholePage = (html: string) => /<!doctype|<html[\s>]|<head[\s>]|<body[\s>]/i.test(html);

/** Scripts and style sheets of other sites stay blocked unless they are allowed. */
export function playgroundPage({ html, css, js }: PlaygroundParts, channel: string, allowWeb: boolean): string {
	const web = allowWeb ? " https: http:" : "";
	const policy = `default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:${web}; style-src 'unsafe-inline'${web}; img-src data: blob:${web}; font-src data:${web}; media-src data: blob:${web}; connect-src data: blob:${web}; worker-src blob:; form-action 'none'`;
	const head = `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="viewport" content="width=device-width, initial-scale=1"><script>${REPORTER.replace("__CHANNEL__", JSON.stringify(channel))}</script>`;
	const style = css.trim() ? `<style>\n${css.replace(/<\/style/gi, "<\\/style")}\n</style>` : "";
	const code = js.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");
	const before = `<script>window.__firstLine=__LINE__;</script><script>\n`;
	const script = js.trim() ? `${before}${code}\n</script>` : "";
	let page: string;
	if (isWholePage(html)) {
		// The added parts go inside the visitor's own page, so that its doctype still decides the layout rules.
		page = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (tag) => `${tag}${head}`) : /<html[^>]*>/i.test(html) ? html.replace(/<html[^>]*>/i, (tag) => `${tag}<head>${head}</head>`) : /<!doctype[^>]*>/i.test(html) ? html.replace(/<!doctype[^>]*>/i, (tag) => `${tag}${head}`) : head + html;
		page = /<\/head>/i.test(page) ? page.replace(/<\/head>/i, () => `${style}</head>`) : page + style;
		page = /<\/body>/i.test(page) ? page.replace(/<\/body>(?![\s\S]*<\/body>)/i, () => `${script}</body>`) : page + script;
	} else page = `<!doctype html><html><head>${head}${style}</head><body>\n${html}\n${script}</body></html>`;
	// Error lines count from the first line of the script, not of the whole page.
	const at = page.indexOf(before);
	return at < 0 ? page : page.replace("__LINE__", () => String(page.slice(0, at).split("\n").length));
}

/** A page to save, without the reporter and without the policy. */
export function savedPage({ html, css, js }: PlaygroundParts, title: string): string {
	const style = css.trim() ? `<style>\n${css.replace(/<\/style/gi, "<\\/style")}\n</style>\n` : "";
	const script = js.trim() ? `<script>\n${js.replace(/<\/script/gi, "<\\/script")}\n</script>\n` : "";
	if (isWholePage(html)) {
		const styled = style ? (/<\/head>/i.test(html) ? html.replace(/<\/head>/i, () => `${style}</head>`) : `${style}${html}`) : html;
		return script ? (/<\/body>/i.test(styled) ? styled.replace(/<\/body>(?![\s\S]*<\/body>)/i, () => `${script}</body>`) : `${styled}\n${script}`) : styled;
	}
	return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${title}</title>\n${style}</head>\n<body>\n${html}\n${script}</body>\n</html>\n`;
}
