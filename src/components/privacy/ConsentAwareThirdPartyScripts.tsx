"use client";

import { useEffect } from "react";
import { ADSENSE_CLIENT_ID, CLARITY_PROJECT_ID } from "@/constants/config";

type ClarityWindow = Window & { clarity?: ((...args: unknown[]) => void) & { q?: unknown[][] } };

export default function ConsentAwareThirdPartyScripts({ enableAds = false }: { enableAds?: boolean }) {
  useEffect(() => {
    const loadScript = (id: string, src: string, attrs: Record<string, string> = {}) => {
      if (document.getElementById(id)) return;
      const script = document.createElement("script");
      script.id = id;
      script.src = src;
      script.async = true;
      Object.entries(attrs).forEach(([key, value]) => script.setAttribute(key, value));
      document.head.appendChild(script);
    };

    const load = () => {
      const analytics = localStorage.getItem("sopkit_consent_analytics") === "granted";
      const ads = localStorage.getItem("sopkit_consent_ads") === "granted";

      if (analytics) {
        // The Clarity tag reads window.clarity as soon as it runs and throws without this queue.
        const w = window as ClarityWindow;
        w.clarity ??= Object.assign(
          (...args: unknown[]) => {
            (w.clarity!.q ??= []).push(args);
          },
          { q: [] as unknown[][] },
        );
        loadScript("sopkit-clarity", `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}?ref=bwt`);
        loadScript("sopkit-onedollarstats", "https://assets.onedollarstats.com/stonks.js");
      }

      if (enableAds && ads) {
        loadScript("sopkit-adsense", `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`, {
          crossorigin: "anonymous",
        });
      }
    };

    load();
    window.addEventListener("sopkit-consent-updated", load);
    return () => window.removeEventListener("sopkit-consent-updated", load);
  }, [enableAds]);

  return null;
}
