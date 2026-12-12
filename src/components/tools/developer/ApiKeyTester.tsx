"use client";

import { useState } from "react";
import {
    KeyRound,
    ShieldCheck,
    AlertCircle,
    Loader2,
    CheckCircle2,
    Settings,
    Globe,
    Terminal,
    ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

// ---------------------------------------------------------------------------
// Provider presets for every /api-key-tester/<provider> page (40 providers).
// Each preset is the provider's documented public API base / a lightweight
// authenticated GET where one exists, plus its documented auth scheme.
// Where a provider has no simple key-test endpoint (OAuth, request signing,
// POST-only enrichment, subdomain/account-scoped hosts), the preset points at
// the documented base URL, applies the documented auth scheme, and the note
// says so plainly — a 400/404 there can still mean the key was accepted,
// while 401/403 means it was rejected. {key} / {extra} in a URL are replaced
// with the values entered below.
// ---------------------------------------------------------------------------

type AuthStyle =
    | { kind: "bearer" }                                   // Authorization: Bearer <key>
    | { kind: "header"; name: string; prefix?: string }    // <name>: [prefix]<key>
    | { kind: "basic-key-user"; password: string }         // Basic base64(<key>:<password>)
    | { kind: "basic-extra-user" }                         // Basic base64(<extra>:<key>) e.g. Twilio SID:token
    | { kind: "basic-raw" }                                // key field holds "user:password" verbatim
    | { kind: "in-url" }                                   // key substituted into the URL ({key})
    | { kind: "none" };                                    // no single-key auth exists (see note)

interface ProviderPreset {
    slug: string;
    label: string;
    match: string[];
    url: string;
    method?: "GET" | "POST";
    auth: AuthStyle;
    authLabel: string;
    docs: string;
    note?: string;
    extraLabel?: string;
    extraPlaceholder?: string;
    extraHeaders?: Record<string, string>;
}

const BASE_ONLY_NOTE =
    "No simple key-test endpoint exists for this provider, so this sends the documented auth scheme to the documented API base URL. A 400/404 response can mean the key was accepted but the base path needs parameters; 401/403 means the key was rejected. Check the docs link for a real endpoint to test against.";

export const API_KEY_PRESETS: ProviderPreset[] = [
    { slug: "openai", label: "OpenAI", match: ["openai"], url: "https://api.openai.com/v1/models", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <key>", docs: "https://platform.openai.com/docs/api-reference" },
    { slug: "anthropic", label: "Anthropic Claude", match: ["anthropic", "claude"], url: "https://api.anthropic.com/v1/models", auth: { kind: "header", name: "x-api-key" }, authLabel: "x-api-key: <key> (+ anthropic-version header)", docs: "https://docs.anthropic.com/en/api/models-list", extraHeaders: { "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" } },
    { slug: "google-gemini", label: "Google Gemini", match: ["gemini"], url: "https://generativelanguage.googleapis.com/v1beta/models?key={key}", auth: { kind: "in-url" }, authLabel: "?key=<key> query parameter", docs: "https://ai.google.dev/api/models" },
    { slug: "groq", label: "Groq", match: ["groq"], url: "https://api.groq.com/openai/v1/models", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <key>", docs: "https://console.groq.com/docs/api-reference" },
    { slug: "deepseek", label: "DeepSeek", match: ["deepseek"], url: "https://api.deepseek.com/models", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <key>", docs: "https://api-docs.deepseek.com/" },
    { slug: "cohere", label: "Cohere", match: ["cohere"], url: "https://api.cohere.com/v1/models", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <key>", docs: "https://docs.cohere.com/reference/list-models" },
    { slug: "stripe", label: "Stripe", match: ["stripe"], url: "https://api.stripe.com/v1/balance", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <secret key>", docs: "https://docs.stripe.com/api/balance", note: "Use a restricted or test-mode key (rk_test_… / sk_test_…). Never paste a live secret key into any website, including this one." },
    { slug: "twilio", label: "Twilio", match: ["twilio"], url: "https://api.twilio.com/2010-04-01/Accounts/{extra}.json", auth: { kind: "basic-extra-user" }, authLabel: "HTTP Basic: Account SID as username, Auth Token as password", docs: "https://www.twilio.com/docs/usage/api/account", extraLabel: "Account SID", extraPlaceholder: "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx", note: "Paste your Auth Token in the key field and your Account SID in the extra field." },
    { slug: "sendgrid", label: "SendGrid", match: ["sendgrid"], url: "https://api.sendgrid.com/v3/user/profile", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <key>", docs: "https://www.twilio.com/docs/sendgrid/api-reference/users-api/get-a-users-profile" },
    { slug: "mailgun", label: "Mailgun", match: ["mailgun"], url: "https://api.mailgun.net/v3/domains", auth: { kind: "basic-key-user", password: "" }, authLabel: "HTTP Basic with username \"api\" — enter the key field as api:<key> is NOT needed; see note", docs: "https://documentation.mailgun.com/docs/mailgun/api-reference/openapi-final/tag/Domains/", note: "Mailgun uses HTTP Basic with the literal username \"api\" and your API key as the password. This tester sends Basic base64(api:<key>) for you — just paste the key." },
    { slug: "postmark", label: "Postmark", match: ["postmark"], url: "https://api.postmarkapp.com/server", auth: { kind: "header", name: "X-Postmark-Server-Token" }, authLabel: "X-Postmark-Server-Token: <server token>", docs: "https://postmarkapp.com/developer/api/server-api" },
    { slug: "resend", label: "Resend", match: ["resend"], url: "https://api.resend.com/domains", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <key>", docs: "https://resend.com/docs/api-reference/domains/list-domains" },
    { slug: "brevo", label: "Brevo", match: ["brevo"], url: "https://api.brevo.com/v3/account", auth: { kind: "header", name: "api-key" }, authLabel: "api-key: <key>", docs: "https://developers.brevo.com/reference/getaccount" },
    { slug: "loops", label: "Loops", match: ["loops"], url: "https://app.loops.so/api/v1/api-key", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <key>", docs: "https://loops.so/docs/api-reference/api-key", note: "Loops documents this endpoint specifically for testing an API key." },
    { slug: "sparkpost", label: "SparkPost", match: ["sparkpost"], url: "https://api.sparkpost.com/api/v1/account", auth: { kind: "header", name: "Authorization" }, authLabel: "Authorization: <key> (no \"Bearer\" prefix)", docs: "https://developers.sparkpost.com/api/account/" },
    { slug: "amazon-ses", label: "Amazon SES", match: ["amazon ses", "amazon-ses"], url: "https://email.us-east-1.amazonaws.com/", auth: { kind: "none" }, authLabel: "AWS Signature Version 4 request signing (access key ID + secret)", docs: "https://docs.aws.amazon.com/ses/latest/APIReference/Welcome.html", note: "Amazon SES has no single API key: requests must be signed with AWS SigV4 using an access key ID + secret access key, which a browser key-tester cannot do from one pasted key. The endpoint shown is the documented SES API base for us-east-1 (change the region in the host for other regions). Do not paste your AWS secret key into any website — test SES credentials with the AWS CLI instead (aws ses get-account)." },
    { slug: "hubspot", label: "HubSpot", match: ["hubspot"], url: "https://api.hubapi.com/crm/v3/objects/contacts?limit=1", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <private app token>", docs: "https://developers.hubspot.com/docs/api/crm/contacts", note: "Use a HubSpot private-app access token with CRM read scope." },
    { slug: "pipedrive", label: "Pipedrive", match: ["pipedrive"], url: "https://api.pipedrive.com/v1/users/me?api_token={key}", auth: { kind: "in-url" }, authLabel: "?api_token=<key> query parameter", docs: "https://developers.pipedrive.com/docs/api/v1/Users#getCurrentUser" },
    { slug: "attio", label: "Attio", match: ["attio"], url: "https://api.attio.com/v2/self", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <key>", docs: "https://docs.attio.com/rest-api/endpoint-reference/meta/identify" },
    { slug: "intercom", label: "Intercom", match: ["intercom"], url: "https://api.intercom.io/me", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <access token> (+ Intercom-Version header)", docs: "https://developers.intercom.com/docs/references/rest-api/api.intercom.io/admins/get-current-admin", extraHeaders: { "Intercom-Version": "2.11" } },
    { slug: "zendesk", label: "Zendesk", match: ["zendesk"], url: "https://{extra}.zendesk.com/api/v2/users/me.json", auth: { kind: "basic-raw" }, authLabel: "HTTP Basic: <email>/token as username, API token as password", docs: "https://developer.zendesk.com/api-reference/introduction/security-and-auth/", extraLabel: "Zendesk subdomain", extraPlaceholder: "yourcompany", note: "Enter your subdomain in the extra field, and in the key field enter exactly: you@example.com/token:YOUR_API_TOKEN" },
    { slug: "freshdesk", label: "Freshdesk", match: ["freshdesk"], url: "https://{extra}.freshdesk.com/api/v2/tickets?per_page=1", auth: { kind: "basic-key-user", password: "X" }, authLabel: "HTTP Basic: API key as username, \"X\" as password", docs: "https://developers.freshdesk.com/api/#authentication", extraLabel: "Freshdesk subdomain", extraPlaceholder: "yourcompany" },
    { slug: "clearbit", label: "Clearbit", match: ["clearbit"], url: "https://company.clearbit.com/v2/companies/find?domain=example.com", auth: { kind: "basic-key-user", password: "" }, authLabel: "HTTP Basic: API key as username, empty password", docs: "https://clearbit.com/docs", note: "Clearbit is now part of HubSpot; legacy keys use Basic auth as shown. The test looks up example.com." },
    { slug: "fullcontact", label: "FullContact", match: ["fullcontact"], url: "https://api.fullcontact.com/v3/person.enrich", method: "POST", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <key>", docs: "https://docs.fullcontact.com/", note: "FullContact enrichment is POST-only, so this sends an empty POST: a 400/422 validation response means the key was accepted but no person data was supplied; 401/403 means the key was rejected." },
    { slug: "people-data-labs", label: "People Data Labs", match: ["people data labs", "people-data-labs"], url: "https://api.peopledatalabs.com/v5/person/enrich?email=test@example.com", auth: { kind: "header", name: "X-Api-Key" }, authLabel: "X-Api-Key: <key>", docs: "https://docs.peopledatalabs.com/docs/person-enrichment-api", note: "This runs a real enrichment lookup for test@example.com, which may consume one API credit. Use a sandbox/test key if you have one." },
    { slug: "lusha", label: "Lusha", match: ["lusha"], url: "https://api.lusha.com/v2/person?firstName=Test&lastName=User&companyName=Example", auth: { kind: "header", name: "api_key" }, authLabel: "api_key: <key>", docs: "https://docs.lusha.com/", note: "This runs a real person lookup, which may consume API credits. Use a test key if available." },
    { slug: "snov-io", label: "Snov.io", match: ["snov"], url: "https://api.snov.io/v1/oauth/access_token", method: "POST", auth: { kind: "none" }, authLabel: "OAuth 2.0 client credentials (client ID + client secret -> access token)", docs: "https://snov.io/api", note: "Snov.io has no single API key: you exchange a client ID + client secret for an OAuth access token at this endpoint, then call the API with Authorization: Bearer <token>. A single pasted key cannot be tested here — use Snov.io's API docs / Postman collection with your client credentials, and never paste your client secret into a website." },
    { slug: "zoominfo", label: "ZoomInfo", match: ["zoominfo"], url: "https://api.zoominfo.com/authenticate", method: "POST", auth: { kind: "none" }, authLabel: "Username/password (or PKI) exchanged for a JWT, then Authorization: Bearer <JWT>", docs: "https://api-docs.zoominfo.com/", note: "ZoomInfo has no single API key: credentials are exchanged for a short-lived JWT at this endpoint. A single pasted key cannot be tested here — never paste your ZoomInfo password into a website." },
    { slug: "crunchbase", label: "Crunchbase", match: ["crunchbase"], url: "https://api.crunchbase.com/api/v4/searches/organizations", method: "POST", auth: { kind: "header", name: "X-cb-user-key" }, authLabel: "X-cb-user-key: <key>", docs: "https://data.crunchbase.com/docs/using-the-api", note: "Crunchbase search is POST-only, so this sends an empty POST: a 400 validation response means the key was accepted; 401/403 means it was rejected." },
    { slug: "coresignal", label: "Coresignal", match: ["coresignal"], url: "https://api.coresignal.com/cdapi/v1/", auth: { kind: "header", name: "apikey" }, authLabel: "apikey: <key>", docs: "https://docs.coresignal.com/", note: BASE_ONLY_NOTE },
    { slug: "data-axle", label: "Data Axle", match: ["data axle", "data-axle"], url: "https://api.data-axle.com/", auth: { kind: "header", name: "X-Api-Key" }, authLabel: "X-Api-Key: <key> (verify header name in your Data Axle docs)", docs: "https://www.data-axle.com/", note: BASE_ONLY_NOTE },
    { slug: "datanyze", label: "Datanyze", match: ["datanyze"], url: "https://api.datanyze.com/", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <key> (verify scheme in your Datanyze docs)", docs: "https://www.datanyze.com/", note: BASE_ONLY_NOTE },
    { slug: "demandbase", label: "Demandbase", match: ["demandbase"], url: "https://api.demandbase.com/", auth: { kind: "header", name: "X-Api-Key" }, authLabel: "X-Api-Key: <key> (verify header name in your Demandbase docs)", docs: "https://www.demandbase.com/", note: BASE_ONLY_NOTE },
    { slug: "enrich", label: "Enrich", match: ["enrich"], url: "https://api.enrich.so/", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <key> (verify scheme in your Enrich docs)", docs: "https://enrich.so/", note: BASE_ONLY_NOTE },
    { slug: "hg-insights", label: "HG Insights", match: ["hg insights", "hg-insights"], url: "https://api.hginsights.com/", auth: { kind: "header", name: "X-Api-Key" }, authLabel: "X-Api-Key: <key> (verify header name in your HG Insights docs)", docs: "https://hginsights.com/", note: BASE_ONLY_NOTE },
    { slug: "leadgenius", label: "LeadGenius", match: ["leadgenius"], url: "https://api.leadgenius.com/", auth: { kind: "bearer" }, authLabel: "Authorization: Bearer <key> (verify scheme in your LeadGenius docs)", docs: "https://www.leadgenius.com/", note: BASE_ONLY_NOTE },
    { slug: "leadspace", label: "Leadspace", match: ["leadspace"], url: "https://api.leadspace.com/", auth: { kind: "header", name: "X-Api-Key" }, authLabel: "X-Api-Key: <key> (verify header name in your Leadspace docs)", docs: "https://www.leadspace.com/", note: BASE_ONLY_NOTE },
    { slug: "mattermark", label: "Mattermark", match: ["mattermark"], url: "https://api.mattermark.com/companies/?key={key}", auth: { kind: "in-url" }, authLabel: "?key=<key> query parameter", docs: "https://mattermark.com/", note: "Mattermark was acquired and its standalone API has been wound down; this is its documented legacy base URL and auth scheme, and the endpoint may no longer respond." },
    { slug: "melissa", label: "Melissa", match: ["melissa"], url: "https://globaladdress.melissadata.net/v3/WEB/GlobalAddress/doGlobalAddress?id={key}&a1=22382%20Avenida%20Empresa&loc=Rancho%20Santa%20Margarita&admarea=CA&ctry=US&postal=92688&format=json", auth: { kind: "in-url" }, authLabel: "?id=<license key> query parameter", docs: "https://docs.melissa.com/cloud-api/global-address/", note: "Runs Melissa's documented sample Global Address lookup; may consume one transaction from your license." },
    { slug: "pipl", label: "Pipl", match: ["pipl"], url: "https://api.pipl.com/search/?key={key}&email=test@example.com", auth: { kind: "in-url" }, authLabel: "?key=<key> query parameter", docs: "https://docs.pipl.com/", note: "Runs a real Pipl search for test@example.com, which may consume API credits. Use a test key if available." },
];

function presetForToolName(toolName: string): string {
    const clean = toolName.toLowerCase();
    // Longest match wins so e.g. "people data labs" beats a shorter substring.
    let best: ProviderPreset | null = null;
    let bestLen = 0;
    for (const preset of API_KEY_PRESETS) {
        for (const m of preset.match) {
            if (clean.includes(m) && m.length > bestLen) {
                best = preset;
                bestLen = m.length;
            }
        }
    }
    return best ? best.slug : "custom";
}

export default function ApiKeyTester({ toolName = "OpenAI API Key" }: { toolName?: string }) {
    const [apiKey, setApiKey] = useState("");
    const [platform, setPlatform] = useState<string>(() => presetForToolName(toolName));
    const [extra, setExtra] = useState("");
    const [customUrl, setCustomUrl] = useState("");
    const [customMethod, setCustomMethod] = useState("GET");
    const [status, setStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
    const [message, setMessage] = useState("");
    const [statusCode, setStatusCode] = useState<number | null>(null);

    const preset = API_KEY_PRESETS.find((p) => p.slug === platform) ?? null;

    const handleTest = async () => {
        if (preset && preset.auth.kind === "none") {
            setStatus("error");
            setStatusCode(null);
            setMessage(
                `${preset.label} cannot be tested with a single pasted key — ${preset.authLabel}. See the note and docs link above; do not paste account passwords or secret keys into any website.`
            );
            return;
        }
        if (!apiKey.trim()) {
            setStatus("error");
            setMessage("Please enter an API Key string to check.");
            return;
        }
        if (preset?.extraLabel && !extra.trim()) {
            setStatus("error");
            setMessage(`Please enter your ${preset.extraLabel} — ${preset.label}'s endpoint needs it.`);
            return;
        }

        setStatus("testing");
        setStatusCode(null);
        setMessage("");

        let targetUrl = "";
        let method = "GET";
        const headers: Record<string, string> = {};

        if (preset) {
            targetUrl = preset.url
                .replace("{key}", encodeURIComponent(apiKey.trim()))
                .replace("{extra}", encodeURIComponent(extra.trim()));
            method = preset.method ?? "GET";
            Object.assign(headers, preset.extraHeaders ?? {});
            const key = apiKey.trim();
            switch (preset.auth.kind) {
                case "bearer":
                    headers["Authorization"] = `Bearer ${key}`;
                    break;
                case "header":
                    headers[preset.auth.name] = `${preset.auth.prefix ?? ""}${key}`;
                    break;
                case "basic-key-user":
                    // Mailgun is the one provider whose Basic username is the
                    // literal "api" with the key as password.
                    headers["Authorization"] =
                        preset.slug === "mailgun"
                            ? `Basic ${btoa(`api:${key}`)}`
                            : `Basic ${btoa(`${key}:${preset.auth.password}`)}`;
                    break;
                case "basic-extra-user":
                    headers["Authorization"] = `Basic ${btoa(`${extra.trim()}:${key}`)}`;
                    break;
                case "basic-raw":
                    headers["Authorization"] = `Basic ${btoa(key)}`;
                    break;
                case "in-url":
                case "none":
                    break;
            }
        } else {
            targetUrl = customUrl.trim();
            method = customMethod;
            headers["Authorization"] = `Bearer ${apiKey.trim()}`;
        }

        if (!targetUrl) {
            setStatus("error");
            setMessage("Please specify a valid test endpoint URL.");
            return;
        }

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000);

            const res = await fetch(targetUrl, {
                method,
                headers,
                body: method === "POST" ? "{}" : undefined,
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            setStatusCode(res.status);

            if (res.status === 200 || res.status === 201) {
                setStatus("success");
                setMessage(`✓ Success! The API Key is valid and authorized (HTTP ${res.status}).`);
            } else if ((res.status === 400 || res.status === 404 || res.status === 422) && preset?.note) {
                const text = await res.text();
                setStatus("error");
                setMessage(
                    `HTTP ${res.status} — for ${preset.label} this can mean the key was accepted but the endpoint needs parameters (see the preset note above). A rejected key normally returns 401/403. Response: ${text.substring(0, 160) || "No details provided"}`
                );
            } else {
                const text = await res.text();
                setStatus("error");
                setMessage(`✗ Authorization failed (HTTP ${res.status}). API Endpoint response: ${text.substring(0, 160) || "No details provided"}`);
            }
        } catch (err: any) {
            console.error(err);
            setStatus("error");

            if (err.name === "AbortError") {
                setMessage("✗ Connection timeout. The server didn't respond in time.");
            } else {
                setMessage(`✗ Request failed: ${err.message}. Note: Browser-based tests may trigger CORS blocks if the endpoint doesn't allow cross-origin requests — a CORS failure does not prove the key is invalid.`);
            }
        }
    };

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            {/* Privacy Badge */}
            <div className="flex items-center gap-2 p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 text-xs font-semibold shadow-sm backdrop-blur-sm">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                <span>🔒 Your key is sent directly from your browser to that provider&apos;s API to validate it. SopKit does not receive or store it. Use a restricted or test key, and rotate it after testing.</span>
            </div>

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card/20 p-6 border border-border/40 backdrop-blur-sm rounded-2xl">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 text-primary rounded-xl">
                        <KeyRound className="h-6 w-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">API Key Tester &amp; Diagnostics</h2>
                        <p className="text-xs text-muted-foreground">Test developer API keys with a direct request from your browser to the provider&apos;s API. Use a restricted or test key and rotate it after testing.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                {/* Form Inputs Panel */}
                <div className="lg:col-span-3 space-y-6">
                    <Card className="p-6 border border-border/40 bg-card/25 backdrop-blur-sm rounded-2xl space-y-5 shadow-sm text-xs font-semibold">
                        <h3 className="font-bold text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-1.5 border-b border-border/10 pb-2">
                            <Settings className="w-3.5 h-3.5" /> API Key Target Parameters
                        </h3>

                        <div className="space-y-3.5">
                            <div className="space-y-1.5">
                                <Label htmlFor="platform-select" className="text-[10px] font-bold text-muted-foreground uppercase">Target Provider</Label>
                                <select
                                    id="platform-select"
                                    value={platform}
                                    onChange={(e) => setPlatform(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg border border-border/35 bg-background text-xs"
                                >
                                    {API_KEY_PRESETS.map((p) => (
                                        <option key={p.slug} value={p.slug}>{p.label}</option>
                                    ))}
                                    <option value="custom">Custom Endpoint Address</option>
                                </select>
                            </div>

                            {preset && (
                                <div className="space-y-1.5 rounded-lg border border-border/20 bg-background/40 p-3 text-[11px] leading-relaxed">
                                    <p>
                                        <span className="font-bold uppercase text-muted-foreground">Endpoint: </span>
                                        <span className="font-mono break-all">{preset.method ?? "GET"} {preset.url}</span>
                                    </p>
                                    <p>
                                        <span className="font-bold uppercase text-muted-foreground">Auth: </span>
                                        {preset.authLabel}
                                    </p>
                                    {preset.note && <p className="text-muted-foreground">{preset.note}</p>}
                                    <a
                                        href={preset.docs}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
                                    >
                                        {preset.label} API docs <ExternalLink className="h-3 w-3" />
                                    </a>
                                </div>
                            )}

                            {preset?.extraLabel && (
                                <div className="space-y-1.5">
                                    <Label htmlFor="extra-input" className="text-[10px] font-bold text-muted-foreground uppercase">{preset.extraLabel}</Label>
                                    <Input
                                        id="extra-input"
                                        type="text"
                                        value={extra}
                                        onChange={(e) => setExtra(e.target.value)}
                                        className="h-9 text-xs border-border/30 bg-background/50 font-mono"
                                        placeholder={preset.extraPlaceholder}
                                    />
                                </div>
                            )}

                            {platform === "custom" && (
                                <div className="grid grid-cols-4 gap-3">
                                    <div className="col-span-1 space-y-1.5">
                                        <Label htmlFor="custom-method" className="text-[10px] font-bold text-muted-foreground uppercase">Method</Label>
                                        <select
                                            id="custom-method"
                                            value={customMethod}
                                            onChange={(e) => setCustomMethod(e.target.value)}
                                            className="w-full h-9 px-2 rounded-lg border border-border/35 bg-background text-xs"
                                        >
                                            <option value="GET">GET</option>
                                            <option value="POST">POST</option>
                                        </select>
                                    </div>
                                    <div className="col-span-3 space-y-1.5">
                                        <Label htmlFor="custom-url" className="text-[10px] font-bold text-muted-foreground uppercase">Endpoint URL</Label>
                                        <Input
                                            id="custom-url"
                                            type="text"
                                            value={customUrl}
                                            onChange={(e) => setCustomUrl(e.target.value)}
                                            className="h-9 text-xs border-border/30 bg-background/50 font-mono"
                                            placeholder="https://api.example.com/v1/user"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="space-y-1.5">
                                <Label htmlFor="key-input" className="text-[10px] font-bold text-muted-foreground uppercase">API Key / Token Value</Label>
                                <Input
                                    id="key-input"
                                    type="password"
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                    className="h-9 text-xs border-border/30 bg-background/50 font-mono"
                                    placeholder={platform === "openai" ? "sk-..." : "Paste key string..."}
                                />
                            </div>
                        </div>

                        <Button
                            disabled={status === "testing"}
                            onClick={handleTest}
                            className="w-full bg-primary hover:bg-primary/95 text-xs font-bold text-white shadow-md shadow-primary/10 mt-2 h-10"
                        >
                            {status === "testing" ? (
                                <><Loader2 className="mr-2 h-4 w-4 animate-spin text-white" /> Sending test request...</>
                            ) : (
                                <><Globe className="mr-2 h-4 w-4" /> Run Connection Diagnostics</>
                            )}
                        </Button>
                    </Card>
                </div>

                {/* Status Result Panel */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="p-6 border border-border/40 bg-card/25 backdrop-blur-sm rounded-2xl space-y-4 shadow-sm min-h-[220px] flex flex-col justify-between">
                        <div>
                            <h3 className="font-bold text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-1.5 border-b border-border/10 pb-2">
                                <Terminal className="w-3.5 h-3.5" /> Diagnostic Console
                            </h3>

                            <div className="mt-4 space-y-4">
                                {status === "idle" && (
                                    <div className="flex flex-col items-center justify-center p-6 text-center text-muted-foreground border border-dashed border-border/20 rounded-xl bg-background/30">
                                        <KeyRound className="w-8 h-8 text-muted-foreground/45 mb-2" />
                                        <p className="text-[10px] font-bold uppercase">Console Inactive</p>
                                        <p className="text-[9px] text-muted-foreground/80 mt-1 max-w-[160px] leading-relaxed">Submit parameters to initiate API diagnostics.</p>
                                    </div>
                                )}

                                {status === "testing" && (
                                    <div className="flex flex-col items-center justify-center p-6 text-center text-primary border border-primary/10 rounded-xl bg-primary/5 animate-pulse">
                                        <Loader2 className="w-8 h-8 animate-spin mb-2" />
                                        <p className="text-[10px] font-bold uppercase">Connecting...</p>
                                    </div>
                                )}

                                {status === "success" && (
                                    <div className="p-4 border border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-start gap-2.5">
                                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                                        <div className="space-y-1">
                                            <span className="text-[10px] font-bold uppercase block">Valid API Key</span>
                                            <p className="text-[11px] font-mono leading-relaxed">{message}</p>
                                        </div>
                                    </div>
                                )}

                                {status === "error" && (
                                    <div className="p-4 border border-destructive/20 bg-destructive/5 text-destructive rounded-xl flex items-start gap-2.5">
                                        <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                                        <div className="space-y-1">
                                            <span className="text-[10px] font-bold uppercase block">Connection Failed</span>
                                            <p className="text-[11px] font-mono leading-relaxed">{message}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {statusCode !== null && (
                            <div className="text-[10px] font-bold text-muted-foreground font-mono text-right mt-2 border-t border-border/10 pt-2">
                                HTTP STATUS CODE: <span className={statusCode === 200 ? "text-emerald-500" : "text-destructive"}>{statusCode}</span>
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
}
