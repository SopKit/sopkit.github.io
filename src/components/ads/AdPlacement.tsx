"use client";

import { useState, useEffect } from "react";
import { getMonetizationDecision } from "@/data/monetization";
import { ArrowRight, Sparkles } from "lucide-react";
import { SHOW_SCRIPTLY_ADS, ADSENSE_SLOT_IDS, SPONSOR_CONFIG, isValidAdSenseSlotId } from "@/constants/config";
import AdSlot from "./AdSlot";

interface AdPlacementProps {
  placement: "after-hero" | "before-tool" | "after-tool" | "in-content" | "sidebar" | "footer";
  pageType?: "tool" | "blog" | "category" | "home";
  slug?: string;
  category?: string;
}

const SPONSOR_PRODUCT = {
  title: `${SPONSOR_CONFIG.name} — ${SPONSOR_CONFIG.tagline}`,
  tagline: "Built for verified college students across campuses.",
  copy: SPONSOR_CONFIG.pitch,
  imageUrl: SPONSOR_CONFIG.logo,
  link: SPONSOR_CONFIG.url,
  cta: SPONSOR_CONFIG.cta,
  badge: "Official Sponsor",
  price: "Free Student Access",
};

export default function AdPlacement({
  placement,
  pageType = "tool",
  slug = "",
  category = "",
}: AdPlacementProps) {
  const monetization = getMonetizationDecision({ slug, category });
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [adDecision, setAdDecision] = useState<"ad" | "empty">("ad");
  const [hasAdConsent, setHasAdConsent] = useState(false);

  useEffect(() => {
    const readConsent = () => {
      try {
        setHasAdConsent(localStorage.getItem("sopkit_consent_ads") === "granted");
      } catch {
        setHasAdConsent(false);
      }
    };
    readConsent();
    window.addEventListener("sopkit-consent-updated", readConsent);

    if (SHOW_SCRIPTLY_ADS) {
      setAdDecision("ad");
      setSelectedProduct(SPONSOR_PRODUCT);
    }

    return () => window.removeEventListener("sopkit-consent-updated", readConsent);
  }, []);

  if (!monetization.adsAllowed || !hasAdConsent) {
    return null;
  }

  // Google AdSense Flow
  if (!SHOW_SCRIPTLY_ADS) {
    if (process.env.NEXT_PUBLIC_ENABLE_ADS !== "true") return null;

    const slotId = ADSENSE_SLOT_IDS[placement];
    if (!slotId || !isValidAdSenseSlotId(slotId)) return null;

    let format: "auto" | "rectangle" | "horizontal" | "vertical" | "autorelaxed" = "auto";
    let layout: string | undefined = undefined;

    switch (placement) {
      case "after-hero":
        format = "horizontal";
        break;
      case "before-tool":
        format = "auto";
        break;
      case "after-tool":
        format = "rectangle";
        break;
      case "in-content":
        format = "auto";
        layout = "in-article";
        break;
      case "sidebar":
        format = "vertical";
        break;
      case "footer":
        format = "autorelaxed";
        break;
      default:
        format = "auto";
    }

    return (
      <AdSlot
        slot={slotId}
        format={format}
        layout={layout}
        label={true}
      />
    );
  }

  // Scriptly Sponsor Flow
  if (adDecision === "empty" || !selectedProduct) return null;

  return (
    <div className="relative w-full my-8 p-5 sm:p-6 rounded-2xl border border-primary/20 bg-card/60 backdrop-blur-sm shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden flex flex-col md:flex-row gap-6 items-center">
      <div className="absolute top-0 right-0 bg-primary/10 text-primary text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-bl-xl border-l border-b border-primary/20 flex items-center gap-1">
        <Sparkles className="h-3 w-3" /> Sponsor
      </div>

      {/* Asset Preview */}
      <div className="w-full md:w-2/5 aspect-[16/10] rounded-xl overflow-hidden border border-border/40 relative shadow-sm bg-muted/20">
        <img
          src={selectedProduct.imageUrl}
          alt={selectedProduct.title}
          className="object-cover w-full h-full hover:scale-[1.03] transition-transform duration-500"
          loading="lazy"
        />
      </div>

      {/* Details & Copy */}
      <div className="flex-1 space-y-3 w-full">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded">
            {selectedProduct.badge}
          </span>
          <span className="text-xs font-bold text-foreground bg-muted px-2 py-0.5 rounded">
            {selectedProduct.price}
          </span>
        </div>

        <h4 className="text-base sm:text-lg font-black tracking-tight text-foreground leading-snug">
          {selectedProduct.title}
        </h4>
        
        <p className="text-xs sm:text-sm font-semibold text-foreground leading-snug">
          {selectedProduct.tagline}
        </p>

        <p className="text-xs text-muted-foreground leading-relaxed">
          {selectedProduct.copy}
        </p>

        <div className="pt-2">
          <a
            href={selectedProduct.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground px-4 py-2.5 text-xs font-bold hover:opacity-90 transition-all shadow-[0_2px_10px_rgba(0,0,0,0.1)] group"
          >
            <span>{selectedProduct.cta}</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>
      </div>
    </div>
  );
}
