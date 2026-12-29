import { describe, expect, test } from "bun:test";
import { bareDomain, domainRules, httpsRules, pageRules, wwwRules } from "@/lib/seo-tools/redirect-rules";

describe("htaccess-redirect-generator", () => {
	test("one page: the exact path only, so /about does not catch /about/team", () => {
		const { rules, problems } = pageRules("/about /company", "301", false);
		expect(problems).toEqual([]);
		const pattern = new RegExp(rules.match(/^RedirectMatch 301 "([^"]+)" "\/company"$/)?.[1] ?? "never");
		expect(pattern.test("/about")).toBe(true);
		expect(pattern.test("/about/")).toBe(true);
		expect(pattern.test("/about/team")).toBe(false);
		expect(pattern.test("/about-us")).toBe(false);
	});
	test("dots in a file name are literal", () => {
		const { rules } = pageRules("/old.html /new", "301", false);
		const pattern = new RegExp(rules.match(/"([^"]+)"/)?.[1] ?? "never");
		expect(pattern.test("/old.html")).toBe(true);
		expect(pattern.test("/oldxhtml")).toBe(false);
	});
	test("whole folder uses Redirect, longest path first", () => {
		expect(pageRules("/blog /news\n/blog/2019 /archive", "302", true).rules).toBe('Redirect 302 "/blog/2019" "/archive"\nRedirect 302 "/blog" "/news"');
	});
	test("a query string needs mod_rewrite, because Redirect never sees it", () => {
		const { rules } = pageRules("/shop?id=42 /products/lamp", "301", false);
		expect(rules).toContain("RewriteCond %{QUERY_STRING} ^id=42$");
		expect(rules).toContain("RewriteRule ^shop$ /products/lamp [R=301,QSD,L]");
	});
	test("loops, repeats and half lines are refused", () => {
		expect(pageRules("/a /a", "301", false).problems).toHaveLength(1);
		expect(pageRules("/a /b\n/a /c", "301", false).problems).toHaveLength(1);
		expect(pageRules("/a", "301", false).problems).toHaveLength(1);
		expect(pageRules("/a /a/new", "301", true).problems).toHaveLength(1);
	});
	test("chains are pointed out", () => {
		expect(pageRules("/a /b\n/b /c", "301", false).notes.join()).toContain("Line 1 leads to /b");
	});
	test("HTTPS rules match the recipe in the Apache manual", () => {
		expect(httpsRules("301", false).rules).toBe("RewriteEngine On\nRewriteCond %{HTTPS} !=on\nRewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]");
		expect(httpsRules("301", true).rules).toContain("X-Forwarded-Proto");
	});
	test("www and domain rules", () => {
		expect(wwwRules("https://www.example.com/x", "bare", "301").rules).toContain("RewriteCond %{HTTP_HOST} ^www\\.example\\.com$ [NC]");
		expect(wwwRules("example.com", "www", "301").rules).toContain("https://www.example.com%{REQUEST_URI}");
		expect(domainRules("old.com", "new.com", true, "301").rules).toContain("https://new.com%{REQUEST_URI}");
		expect(domainRules("old.com", "www.old.com", true, "301").problems).toHaveLength(1);
		expect(bareDomain("not a domain")).toBeNull();
	});
});
