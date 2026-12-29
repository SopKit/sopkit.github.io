/** Writes the code of a cookie banner that asks before anything optional runs. */

export const CATEGORIES = [
	{ id: "analytics", label: "Statistics", purpose: "count visits and see which pages are used" },
	{ id: "marketing", label: "Marketing", purpose: "show and measure adverts" },
	{ id: "preferences", label: "Preferences", purpose: "remember choices such as language" },
] as const;
export type CategoryId = (typeof CATEGORIES)[number]["id"];

export interface BannerOptions {
	company: string;
	policyUrl: string;
	message: string;
	layout: "bottom" | "top" | "corner" | "center";
	theme: "light" | "dark" | "auto";
	accent: string;
	categories: CategoryId[];
	/** Months until the visitor is asked again. */
	months: number;
	/** Treat a Global Privacy Control signal as "no" for marketing. */
	gpc: boolean;
	/** Also set Google Consent Mode signals. */
	googleConsentMode: boolean;
}

export const DEFAULT_OPTIONS: BannerOptions = {
	company: "Example Shop",
	policyUrl: "/privacy/",
	message: "We use necessary cookies to run this site. With your permission we also use the cookies below. You can change your choice at any time.",
	layout: "bottom",
	theme: "auto",
	accent: "#1d4ed8",
	categories: ["analytics", "marketing"],
	months: 6,
	gpc: true,
	googleConsentMode: false,
};

