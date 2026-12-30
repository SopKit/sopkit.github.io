/**
 * @file src/features/tools/archetypes.ts
 * @description Centralized Tool Archetype system and Data Processing Governance.
 * Dictates workspace viewport widths, interaction models, and factual privacy disclosures.
 */

export type ToolArchetype =
  | "image-workspace"
  | "document-workspace"
  | "code-utility"
  | "calculator"
  | "generator"
  | "text-utility"
  | "seo-dashboard"
  | "batch-converter"
  | "default";

export type DataProcessingModel = "LOCAL" | "REMOTE" | "MIXED" | "NO_FILE_UPLOAD";

export interface DataProcessingInfo {
  type: DataProcessingModel;
  label: string;
  badgeText: string;
  description: string;
}

/**
 * Resolves the ideal interaction archetype based on tool characteristics.
 */
export function resolveToolArchetype(tool: {
  id?: string;
  category?: string;
  route?: string;
}): ToolArchetype {
  const id = (tool.id || "").toLowerCase();
  const category = (tool.category || "").toLowerCase();
  const route = (tool.route || "").toLowerCase();

  // 1. Image Workspace
  if (
    category.includes("image") ||
    id.includes("compress") ||
    id.includes("resiz") ||
    id.includes("crop") ||
    id.includes("photo") ||
    id.includes("enhancer") ||
    id.includes("passport") ||
    id.includes("background-remover")
  ) {
    if (id.includes("convert") && (id.includes("batch") || id.includes("to-"))) {
      return "batch-converter";
    }
    return "image-workspace";
  }

  // 2. Document & PDF Workspace
  if (
    category.includes("pdf") ||
    id.includes("pdf") ||
    id.includes("docx") ||
    id.includes("merge") ||
    id.includes("split-pdf")
  ) {
    return "document-workspace";
  }

  // 3. Code & Developer Input-Output Utility
  if (
    category.includes("developer") ||
    category.includes("code") ||
    id.includes("json") ||
    id.includes("xml") ||
    id.includes("jwt") ||
    id.includes("base64") ||
    id.includes("regex") ||
    id.includes("diff") ||
    id.includes("format") ||
    id.includes("minif") ||
    id.includes("obfuscat") ||
    id.includes("beautif") ||
    id.includes("sql") ||
    id.includes("hash")
  ) {
    return "code-utility";
  }

  // 4. Calculators
  if (
    category.includes("calculator") ||
    category.includes("finance") ||
    category.includes("money") ||
    id.includes("calc") ||
    id.includes("emi") ||
    id.includes("sip") ||
    id.includes("loan") ||
    id.includes("salary") ||
    id.includes("interest") ||
    id.includes("gpa") ||
    id.includes("bmi") ||
    id.includes("age")
  ) {
    return "calculator";
  }

  // 5. Generators
  if (
    category.includes("generator") ||
    id.includes("qr") ||
    id.includes("password") ||
    id.includes("uuid") ||
    id.includes("barcode") ||
    id.includes("lorem") ||
    id.includes("signature") ||
    id.includes("mock") ||
    id.includes("slug")
  ) {
    return "generator";
  }

  // 6. Text Utilities
  if (
    category.includes("text") ||
    id.includes("word-count") ||
    id.includes("case-converter") ||
    id.includes("markdown") ||
    id.includes("text-clean") ||
    id.includes("string")
  ) {
    return "text-utility";
  }

  // 7. SEO & Audit Dashboards
  if (
    category.includes("seo") ||
    id.includes("header") ||
    id.includes("redirect") ||
    id.includes("broken-link") ||
    id.includes("sitemap") ||
    id.includes("meta-tag") ||
    id.includes("speed") ||
    id.includes("whois") ||
    id.includes("dns")
  ) {
    return "seo-dashboard";
  }

  // 8. Batch Converters
  if (id.includes("batch") || id.includes("bulk") || (id.includes("to-") && category.includes("convert"))) {
    return "batch-converter";
  }

  return "default";
}

/**
 * Maps archetype to appropriate responsive workspace maximum width.
 */
export function getArchetypeWorkspaceClass(archetype: ToolArchetype): string {
  switch (archetype) {
    case "image-workspace":
      return "max-w-6xl";
    case "document-workspace":
      return "max-w-6xl";
    case "code-utility":
      return "max-w-6xl";
    case "calculator":
      return "max-w-4xl";
    case "generator":
      return "max-w-4xl";
    case "text-utility":
      return "max-w-5xl";
    case "seo-dashboard":
      return "max-w-6xl";
    case "batch-converter":
      return "max-w-5xl";
    case "default":
    default:
      return "max-w-4xl";
  }
}

/**
 * Tools that contact another computer. This is a privacy statement: each text names the host, what is
 * sent to it and when. tests/unit/data-processing-badge.test.ts compares it with the network calls in the
 * code, so a new fetch() without an entry here fails the test. Button names in "quotes" are checked too.
 */
