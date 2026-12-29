"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { SITE_URL } from "@/constants/config";
import { useAnalyticsConsent } from "@/features/analytics/use-analytics-consent";

export type VisitorBadgeEndpoint = "combined" | "visitors" | "daily";
export type VisitorBadgeStyle = "flat" | "flat-square" | "plastic" | "for-the-badge";

export interface VisitorBadgeProps {
  /** Path to track (e.g. "/text-to-speech" or full URL). If omitted or "global", tracks root domain. */
  path?: string;
  /** Optional label text displayed on the left side of the badge. */
  label?: string;
  /** Background hex color for the label side (e.g. "#1c1917"). */
  labelColor?: string;
  /** Background hex color for the count side (default: "#263759"). */
  countColor?: string;
  /** VisitorBadge API endpoint mode (default: "combined"). */
  endpoint?: VisitorBadgeEndpoint;
  /** Badge visual style (default: "flat"). */
  style?: VisitorBadgeStyle;
  /** Image loading strategy (default: "lazy"). */
  loading?: "lazy" | "eager";
  className?: string;
}

function normalizeColorParam(color: string): string {
  const trimmed = color.trim();
  if (trimmed.startsWith("%23")) return `#${trimmed.slice(3)}`;
  return trimmed;
}

export function normalizeVisitorTargetUrl(path?: string, baseUrl: string = SITE_URL): string {
  const root = baseUrl.replace(/\/+$/, "");
  if (!path || path === "/" || path === "global") {
    return `${root}/`;
  }
  const withoutQueryOrHash = path.split("?")[0]?.split("#")[0] ?? "";
  if (!withoutQueryOrHash || withoutQueryOrHash === "/") {
    return `${root}/`;
  }
  if (withoutQueryOrHash.startsWith("http://") || withoutQueryOrHash.startsWith("https://")) {
    return withoutQueryOrHash.endsWith("/") ? withoutQueryOrHash : `${withoutQueryOrHash}/`;
  }
  const cleanPath = withoutQueryOrHash.replace(/^\/+/, "").replace(/\/+$/, "");
  return cleanPath ? `${root}/${cleanPath}/` : `${root}/`;
}

export function buildVisitorBadgeUrls({
  path,
  label,
  labelColor,
  countColor = "#263759",
  endpoint = "combined",
  style = "flat",
  baseUrl = SITE_URL,
}: Pick<VisitorBadgeProps, "path" | "label" | "labelColor" | "countColor" | "endpoint" | "style"> & {
  baseUrl?: string;
}) {
  const targetUrl = normalizeVisitorTargetUrl(path, baseUrl);
  const params = new URLSearchParams({
    path: targetUrl,
    countColor: normalizeColorParam(countColor),
    style,
  });
  if (label) params.set("label", label);
  if (labelColor) params.set("labelColor", normalizeColorParam(labelColor));

  return {
    targetUrl,
    statusUrl: `https://visitorbadge.io/status?path=${encodeURIComponent(targetUrl)}`,
    badgeImageUrl: `https://api.visitorbadge.io/api/${endpoint}?${params.toString()}`,
  };
}

/**
 * VisitorBadge Component — displays a live visitor hit counter from visitorbadge.io.
 * Links to https://visitorbadge.io/status?path=...
 * Requesting the image tells visitorbadge.io about the visit, so it waits for analytics consent.
 * If blocked by adblockers/privacy shields or offline, gracefully fails without showing broken image icons.
 */
export function VisitorBadge({
  path,
  label = "Visitors",
  labelColor,
  countColor = "#263759",
  endpoint = "combined",
  style = "flat",
  loading = "lazy",
  className,
}: VisitorBadgeProps) {
  const [failedUrl, setFailedUrl] = React.useState<string | null>(null);
  const analyticsAllowed = useAnalyticsConsent();

  const { targetUrl, statusUrl, badgeImageUrl } = buildVisitorBadgeUrls({
    path,
    label,
    labelColor,
    countColor,
    endpoint,
    style,
  });

  if (!analyticsAllowed || failedUrl === badgeImageUrl) {
    return null;
  }

  return (
    <a
      href={statusUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex h-5 items-center transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded",
        className
      )}
      title={`Visitor Analytics for ${targetUrl}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={badgeImageUrl}
        alt={`${label} counter for ${targetUrl}`}
        width={120}
        height={20}
        loading={loading}
        decoding="async"
        onError={() => setFailedUrl(badgeImageUrl)}
        className="h-5 w-auto rounded"
      />
    </a>
  );
}