export function checkOptions(o: BannerOptions): string | null {
	if (!o.message.trim()) return "Write the text of the banner. Visitors must be told what they agree to.";
	if (o.categories.length === 0) return "Choose at least one optional category. A site with only necessary cookies does not need a consent banner.";
	if (!/^#[0-9a-f]{6}$/i.test(o.accent)) return "Write the button colour as # and six hex digits, such as #1d4ed8.";
	if (!/^(?:https?:\/\/|\/)\S*$/i.test(o.policyUrl.trim())) return "The privacy policy address must start with https:// or /.";
	return null;
}

/** Black or white, whichever reads better on the button colour (WCAG relative luminance). */
export function readableOn(hex: string): "#000" | "#fff" {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
	return (light + 0.05) / 0.05 > 1.05 / (light + 0.05) ? "#000" : "#fff";
}

/** JSON that is safe inside a script element. */
const js = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

export function bannerCode(o: BannerOptions): string {
	const place = {
		bottom: "left:0;right:0;bottom:0",
		top: "left:0;right:0;top:0",
		corner: "right:16px;bottom:16px;max-width:min(380px,calc(100vw - 32px));border-radius:12px",
		center: "left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,calc(100vw - 32px));border-radius:12px",
	}[o.layout];
	const light = "background:#fff;color:#1f2937;border:1px solid #d1d5db";
	const dark = "background:#111827;color:#f9fafb;border:1px solid #374151";
	const settings = {
		title: o.company.trim() ? `Cookies on ${o.company.trim()}` : "Cookies on this site",
		text: o.message.trim(),
		policy: o.policyUrl.trim(),
		days: Math.round(o.months * 30.4),
		gpc: o.gpc,
		categories: CATEGORIES.filter((c) => o.categories.includes(c.id)).map((c) => ({ id: c.id, label: c.label, purpose: c.purpose })),
	};
	const google = o.googleConsentMode
		? `
  // Google Consent Mode v2. This has to run before the Google tag.
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  function google(command, c) {
    var ads = c.marketing ? "granted" : "denied";
    gtag("consent", command, { ad_storage: ads, ad_user_data: ads, ad_personalization: ads, analytics_storage: c.analytics ? "granted" : "denied" });
  }
  google("default", {});`
		: "";
	return `<!-- Cookie banner. Place this first in <head>, before any statistics or advertising code. -->
<style>
  #ck-banner{position:fixed;${place};z-index:2147483000;padding:20px;font:15px/1.5 system-ui,sans-serif;${o.theme === "dark" ? dark : light};box-shadow:0 8px 30px rgba(0,0,0,.2);max-height:90vh;overflow:auto;box-sizing:border-box}
${o.theme === "auto" ? `  @media (prefers-color-scheme:dark){#ck-banner{${dark}}}\n` : ""}  #ck-banner h2{font-size:17px;margin:0 0 6px}#ck-banner p{margin:0 0 12px}#ck-banner a{color:inherit}
  #ck-banner label{display:flex;gap:8px;align-items:flex-start;margin:0 0 8px}
  #ck-banner .ck-row{display:flex;flex-wrap:wrap;gap:8px}
  #ck-banner button{font:inherit;font-weight:600;min-height:44px;padding:8px 18px;border-radius:8px;cursor:pointer;border:2px solid ${o.accent};background:${o.accent};color:${readableOn(o.accent)}}
  #ck-banner button.ck-plain{background:transparent;color:inherit}
  #ck-banner :focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
</style>
<script>
(function () {
  var S = ${js(settings)};
  var KEY = "cookie-consent";${google}
  function read() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      return saved && Date.now() - Date.parse(saved.at) < S.days * 864e5 ? saved : null;
    } catch (e) { return null; }
  }
  // Runs <script type="text/plain" data-consent="analytics"> only after a yes.
  function run(choice) {${o.googleConsentMode ? '\n    google("update", choice);' : ""}
    document.querySelectorAll('script[type="text/plain"][data-consent]').forEach(function (old) {
      if (!choice[old.getAttribute("data-consent")]) return;
      var s = document.createElement("script");
      for (var i = 0; i < old.attributes.length; i++) {
        var a = old.attributes[i];
        if (a.name !== "type" && a.name !== "data-consent") s.setAttribute(a.name, a.value);
      }
      s.text = old.text;
      old.replaceWith(s);
    });
    document.dispatchEvent(new CustomEvent("cookieconsent", { detail: choice }));
  }
  function save(choice) {
    var before = read();
    try { localStorage.setItem(KEY, JSON.stringify({ at: new Date().toISOString(), choice: choice })); } catch (e) {}
    close();
    // Code that already runs cannot be stopped, so taking back a yes reloads the page.
    if (before && S.categories.some(function (c) { return before.choice[c.id] && !choice[c.id]; })) return location.reload();
    run(choice);
  }
  function close() { var el = document.getElementById("ck-banner"); if (el) el.remove(); }
  function all(value) { var c = {}; S.categories.forEach(function (x) { c[x.id] = value; }); return c; }
  function add(parent, tag, text, props) {
    var el = document.createElement(tag);
    if (text) el.textContent = text;
    for (var k in props || {}) el[k] = props[k];
    return parent.appendChild(el);
  }
  function open() {
    close();
    var saved = read();
    var box = document.createElement("div");
    box.id = "ck-banner";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-labelledby", "ck-title");
    add(box, "h2", S.title, { id: "ck-title", tabIndex: -1 });
    var p = add(box, "p", S.text + " ");
    add(p, "a", "Privacy policy", { href: S.policy });
    S.categories.forEach(function (c) {
      var label = add(box, "label");
      // Never ticked in advance: a pre-ticked box is not consent under the GDPR.
      add(label, "input", "", { type: "checkbox", id: "ck-" + c.id, checked: !!(saved && saved.choice[c.id]) });
      add(label, "span", c.label + ": " + c.purpose);
    });
    var row = add(box, "div", "", { className: "ck-row" });
    add(row, "button", "Accept all", { type: "button", onclick: function () { save(all(true)); } });
    add(row, "button", "Reject all", { type: "button", onclick: function () { save(all(false)); } });
    add(row, "button", "Save my choice", { type: "button", className: "ck-plain", onclick: function () {
      var c = {};
      S.categories.forEach(function (x) { c[x.id] = document.getElementById("ck-" + x.id).checked; });
      save(c);
    } });
    document.body.appendChild(box);
    return box;
  }
  function start() {
    // A link such as <a href="#cookie-settings">Cookie settings</a> opens the banner again.
    document.addEventListener("click", function (e) {
      var link = e.target.closest && e.target.closest('a[href="#cookie-settings"]');
      if (link) { e.preventDefault(); open().querySelector("#ck-title").focus(); }
    });
    var saved = read();
    if (saved) {
      if (S.gpc && navigator.globalPrivacyControl) saved.choice.marketing = false;
      run(saved.choice);
    } else open();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
</script>`;
}

export function exampleTags(categories: readonly CategoryId[]): string {
	const first = categories[0] ?? "analytics";
	return `<!-- Change your existing tags like this. They stay off until the visitor says yes. -->
<script type="text/plain" data-consent="${first}" src="https://example.com/your-${first}-script.js"></script>

<!-- Put this in the footer of every page. -->
<a href="#cookie-settings">Cookie settings</a>`;
}