const NETWORK_TOOLS: Record<string, DataProcessingInfo> = {
  "currency-converter": {
    type: "NO_FILE_UPLOAD",
    label: "Downloads a public rate list",
    badgeText: "Gets Rates When You Ask",
    description:
      "\"Get the latest rates\" downloads one public list from api.frankfurter.dev. Your amount and currencies are not sent. The conversion runs in your browser.",
  },
  "ip-address-lookup": {
    type: "NO_FILE_UPLOAD",
    label: "Asks a lookup service",
    badgeText: "Asks ipapi.co",
    description:
      "When you press a lookup button, the address goes to ipapi.co, which also sees your own IP address. Private addresses such as 192.168.1.1 are not sent.",
  },
  "what-is-my-ip-address": {
    type: "NO_FILE_UPLOAD",
    label: "Asks a lookup service",
    badgeText: "Asks ipify.org",
    description:
      "As soon as it opens, this page asks api.ipify.org for your public IPv4 address and api6.ipify.org for your IPv6 address. A website can only learn them from a server that you contact.",
  },
  "internet-speed-test": {
    type: "NO_FILE_UPLOAD",
    label: "Transfers test data",
    badgeText: "Tests With Cloudflare",
    description:
      "\"Start test\" downloads and uploads random test data through speed.cloudflare.com, which sees your IP address. None of your files are sent.",
  },
  "dns-records-checker": {
    type: "NO_FILE_UPLOAD",
    label: "Asks a public DNS resolver",
    badgeText: "Sends the Domain to DNS",
    description:
      "\"Look up\" sends the domain name to the resolver you choose: Google (dns.google) or Cloudflare (cloudflare-dns.com).",
  },
  "email-validator": {
    type: "NO_FILE_UPLOAD",
    label: "Asks a public DNS resolver",
    badgeText: "Sends the Domain to DNS",
    description:
      "\"Validate\" asks Google (dns.google) for the mail servers of the domain. Only the part after the @ is sent, not the full address.",
  },
  "email-deliverability-checker": {
    type: "NO_FILE_UPLOAD",
    label: "Asks a public DNS resolver",
    badgeText: "Sends the Domain to DNS",
    description:
      "\"Check Deliverability\" sends the domain name to Google (dns.google) to read its SPF, DKIM and DMARC records.",
  },
  "meta-tag-checker": {
    type: "NO_FILE_UPLOAD",
    label: "Our server opens the page",
    badgeText: "Sends the Page Address",
    description:
      "With \"Live address\", the address goes to SopKit's server (sopkit-api.craftlayer.store), which opens the page and returns its tags. HTML that you paste stays in your browser.",
  },
  "security-headers-checker": {
    type: "NO_FILE_UPLOAD",
    label: "Our server opens the page",
    badgeText: "Sends the Page Address",
    description:
      "\"Check Headers\" sends the address to SopKit's server (sopkit-api.craftlayer.store), which opens the page and returns its response headers. Headers that you paste stay in your browser.",
  },
  "ssl-certificate-checker": {
    type: "NO_FILE_UPLOAD",
    label: "Our server contacts the site",
    badgeText: "Sends the Domain Name",
    description:
      "\"Check SSL\" sends the domain name to SopKit's server (sopkit-api.craftlayer.store), which connects to the site and reads its certificate.",
  },
  "domain-reputation-checker": {
    type: "NO_FILE_UPLOAD",
    label: "Two servers look up the domain",
    badgeText: "Sends the Domain Name",
    description:
      "\"Check Domain\" sends the domain name to SopKit's server (sopkit-api.craftlayer.store), which looks it up, and to Cloudflare's malware filter (security.cloudflare-dns.com).",
  },
  "phishing-url-checker": {
    type: "NO_FILE_UPLOAD",
    label: "Reads the link, can ask a list",
    badgeText: "Local, Optional DNS Check",
    description:
      "The link is read in your browser and never opened. \"Check Malware List\" sends only its host name to Cloudflare's malware filter (security.cloudflare-dns.com).",
  },
  "youtube-thumbnail-downloader": {
    type: "NO_FILE_UPLOAD",
    label: "Loads pictures from YouTube",
    badgeText: "Loads From YouTube",
    description:
      "\"Get Thumbnails\" loads the pictures from YouTube's image server (img.youtube.com). Nothing goes to SopKit.",
  },
  "youtube-embed-code-generator": {
    type: "NO_FILE_UPLOAD",
    label: "Shows a YouTube player",
    badgeText: "Preview From YouTube",
    description:
      "The code is written in your browser. Only \"Show the player\" contacts YouTube: the player loads from www.youtube-nocookie.com, or from www.youtube.com if you turn privacy mode off.",
  },
  "text-to-handwriting": {
    type: "NO_FILE_UPLOAD",
    label: "Loads fonts from Google",
    badgeText: "Local, Fonts From Google",
    description:
      "Your text stays in your browser. The handwriting fonts load from Google (fonts.googleapis.com and fonts.gstatic.com) when the page opens.",
  },
  "data-breach-checker": {
    type: "MIXED",
    label: "Asks two breach lists",
    badgeText: "Sends Email or Hash Part",
    description:
      "\"Check Password\" sends only the first 5 characters of the password's SHA-1 hash to api.pwnedpasswords.com, never the password. \"Check Email\" sends the email address to api.xposedornot.com.",
  },
  "text-to-speech": {
    type: "MIXED",
    label: "Local after a model download",
    badgeText: "Local, Downloads a Model",
    description:
      "\"Download and prepare\" gets a voice model from huggingface.co and cdn.jsdelivr.net. It then runs on your device. In \"Read aloud now\", voices marked online are services of your browser and get the text.",
  },
  "speech-to-text": {
    type: "MIXED",
    label: "Local after a model download",
    badgeText: "Local, Downloads a Model",
    description:
      "\"Download and prepare\" gets the speech model from huggingface.co and cdn.jsdelivr.net. The model then runs on your device, and your recording is not sent.",
  },
  "ai-image-generator": {
    type: "REMOTE",
    label: "Made by an outside service",
    badgeText: "Sends Your Prompt",
    description:
      "\"Make the picture\" sends your prompt to Pollinations (image.pollinations.ai), which makes the picture. Do not enter private information.",
  },
  "terabox-downloader": {
    type: "REMOTE",
    label: "Played by an outside service",
    badgeText: "Sends the Link ID",
    description:
      "\"Watch\" opens a player from terabox.beer, an outside service that receives the ID in your link. SopKit does not receive the link or the video.",
  },
  "http-client": {
    type: "REMOTE",
    label: "Sends the request you write",
    badgeText: "Sends to Your Address",
    description:
      "With \"Send this request to the URL above\" on, your browser sends the request straight to the address you typed, not through SopKit. With it off, nothing is sent.",
  },
};

