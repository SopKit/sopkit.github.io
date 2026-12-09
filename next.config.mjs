/** @type {import('next').NextConfig} */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const toolsPath = path.join(__dirname, "src", "constants", "tools.json");
const toolsData = JSON.parse(fs.readFileSync(toolsPath, "utf8"));

const nextConfig = {
	reactStrictMode: true,
	basePath: "",

	// TypeScript configuration
	typescript: {
		ignoreBuildErrors: false,
	},

	// Strips console logs in production to shrink package sizes and speed up loads
	compiler: {
		removeConsole: process.env.NODE_ENV === "production",
	},

	// Advanced image optimization
	images: {
		unoptimized: true,
	},

	// Performance optimizations
	experimental: {
		optimizeCss: true,
		webpackMemoryOptimizations: true,
		turbopackClientSideNestedAsyncChunking: false,
		optimizePackageImports: [
			"lucide-react",
			"@radix-ui/react-accordion",
			"@radix-ui/react-avatar",
			"@radix-ui/react-checkbox",
			"@radix-ui/react-collapsible",
			"@radix-ui/react-dialog",
			"@radix-ui/react-dropdown-menu",
			"@radix-ui/react-label",
			"@radix-ui/react-progress",
			"@radix-ui/react-radio-group",
			"@radix-ui/react-select",
			"@radix-ui/react-separator",
			"@radix-ui/react-slider",
			"@radix-ui/react-slot",
			"@radix-ui/react-switch",
			"@radix-ui/react-tabs",
			"@radix-ui/react-tooltip",
			"@stackframe/stack",
			"sonner",
			"next-themes",
		],
		webVitalsAttribution: ["CLS", "LCP", "INP", "FCP", "TTFB"],
	},

	// Bundle dependencies for pages router
	bundlePagesRouterDependencies: true,

	// Output configuration for static export (GitHub Pages)
	output: "export",

	// Compression and security
	compress: true,
	poweredByHeader: false,
	generateEtags: false,

	// SEO and crawling optimizations
	trailingSlash: true,

	// Turbopack configuration (browser fallbacks for universal deps like quicktype-core/sql.js)
	turbopack: {
		resolveAlias: {
			fs: { browser: "./src/lib/shims/empty-node.ts" },
			"node:fs": { browser: "./src/lib/shims/empty-node.ts" },
			"node:fs/promises": { browser: "./src/lib/shims/empty-node.ts" },
			path: { browser: "./src/lib/shims/empty-node.ts" },
			"node:path": { browser: "./src/lib/shims/empty-node.ts" },
			module: { browser: "./src/lib/shims/empty-node.ts" },
			"node:module": { browser: "./src/lib/shims/empty-node.ts" },
			child_process: { browser: "./src/lib/shims/empty-node.ts" },
			"node:child_process": { browser: "./src/lib/shims/empty-node.ts" },
			os: { browser: "./src/lib/shims/empty-node.ts" },
			"node:os": { browser: "./src/lib/shims/empty-node.ts" },
			"node:https": { browser: "./src/lib/shims/empty-node.ts" },
			"node:url": { browser: "./src/lib/shims/empty-node.ts" },
			"node:process": { browser: "./src/lib/shims/empty-node.ts" },
		},
	},

	// Webpack optimizations
	webpack: (config, { dev, isServer, webpack }) => {
		// Production optimizations
		if (!dev) {
			config.optimization.sideEffects = true;
			config.optimization.usedExports = true;
		}

		// Bundle analysis in development
		if (dev) {
			config.watchOptions = {
				poll: 1000,
				aggregateTimeout: 300,
			};
		}

		// Fix for Stack framework cookie dependency and universal node:* browser fallbacks
		config.externals = config.externals || [];
		if (!isServer) {
			config.plugins.push(
				new webpack.NormalModuleReplacementPlugin(/^node:/, (resource) => {
					resource.request = resource.request.replace(/^node:/, "");
				}),
			);
			config.resolve.fallback = {
				...config.resolve.fallback,
				cookie: false,
				crypto: false,
				stream: false,
				util: false,
				fs: false,
				"fs/promises": false,
				path: false,
				module: false,
				child_process: false,
				os: false,
				https: false,
				http: false,
				url: false,
				process: false,
			};
		}

		return config;
	},
};

export default nextConfig;
