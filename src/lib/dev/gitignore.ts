/**
 * .gitignore sections. Patterns are taken from the CC0-licensed templates at
 * github.com/github/gitignore, shortened to the entries a project of that kind
 * meets in practice.
 */

export interface IgnoreRule {
	pattern: string;
	/** Comment written above the pattern. Following rules without one belong to the same comment. */
	about?: string;
}
export interface IgnoreTemplate {
	id: string;
	name: string;
	group: "Stack" | "Editor" | "Operating system" | "Always useful";
	rules: IgnoreRule[];
}

const rules = (source: string): IgnoreRule[] => {
	const result: IgnoreRule[] = [];
	let about: string | undefined;
	for (const line of source.trim().split("\n")) {
		if (line.startsWith("# ")) about = line.slice(2);
		else {
			result.push({ pattern: line, about });
			about = undefined;
		}
	}
	return result;
};

export const IGNORE_TEMPLATES: IgnoreTemplate[] = [
	{
		id: "node",
		name: "Node.js",
		group: "Stack",
		rules: rules(`
# Installed packages
node_modules/
# Build output and coverage
dist/
coverage/
.nyc_output/
# Package manager logs and caches
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.pnpm-debug.log*
.npm/
.pnpm-store/
# Yarn Berry keeps its releases, patches and plugins in the repository
.pnp.*
.yarn/*
!.yarn/patches
!.yarn/plugins
!.yarn/releases
!.yarn/sdks
!.yarn/versions
# Tool caches
.eslintcache
.stylelintcache
*.tsbuildinfo
.turbo/
.vite/
# Archives made by npm pack
*.tgz`),
	},
	{
		id: "nextjs",
		name: "Next.js",
		group: "Stack",
		rules: rules(`
# Next.js build and static export
.next/
/out/
/build/
# Generated on every build
next-env.d.ts
# Vercel project link
.vercel`),
	},
	{
		id: "python",
		name: "Python",
		group: "Stack",
		rules: rules(`
# Compiled files
__pycache__/
*.py[cod]
# Virtual environments
.venv/
venv/
env/
# Packaging
build/
dist/
*.egg-info/
.eggs/
wheels/
# Tests, types and linters
.pytest_cache/
.coverage
.coverage.*
htmlcov/
.tox/
.nox/
.mypy_cache/
.ruff_cache/
# Notebook checkpoints
.ipynb_checkpoints
# Django local files
local_settings.py
db.sqlite3
db.sqlite3-journal`),
	},
	{
		id: "go",
		name: "Go",
		group: "Stack",
		rules: rules(`
# Test binaries and coverage
*.test
*.out
*.coverprofile
# Programs and libraries
*.exe
*.dll
*.so
*.dylib
# Local workspace
go.work
go.work.sum`),
	},
	{
		id: "rust",
		name: "Rust",
		group: "Stack",
		rules: rules(`
# Cargo build output
target/
# rustfmt backups
**/*.rs.bk
# Debug symbols from MSVC builds
*.pdb
# Compiler crash reports
rustc-ice-*.txt`),
	},
	{
		id: "java",
		name: "Java (Maven, Gradle)",
		group: "Stack",
		rules: rules(`
# Compiled classes and packages
*.class
*.jar
*.war
*.ear
# Maven
target/
dependency-reduced-pom.xml
# Gradle
.gradle/
**/build/
!**/src/**/build/
# Keep the Gradle and Maven wrappers, so others can build
!gradle-wrapper.jar
!maven-wrapper.jar
# JVM crash logs
hs_err_pid*
replay_pid*`),
	},
	{
		id: "cpp",
		name: "C and C++ (CMake)",
		group: "Stack",
		rules: rules(`
# Object files and libraries
*.o
*.obj
*.a
*.lib
*.so
*.dylib
*.dll
# Programs
*.exe
*.out
# CMake
build/
cmake-build-*/
CMakeFiles/
CMakeCache.txt
cmake_install.cmake
compile_commands.json
# vcpkg
vcpkg_installed/`),
	},
	{
		id: "dotnet",
		name: ".NET and Visual Studio",
		group: "Stack",
		rules: rules(`
# Build output
[Bb]in/
[Oo]bj/
# Visual Studio settings for one person
.vs/
*.suo
*.user
*.userosscache
*.sln.docstates
# Test results
[Tt]est[Rr]esult*/
# NuGet
*.nupkg
*.snupkg`),
	},
	{
		id: "flutter",
		name: "Flutter and Dart",
		group: "Stack",
		rules: rules(`
# Dart and Flutter tooling
.dart_tool/
.flutter-plugins
.flutter-plugins-dependencies
.pub-cache/
.pub/
/build/
# Android signing and machine settings
**/android/key.properties
**/android/local.properties
*.jks
*.keystore`),
	},
	{
		id: "terraform",
		name: "Terraform",
		group: "Stack",
		rules: rules(`
# Downloaded providers and modules
.terraform/
# State holds secrets in plain text; keep it in a remote backend
*.tfstate
*.tfstate.*
crash.log
crash.*.log
# Variable files often hold secrets
*.tfvars
*.tfvars.json
# Local overrides
override.tf
override.tf.json
*_override.tf
*_override.tf.json`),
	},
	{
		id: "vscode",
		name: "VS Code",
		group: "Editor",
		rules: rules(`
# Ignore personal VS Code settings, keep the files a team shares
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
!.vscode/*.code-snippets
*.vsix`),
	},
	{
		id: "jetbrains",
		name: "JetBrains IDEs",
		group: "Editor",
		rules: rules(`
# All JetBrains project settings
.idea/
*.iml
*.iws
*.ipr`),
	},
	{
		id: "vim",
		name: "Vim",
		group: "Editor",
		rules: rules(`
# Swap, session and undo files
[._]*.s[a-v][a-z]
[._]*.sw[a-p]
Session.vim
.netrwhist
*~`),
	},
	{
		id: "macos",
		name: "macOS",
		group: "Operating system",
		rules: rules(`
# Finder and Spotlight
.DS_Store
.AppleDouble
.LSOverride
._*
.Spotlight-V100
.Trashes`),
	},
	{
		id: "windows",
		name: "Windows",
		group: "Operating system",
		rules: rules(`
# Explorer
Thumbs.db
ehthumbs.db
[Dd]esktop.ini
$RECYCLE.BIN/
*.lnk`),
	},
	{
		id: "linux",
		name: "Linux",
		group: "Operating system",
		rules: rules(`
# Editor backups, trash and leftover handles
*~
.directory
.Trash-*
.nfs*
.fuse_hidden*
nohup.out`),
	},
	{
		id: "secrets",
		name: "Secrets and .env files",
		group: "Always useful",
		rules: rules(`
# Environment files, except the example that documents them
.env
.env.*
!.env.example
# Private keys
*.pem
*.key
*.p12
*.pfx`),
	},
	{
		id: "logs",
		name: "Logs and temporary files",
		group: "Always useful",
		rules: rules(`
# Logs and temporary files
*.log
logs/
*.tmp
*.bak`),
	},
];

/** Combine sections. A pattern that an earlier section already has is left out of later ones. */
export function buildGitignore(ids: string[], extra = ""): { text: string; patterns: number; duplicates: number } {
	const seen = new Set<string>();
	let duplicates = 0;
	const sections: string[] = [];
	for (const template of IGNORE_TEMPLATES.filter(({ id }) => ids.includes(id))) {
		const lines = [`##### ${template.name} #####`];
		let about: string | undefined;
		for (const rule of template.rules) {
			about = rule.about ?? about;
			if (seen.has(rule.pattern)) {
				duplicates++;
				continue;
			}
			seen.add(rule.pattern);
			if (about) {
				lines.push(`# ${about}`);
				about = undefined;
			}
			lines.push(rule.pattern);
		}
		if (lines.length > 1) sections.push(lines.join("\n"));
	}
	const own = extra.split(/\r?\n/).map((line) => line.trimEnd()).filter((line) => line.trim());
	if (own.length) sections.push(["##### This project #####", ...own].join("\n"));
	const added = own.filter((line) => !line.startsWith("#")).length;
	return { text: sections.length ? `${sections.join("\n\n")}\n` : "", patterns: seen.size + added, duplicates };
}
