// Browser-only no-op stub for optional Node built-ins (fs, path, os, module, child_process)
// referenced inside conditional server guards of universal packages such as quicktype-core or sql.js.

const noop = () => undefined;
const noopFalse = () => false;
const noopStr = () => "";
const noopList = () => [];
const noopStat = () => ({ isSymbolicLink: noopFalse, isFile: noopFalse, isDirectory: noopFalse, size: 0 });

export const readFileSync = noopStr;
export const writeFileSync = noop;
export const readFile = noop;
export const existsSync = noopFalse;
export const lstatSync = noopStat;
export const statSync = noopStat;
export const readlinkSync = noopStr;
export const readdirSync = noopList;
export const createReadStream = () => null;
export const promises = {
	readFile: async () => "",
	stat: async () => noopStat(),
	readdir: async () => [],
};

export const sep = "/";
export const join = (...parts: string[]) => parts.filter(Boolean).join("/");
export const resolve = (...parts: string[]) => parts.filter(Boolean).join("/");
export const dirname = (p = "") => p.split("/").slice(0, -1).join("/");
export const basename = (p = "") => p.split("/").pop() || "";
export const extname = (p = "") => {
	const base = basename(p);
	const idx = base.lastIndexOf(".");
	return idx > 0 ? base.slice(idx) : "";
};
export const isAbsolute = (p = "") => p.startsWith("/");
export const posix = { sep, join, resolve, dirname, basename, extname, isAbsolute };

export const platform = () => "browser";
export const tmpdir = () => "/tmp";
export const homedir = () => "/";
export const createRequire = () => () => ({});
export const execSync = noopStr;
export const spawn = noop;

const emptyNodeShim = {
	readFileSync,
	writeFileSync,
	readFile,
	existsSync,
	lstatSync,
	statSync,
	readlinkSync,
	readdirSync,
	createReadStream,
	promises,
	sep,
	join,
	resolve,
	dirname,
	basename,
	extname,
	isAbsolute,
	posix,
	platform,
	tmpdir,
	homedir,
	createRequire,
	execSync,
	spawn,
};

export default emptyNodeShim;