const API_KEY_TEST: DataProcessingInfo = {
  type: "REMOTE",
  label: "Sends your key to the provider",
  badgeText: "Sends Key to Provider",
  description:
    "\"Run Connection Diagnostics\" sends the key from your browser straight to the provider's API address shown on the page, not to SopKit. Nothing is sent for providers that cannot be tested with one key.",
};

const MARKDOWN_PICTURES =
  "Your text stays in your browser. Pictures that it names by a web address load from there only if you turn on \"Load pictures from the web\".";

/** Tools that run in the browser but whose general description would leave something out. */
const LOCAL_NOTES: Record<string, string> = {
  "email-preview-generator":
    "Your email code stays in your browser. Its remote pictures load from the addresses in the email only if you turn on \"Load remote pictures\", and their servers can see that.",
  "markdown-to-html": MARKDOWN_PICTURES,
  "markdown-to-pdf": MARKDOWN_PICTURES,
  "online-markdown-editor": MARKDOWN_PICTURES,
  "nato-phonetic-alphabet":
    "This tool processes your text in your browser. \"Read aloud\" uses your browser's own voices, and some of those are online services of the browser maker.",
  "javascript-notebook":
    "Your code runs in your browser and is not sent to SopKit. It contacts other servers only if the code itself does, for example with fetch().",
};

/** Reads a table by tool id. An id such as "constructor" must not find something else. */
const own = <T>(table: Record<string, T>, id: string): T | undefined =>
  Object.prototype.hasOwnProperty.call(table, id) ? table[id] : undefined;

/**
 * Says where a tool's input goes. The category says nothing about that (most SEO, AI and YouTube tools
 * never use the network), so only the tools listed above get another badge than "Runs in Your Browser".
 */
export function resolveDataProcessing(tool: {
  id?: string;
  category?: string;
  executionType?: string;
}): DataProcessingInfo {
  const id = (tool.id || "").toLowerCase();
  const execType = (tool.executionType || "").toLowerCase();

  const network = own(NETWORK_TOOLS, id);
  if (network) return network;
  if (id.endsWith("api-key-tester")) return API_KEY_TEST;

  // The registry says that the tool needs a server, but nobody has described which one yet.
  if (execType === "external" || execType === "server" || execType === "hybrid") {
    return {
      type: "REMOTE",
      label: "Uses an outside service",
      badgeText: "Sends Your Input",
      description: "Your input is sent to an outside service to produce the result. See the tool description for which service is used.",
    };
  }

  return {
    type: "LOCAL",
    label: "Runs on your device",
    badgeText: "Runs in Your Browser",
    description:
      own(LOCAL_NOTES, id) ??
      "This tool processes your input in your browser. It does not send your text or files to SopKit or to any other server.",
  };
}

/** Ids with their own network statement, for the test that compares them with the code. */
export const NETWORK_TOOL_IDS: readonly string[] = Object.keys(NETWORK_TOOLS);
