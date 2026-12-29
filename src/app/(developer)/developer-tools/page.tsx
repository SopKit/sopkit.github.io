import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { type HubGroupPlan, groupHubTools } from "@/components/seo/hub-groups";
import { generateToolMetadata } from "@/lib/seo";
import { getAllToolsByCategory } from "@/lib/tools";

const DESCRIPTION =
	"Format and check JSON, decode a token, test a regular expression, build a cron line or make a hash. Single-purpose pages for one quick look.";

export const metadata = generateToolMetadata({
	name: "Developer Tools",
	description: DESCRIPTION,
	route: "/developer-tools",
	category: "others",
});

const GROUPS: HubGroupPlan[] = [
	{
		heading: "JSON",
		blurb: "Read it, compare it, and turn it into code or a table.",
		routes: ["/json-formatter", "/json-diff-checker", "/json-minify", "/json-to-typescript", "/json-to-json-schema", "/json-code-generator", "/json-sort-keys", "/json-flatten", "/json-unflatten", "/json-escape", "/json-unescape", "/json-to-csv-converter", "/json-to-tsv-converter", "/json-to-text-converter", "/json-to-sql"],
	},
	{
		heading: "YAML, TOML, XML and CSV",
		blurb: "Between configuration files, tables and program data.",
		routes: ["/yaml-to-json-converter", "/json-to-yaml-converter", "/yaml-formatter", "/toml-to-json", "/json-to-toml", "/toml-formatter", "/toml-validator", "/env-file-converter", "/xml-formatter", "/xml-validator", "/xml-to-json-converter", "/json-to-xml-converter", "/xpath-tester", "/csv-to-json-converter", "/tsv-to-json-converter", "/csv-to-sql"],
	},
	{
		heading: "Format, shrink and run code",
		blurb: "Make somebody else's code readable, or yours smaller.",
		routes: ["/code-formatter", "/html-beautifier", "/css-beautifier", "/javascript-beautifier", "/sql-formatter", "/html-minifier", "/css-minifier", "/javascript-minifier", "/sql-minifier", "/javascript-obfuscator", "/javascript-deobfuscator", "/html-playground", "/css-playground", "/javascript-playground", "/javascript-notebook", "/code-to-image"],
	},
	{
		heading: "Time, patterns and commands",
		blurb: "The things nobody remembers.",
		routes: ["/regex-tester", "/regex-library", "/regex-escape", "/regex-splitter", "/crontab-generator", "/cron-next-run-calculator", "/timestamp-converter", "/chmod-calculator", "/git-commands", "/gitignore-generator", "/conventional-commit", "/git-branch-name", "/semver-calculator", "/semver-parser", "/ffmpeg-command-generator", "/sql-in-clause"],
	},
	{
		heading: "Tokens, hashes and IDs",
		blurb: "Use an expired or test token where you can.",
		routes: ["/jwt-decoder", "/jwt-generator", "/hash-generator", "/uuid-generator", "/ulid-generator", "/nanoid-generator", "/snowflake-id-decoder", "/base64-tool", "/base32-encoder"],
	},
	{
		heading: "HTTP and networks",
		blurb: "Requests, addresses and subnets.",
		routes: ["/http-client", "/curl-converter", "/curl-generator", "/fetch-generator", "/axios-generator", "/httpie-generator", "/http-status", "/http-headers-reference", "/mime-lookup", "/query-string-builder", "/query-string-parser", "/url-cleaner", "/url-normalizer", "/slug-generator", "/user-agent-parser", "/ip-subnet-calculator", "/cidr-splitter", "/ip-range-to-cidr", "/ip-converter", "/ipv6-calculator", "/mac-address-parser"],
	},
	{
		heading: "CSS",
		blurb: "Set it with sliders and copy the code.",
		routes: ["/css-gradient-generator", "/css-shadow-generator", "/css-border-radius-generator", "/css-glassmorphism-generator"],
	},
	{
		heading: "Number bases and character codes",
		blurb: "Binary, octal, decimal and hex, for numbers and for text.",
		routes: ["/decimal-to-binary-converter", "/binary-to-decimal-converter", "/decimal-to-hex-converter", "/hex-to-decimal-converter", "/binary-to-hex-converter", "/hex-to-binary-converter", "/decimal-to-octal-converter", "/octal-to-decimal-converter", "/binary-to-octal-converter", "/octal-to-binary-converter", "/octal-to-hex-converter", "/text-to-binary-converter", "/binary-to-text-converter", "/text-to-hex-converter", "/hex-to-text-converter", "/text-to-ascii-converter", "/ascii-to-text-converter", "/text-to-octal-converter", "/octal-to-text-converter", "/ascii-table", "/unicode-inspector", "/unicode-converter", "/code-point-converter", "/html-encoder", "/html-decoder", "/html-to-xml-entities"],
	},
	{
		heading: "API key testers",
		blurb: "Each one sends your key to the provider named in its title to see if it works. Use a restricted or test key.",
		routes: ["/api-key-tester", "/api-key-tester/"],
	},
];

export default function DeveloperHub() {
	const tools = getAllToolsByCategory("developer");

	return (
		<>
			<CollectionPageJsonLd groupKey="developer" name="Developer Tools" description={DESCRIPTION} />
			<HubPage
				title="Developer Tools — Format, Convert, Encode and Test"
				description="Single-purpose pages for one payload, one token or one expression. Paste, look, copy, close."
				route="/developer-tools"
				tools={tools}
				groups={groupHubTools(tools, GROUPS, "More developer tools")}
				badge="Developer tools"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="What leaves your browser">
					<HubParagraph>
						Formatting, conversion and decoding happen on your device. Two kinds of page do send something: an API key
						tester sends your key to its provider, and the HTTP client sends the request you wrote to the address you
						entered. Neither goes through a SopKit server.
					</HubParagraph>
				</HubProse>
				<HubProse title="When a command is better">
					<HubParagraph>
						For a file of a hundred megabytes, or a step you repeat, use jq for JSON, Prettier for code and openssl for
						hashes. A page like this is for the one quick look, on any computer, without looking up the options.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
