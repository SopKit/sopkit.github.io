"use client";

import { ChevronRight, Home, type LucideIcon } from "lucide-react";
import Link from "@/components/shared/AppLink";
import { usePathname } from "next/navigation";
import { buildCanonicalUrl, pageHref } from "@/seo/canonical";

export interface Breadcrumb {
	name: string;
	url: string;
	isLast?: boolean;
	icon?: LucideIcon;
}

export interface BreadcrumbsEnhancedProps {
	customBreadcrumbs?: Breadcrumb[];
	homeText?: string;
	suppressSchema?: boolean;
}

const generateBreadcrumbSchema = (breadcrumbs: Breadcrumb[]) => {
	if (!breadcrumbs || breadcrumbs.length === 0) return null;
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: breadcrumbs.map((crumb, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: crumb.name,
			item: buildCanonicalUrl(crumb.url),
		})),
	};
};

const ACRONYMS: Record<string, string> = {
	ai: "AI", api: "API", css: "CSS", csv: "CSV", html: "HTML", jpg: "JPG", json: "JSON",
	npm: "NPM", ocr: "OCR", pdf: "PDF", png: "PNG", qr: "QR", seo: "SEO", sql: "SQL",
	svg: "SVG", url: "URL", uuid: "UUID", xml: "XML",
};

/**
 * Rendered in the static HTML. Do not read useSearchParams here: it bails the
 * component out to client-only rendering, which hides these links from crawlers
 * and shifts the page when they appear.
 */
export default function BreadcrumbsEnhanced({
	customBreadcrumbs = [],
	homeText = "Home",
	suppressSchema = false,
	variant = "default",
	className = "",
}: BreadcrumbsEnhancedProps & { variant?: "default" | "pills"; className?: string }) {
	const pathname = usePathname() || "/";

	// Generate breadcrumbs from URL path if custom ones aren't provided
	const generateBreadcrumbs = (): Breadcrumb[] => {
		if (customBreadcrumbs.length > 0) {
			return [
				{ name: homeText, url: "/" },
				...customBreadcrumbs,
			];
		}

		const pathSegments = pathname.split("/").filter(Boolean);
		const breadcrumbs: Breadcrumb[] = [{ name: homeText, url: "/" }];

		let currentPath = "";

		pathSegments.forEach((segment, index) => {
			currentPath += `/${segment}`;
			// "/blog/page/" is only a URL prefix. It has no page of its own to link to.
			if (segment === "page") return;

			// Beautify segment names
			const name = segment
				.split("-")
				.map((word) => ACRONYMS[word] ?? word.charAt(0).toUpperCase() + word.slice(1))
				.join(" ");

			breadcrumbs.push({
				name,
				url: currentPath,
				isLast: index === pathSegments.length - 1,
			});
		});

		return breadcrumbs;
	};

	const breadcrumbs = generateBreadcrumbs();
	const schema = suppressSchema ? null : generateBreadcrumbSchema(breadcrumbs);

	return (
		<>
			{/* Schema.org structured data */}
			{schema && (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
				/>
			)}

			{/* Visible breadcrumbs */}
			<nav
				aria-label="Breadcrumb"
				className={`flex items-center text-sm text-muted-foreground mb-3 py-1 ${className}`}
			>
				<ol className="flex items-center space-x-1 overflow-x-auto scrollbar-hide">
					{breadcrumbs.map((crumb, index) => (
						<li
							key={index}
							className="flex items-center space-x-1 whitespace-nowrap"
						>
							{index === 0 && (
								<Home className="h-4 w-4 mr-1" aria-hidden="true" />
							)}

							{crumb.isLast ? (
								<span
									className="font-medium text-foreground"
									aria-current="page"
								>
									{crumb.name}
								</span>
							) : (
								<Link
									href={pageHref(crumb.url)}
									className="hover:text-foreground transition-colors underline-offset-4 hover:underline"
									title={`Go to ${crumb.name}`}
								>
									{crumb.name}
								</Link>
							)}

							{index < breadcrumbs.length - 1 && (
								<ChevronRight
									className="h-3 w-3 text-muted-foreground/60"
									aria-hidden="true"
								/>
							)}
						</li>
					))}
				</ol>
			</nav>
		</>
	);
}

// Rich breadcrumb component with enhanced SEO features
export interface RichBreadcrumbsProps {
	breadcrumbs: Breadcrumb[];
	showHome?: boolean;
	showSchema?: boolean;
	className?: string;
	variant?: "default" | "minimal" | "pills";
}

export function RichBreadcrumbs({
	breadcrumbs,
	showHome = true,
	showSchema = true,
	className = "",
	variant = "default", // "default", "minimal", "pills"
}: RichBreadcrumbsProps) {
	const _pathname = usePathname();

	const processedBreadcrumbs = showHome
		? [{ name: "Home", url: "/", icon: Home }, ...breadcrumbs]
		: breadcrumbs;

	const schema = showSchema
		? generateBreadcrumbSchema(processedBreadcrumbs)
		: null;

	const variantClasses = {
		default: "bg-muted/30 px-4 py-2 ",
		minimal: "border-b pb-2",
		pills: "space-x-2",
	};

	return (
		<>
			{showSchema && schema && (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
				/>
			)}

			<nav
				aria-label="Breadcrumb"
				className={`flex items-center space-x-1 text-sm text-muted-foreground mb-6 ${variantClasses[variant]} ${className}`}
			>
				<ol className="flex items-center space-x-1 overflow-x-auto scrollbar-hide">
					{processedBreadcrumbs.map((crumb, index) => {
						const isLast = index === processedBreadcrumbs.length - 1;
						const Icon = crumb.icon;

						return (
							<li
								key={index}
								className="flex items-center space-x-1 whitespace-nowrap"
							>
								<div className="flex items-center">
									{Icon && <Icon className="h-4 w-4 mr-1" aria-hidden="true" />}

									{isLast ? (
										<span
											className="font-medium text-foreground"
											aria-current="page"
										>
											{crumb.name}
										</span>
									) : (
										<Link
											href={pageHref(crumb.url)}
											className={`hover:text-foreground transition-colors ${
												variant === "pills"
													? "bg-muted px-2 py-1 "
													: "underline-offset-4 hover:underline"
											}`}
											title={`Navigate to ${crumb.name}`}
										>
											{crumb.name}
										</Link>
									)}
								</div>

								{!isLast && (
									<ChevronRight
										className="h-3 w-3 text-muted-foreground/60 mx-1"
										aria-hidden="true"
									/>
								)}
							</li>
						);
					})}
				</ol>
			</nav>
		</>
	);
}
