"use client";

import {
	CheckCircle2,
	Copy,
	Download,
	ExternalLink,
	Info,
	Link as LinkIcon,
	Plus,
	QrCode,
	Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { safeExternalHref } from "@/lib/safe-external-url";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

// Honest repurpose: SopKit has no redirect/shortening backend, so this tool
// does not invent short links. It builds real, working campaign links
// (UTM parameters applied to your URL) plus a real QR code for the result.
// The built link goes directly to your page — nothing is hosted or tracked
// by SopKit, and no click counts are shown because none are collected.

interface BuiltLink {
	id: string;
	originalUrl: string;
	builtUrl: string;
	createdAt: string;
}

interface UtmFields {
	source: string;
	medium: string;
	campaign: string;
	term: string;
	content: string;
}

const UTM_KEYS: Array<{ field: keyof UtmFields; param: string; label: string; placeholder: string }> = [
	{ field: "source", param: "utm_source", label: "Source", placeholder: "newsletter" },
	{ field: "medium", param: "utm_medium", label: "Medium", placeholder: "email" },
	{ field: "campaign", param: "utm_campaign", label: "Campaign", placeholder: "spring-launch" },
	{ field: "term", param: "utm_term", label: "Term (optional)", placeholder: "running shoes" },
	{ field: "content", param: "utm_content", label: "Content (optional)", placeholder: "hero-button" },
];

function parseUrl(raw: string): URL | null {
	const trimmed = raw.trim();
	if (!trimmed) return null;
	try {
		const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
		return url.protocol === "http:" || url.protocol === "https:" ? url : null;
	} catch {
		return null;
	}
}

function buildUrl(raw: string, utm: UtmFields): string | null {
	const url = parseUrl(raw);
	if (!url) return null;
	for (const { field, param } of UTM_KEYS) {
		const value = utm[field].trim();
		if (value) url.searchParams.set(param, value);
		else url.searchParams.delete(param);
	}
	return url.href;
}

export default function URLShortenerTool() {
	const [links, setLinks] = useState<BuiltLink[]>([]);
	const [currentUrl, setCurrentUrl] = useState("");
	const [utm, setUtm] = useState<UtmFields>({
		source: "",
		medium: "",
		campaign: "",
		term: "",
		content: "",
	});
	const [bulkUrls, setBulkUrls] = useState("");
	const [copiedId, setCopiedId] = useState("");
	const [qr, setQr] = useState<{ forUrl: string; dataUrl: string; error: string }>({
		forUrl: "",
		dataUrl: "",
		error: "",
	});

	const builtUrl = useMemo(() => buildUrl(currentUrl, utm), [currentUrl, utm]);
	const urlInvalid = currentUrl.trim().length > 0 && builtUrl === null;

	// Real QR code for the built link, generated locally with the qrcode
	// package already bundled in this repo.
	useEffect(() => {
		let cancelled = false;
		if (!builtUrl) return;
		(async () => {
			try {
				const QRCode = (await import("qrcode")).default;
				const dataUrl = await QRCode.toDataURL(builtUrl, {
					width: 256,
					margin: 2,
					errorCorrectionLevel: "M",
				});
				if (!cancelled) setQr({ forUrl: builtUrl, dataUrl, error: "" });
			} catch {
				if (!cancelled) {
					setQr({
						forUrl: builtUrl,
						dataUrl: "",
						error:
							"Could not generate a QR code for this link (it may be too long to encode). The link itself still works.",
					});
				}
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [builtUrl]);

	const qrDataUrl = qr.forUrl === builtUrl ? qr.dataUrl : "";
	const qrError = qr.forUrl === builtUrl ? qr.error : "";

	const copyToClipboard = async (text: string, id: string) => {
		try {
			await navigator.clipboard.writeText(text);
			setCopiedId(id);
			setTimeout(() => setCopiedId(""), 2000);
		} catch {
			toast.error("Copy failed — your browser blocked clipboard access");
		}
	};

	const saveCurrent = () => {
		if (!builtUrl) return;
		setLinks((prev) => [
			{
				id: `${Date.now()}-${prev.length}`,
				originalUrl: currentUrl.trim(),
				builtUrl,
				createdAt: new Date().toISOString(),
			},
			...prev,
		]);
		toast.success("Link saved to the list below");
	};

	const handleBulk = () => {
		const lines = bulkUrls.split("\n").map((l) => l.trim()).filter(Boolean);
		const built: BuiltLink[] = [];
		const failed: string[] = [];
		lines.forEach((line, i) => {
			const result = buildUrl(line, utm);
			if (result) {
				built.push({
					id: `${Date.now()}-bulk-${i}`,
					originalUrl: line,
					builtUrl: result,
					createdAt: new Date().toISOString(),
				});
			} else {
				failed.push(line);
			}
		});
		if (built.length) setLinks((prev) => [...built, ...prev]);
		if (failed.length) {
			toast.error(
				`${failed.length} line(s) were not valid URLs and were skipped: ${failed.slice(0, 3).join(", ")}`,
			);
		} else if (built.length) {
			toast.success(`Built ${built.length} campaign link(s)`);
			setBulkUrls("");
		}
	};

	const downloadQr = () => {
		if (!qrDataUrl) return;
		const link = document.createElement("a");
		link.href = qrDataUrl;
		link.download = "campaign-link-qr.png";
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	};

	const exportCsv = () => {
		const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
		const csv = [
			["Original URL", "Built URL", "Created Date"].join(","),
			...links.map((l) =>
				[escape(l.originalUrl), escape(l.builtUrl), escape(l.createdAt)].join(","),
			),
		].join("\n");
		const blob = new Blob([csv], { type: "text/csv" });
		const objectUrl = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = objectUrl;
		link.download = `campaign-links-${new Date().toISOString().split("T")[0]}.csv`;
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(objectUrl);
	};

	const safeBuiltHref = builtUrl ? safeExternalHref(builtUrl) : null;

	return (
		<div className="space-y-6 p-6">
			<div className="flex gap-2 rounded-xl border border-border/60 bg-muted/20 p-4 text-sm text-muted-foreground">
				<Info className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
				<p>
					SopKit does not host redirect links, so this tool does not shorten
					URLs. Instead it builds a real campaign link — your URL with UTM
					tracking parameters — plus a QR code for it. The link goes straight
					to your page; SopKit collects no clicks.
				</p>
			</div>

			<Tabs defaultValue="single" className="w-full">
				<TabsList className="grid w-full grid-cols-2">
					<TabsTrigger value="single">Single Link</TabsTrigger>
					<TabsTrigger value="bulk">Bulk Build</TabsTrigger>
				</TabsList>

				<TabsContent value="single" className="space-y-6">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<LinkIcon className="h-5 w-5" />
								UTM Link Builder
							</CardTitle>
							<CardDescription>
								Enter a destination URL and campaign details to build a
								shareable, trackable link.
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="url">Destination URL</Label>
								<Input
									id="url"
									type="text"
									inputMode="url"
									placeholder="https://example.com/landing-page"
									value={currentUrl}
									onChange={(e) => setCurrentUrl(e.target.value)}
									className="text-base"
								/>
								{urlInvalid && (
									<p className="text-xs text-destructive" role="alert">
										That does not look like a valid http(s) URL.
									</p>
								)}
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								{UTM_KEYS.map(({ field, param, label, placeholder }) => (
									<div key={param} className="space-y-2">
										<Label htmlFor={param}>
											{label}{" "}
											<span className="text-muted-foreground font-normal">
												({param})
											</span>
										</Label>
										<Input
											id={param}
											placeholder={placeholder}
											value={utm[field]}
											onChange={(e) =>
												setUtm((prev) => ({ ...prev, [field]: e.target.value }))
											}
										/>
									</div>
								))}
							</div>

							{builtUrl && (
								<div className="space-y-3 rounded-xl border border-border/60 bg-muted/20 p-4">
									<Label className="text-sm font-medium">Built link</Label>
									<div className="flex items-center gap-2">
										<code className="bg-background px-2 py-1 rounded text-sm flex-1 min-w-0 break-all">
											{builtUrl}
										</code>
										<Button
											aria-label="Copy built link"
											onClick={() => copyToClipboard(builtUrl, "built")}
											size="sm"
											variant="outline"
										>
											{copiedId === "built" ? (
												<CheckCircle2 className="h-4 w-4 text-primary" />
											) : (
												<Copy className="h-4 w-4" />
											)}
										</Button>
									</div>
									<div className="flex flex-wrap items-center gap-2">
										<Badge variant="secondary">{builtUrl.length} characters</Badge>
										{safeBuiltHref && (
											<Button
												onClick={() =>
													window.open(safeBuiltHref, "_blank", "noopener,noreferrer")
												}
												size="sm"
												variant="outline"
											>
												<ExternalLink className="h-4 w-4 mr-2" />
												Open link
											</Button>
										)}
										<Button onClick={saveCurrent} size="sm" variant="outline">
											<Plus className="h-4 w-4 mr-2" />
											Save to list
										</Button>
									</div>
									<div className="flex flex-col items-start gap-2 pt-2">
										<span className="flex items-center gap-1.5 text-sm font-medium">
											<QrCode className="h-4 w-4" /> QR code for this link
										</span>
										{qrDataUrl ? (
											<>
												{/* QR is generated locally as a data URL. */}
												{/* eslint-disable-next-line @next/next/no-img-element */}
												<img
													src={qrDataUrl}
													alt={`QR code linking to ${builtUrl}`}
													width={192}
													height={192}
													className="rounded-lg border border-border"
												/>
												<Button onClick={downloadQr} size="sm" variant="outline">
													<Download className="h-4 w-4 mr-2" />
													Download QR (PNG)
												</Button>
											</>
										) : qrError ? (
											<p className="text-xs text-destructive" role="alert">
												{qrError}
											</p>
										) : (
											<p className="text-xs text-muted-foreground">
												Generating QR code…
											</p>
										)}
									</div>
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="bulk" className="space-y-6">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Plus className="h-5 w-5" />
								Bulk Link Builder
							</CardTitle>
							<CardDescription>
								Applies the UTM values from the Single Link tab to every URL
								below (one per line).
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="bulk-urls">URLs (one per line)</Label>
								<Textarea
									id="bulk-urls"
									placeholder={
										"https://example.com/page-1\nhttps://example.com/page-2"
									}
									value={bulkUrls}
									onChange={(e) => setBulkUrls(e.target.value)}
									rows={6}
									className="text-base"
								/>
								<p className="text-xs text-muted-foreground">
									{bulkUrls.split("\n").filter((u) => u.trim()).length} URL(s)
									ready
								</p>
							</div>
							<Button
								onClick={handleBulk}
								disabled={!bulkUrls.trim()}
								className="w-full"
							>
								Build All Links
							</Button>
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>

			{links.length > 0 && (
				<Card className="mt-6">
					<CardHeader>
						<CardTitle className="flex items-center justify-between">
							<span className="flex items-center gap-2">
								<LinkIcon className="h-5 w-5" />
								Built Links ({links.length})
							</span>
							<div className="flex gap-2">
								<Button onClick={exportCsv} variant="outline" size="sm">
									<Download className="h-4 w-4 mr-2" />
									Export CSV
								</Button>
								<Button
									onClick={() => setLinks([])}
									variant="outline"
									size="sm"
								>
									<Trash2 className="h-4 w-4 mr-2" />
									Clear All
								</Button>
							</div>
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{links.map((link) => {
								const href = safeExternalHref(link.builtUrl);
								return (
									<div key={link.id} className="border rounded-xl p-4 space-y-3">
										<div className="flex items-start justify-between gap-2">
											<div className="flex-1 min-w-0 space-y-2">
												<div>
													<Label className="text-sm font-medium">Built URL</Label>
													<div className="flex items-center gap-2 mt-1">
														<code className="bg-muted px-2 py-1 rounded text-sm flex-1 min-w-0 break-all">
															{link.builtUrl}
														</code>
														<Button
															aria-label="Copy built link"
															onClick={() =>
																copyToClipboard(link.builtUrl, link.id)
															}
															size="sm"
															variant="outline"
														>
															{copiedId === link.id ? (
																<CheckCircle2 className="h-4 w-4 text-primary" />
															) : (
																<Copy className="h-4 w-4" />
															)}
														</Button>
													</div>
												</div>
												<div>
													<Label className="text-sm font-medium">
														Original URL
													</Label>
													<p className="text-sm text-muted-foreground break-all mt-1">
														{link.originalUrl}
													</p>
												</div>
											</div>
											<Button
												aria-label="Remove built link"
												onClick={() =>
													setLinks((prev) => prev.filter((l) => l.id !== link.id))
												}
												variant="outline"
												size="sm"
											>
												<Trash2 className="h-4 w-4" />
											</Button>
										</div>
										<div className="flex flex-wrap gap-2">
											{href && (
												<Button
													onClick={() =>
														window.open(href, "_blank", "noopener,noreferrer")
													}
													size="sm"
													variant="outline"
												>
													<ExternalLink className="h-4 w-4 mr-2" />
													Visit
												</Button>
											)}
											<span className="text-xs text-muted-foreground self-center">
												Built {new Date(link.createdAt).toLocaleString()}
											</span>
										</div>
									</div>
								);
							})}
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
