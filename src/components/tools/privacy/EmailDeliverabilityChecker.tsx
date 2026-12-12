"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// DKIM public keys live at <selector>._domainkey.<domain>, never at the apex.
// These are the selectors major providers use by default; a custom selector
// can be added below for anything else.
const COMMON_DKIM_SELECTORS = ["default", "google", "selector1", "selector2", "k1", "mail", "dkim"];

type CheckState =
  | { status: "found"; detail: string }
  | { status: "missing"; detail: string }
  | { status: "error"; detail: string };

async function fetchTxt(name: string): Promise<string[]> {
  const resp = await fetch(
    `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=TXT`,
  );
  if (!resp.ok) throw new Error(`DNS lookup failed (HTTP ${resp.status})`);
  const data: any = await resp.json();
  // dns.google Status: 0 = NOERROR, 3 = NXDOMAIN (name does not exist).
  if (data.Status !== 0 && data.Status !== 3) {
    throw new Error(`DNS resolver returned status ${data.Status}`);
  }
  return (data.Answer || []).map((r: any) => String(r.data).replace(/"\s+"/g, ""));
}

export default function EmailDeliverabilityChecker() {
  const [domain, setDomain] = useState("");
  const [customSelector, setCustomSelector] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    spf: CheckState;
    dkim: CheckState;
    dmarc: CheckState;
    score: number;
    scored: boolean;
  } | null>(null);

  const check = async () => {
    setLoading(true);
    setResult(null);
    const clean = (domain.replace(/^https?:\/\//, "").split("/")[0].split("@").pop() || domain)
      .trim()
      .toLowerCase();
    let score = 0;
    let scored = true;

    // SPF at the apex
    let spf: CheckState;
    try {
      const records = await fetchTxt(clean);
      const spfRec = records.find((r) => r.includes("v=spf1"));
      if (spfRec) {
        spf = { status: "found", detail: `Found ✓ (${spfRec.slice(0, 100)})` };
        score += 35;
      } else {
        spf = { status: "missing", detail: "Missing — no v=spf1 TXT record at the domain" };
      }
    } catch (e) {
      spf = { status: "error", detail: `Lookup error: ${e instanceof Error ? e.message : "request failed"}` };
      scored = false;
    }

    // DKIM at <selector>._domainkey.<domain> for common + custom selectors
    let dkim: CheckState;
    const selectors = [
      ...COMMON_DKIM_SELECTORS,
      ...(customSelector.trim() ? [customSelector.trim().toLowerCase()] : []),
    ];
    try {
      const probes = await Promise.all(
        selectors.map(async (sel) => {
          const records = await fetchTxt(`${sel}._domainkey.${clean}`);
          const rec = records.find((r) => r.includes("v=DKIM1") || r.includes("p="));
          return rec ? { sel, rec } : null;
        }),
      );
      const found = probes.filter(Boolean) as { sel: string; rec: string }[];
      if (found.length > 0) {
        dkim = {
          status: "found",
          detail: `Found ✓ selector${found.length > 1 ? "s" : ""}: ${found.map((f) => f.sel).join(", ")}`,
        };
        score += 35;
      } else {
        dkim = {
          status: "missing",
          detail: `Not found at common selectors (${selectors.join(", ")}). If your provider uses a different selector, enter it above and re-check.`,
        };
      }
    } catch (e) {
      dkim = { status: "error", detail: `Lookup error: ${e instanceof Error ? e.message : "request failed"}` };
      scored = false;
    }

    // DMARC at _dmarc.<domain> — fetch errors are errors, not "not found"
    let dmarc: CheckState;
    try {
      const records = await fetchTxt(`_dmarc.${clean}`);
      const dmarcRec = records.find((r) => r.includes("v=DMARC1"));
      if (dmarcRec) {
        dmarc = { status: "found", detail: `Found ✓ (${dmarcRec.slice(0, 80)})` };
        score += 30;
      } else {
        dmarc = { status: "missing", detail: "Not found — consider implementing a DMARC policy" };
      }
    } catch (e) {
      dmarc = { status: "error", detail: `Lookup error: ${e instanceof Error ? e.message : "request failed"}` };
      scored = false;
    }

    setResult({ spf, dkim, dmarc, score, scored });
    setLoading(false);
  };

  const stateClass = (c: CheckState) =>
    c.status === "found"
      ? "text-green-600"
      : c.status === "error"
        ? "text-red-600"
        : "text-yellow-600";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Email Deliverability Checker</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input placeholder="yourdomain.com or your@email.com" value={domain} onChange={e => setDomain(e.target.value)} />
        <Input
          placeholder="Optional: DKIM selector (e.g. s1) — common selectors are probed automatically"
          value={customSelector}
          onChange={e => setCustomSelector(e.target.value)}
        />
        <Button onClick={check} disabled={loading || !domain}>{loading ? "Checking..." : "Check Deliverability"}</Button>
        {result && (
          <div className="space-y-2 text-sm">
            <div className="flex gap-2 items-center">
              {result.scored ? (
                <span className={`text-lg font-bold ${result.score >= 70 ? "text-green-600" : result.score >= 35 ? "text-yellow-600" : "text-red-600"}`}>
                  {result.score >= 70 ? "Good" : result.score >= 35 ? "Needs work" : "Poor"} ({result.score}/100)
                </span>
              ) : (
                <span className="text-lg font-bold text-red-600">
                  Incomplete — a DNS lookup failed, so no score is shown
                </span>
              )}
            </div>
            <div className="grid grid-cols-[auto,1fr] gap-x-3 gap-y-1 text-xs">
              <span className="text-muted-foreground">SPF:</span><span className={stateClass(result.spf)}>{result.spf.detail}</span>
              <span className="text-muted-foreground">DKIM:</span><span className={stateClass(result.dkim)}>{result.dkim.detail}</span>
              <span className="text-muted-foreground">DMARC:</span><span className={stateClass(result.dmarc)}>{result.dmarc.detail}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              DKIM is probed at &lt;selector&gt;._domainkey.{domain.trim().toLowerCase() || "yourdomain.com"} for
              common selectors ({COMMON_DKIM_SELECTORS.join(", ")}). A missing result there does not prove DKIM is
              absent if your provider uses a custom selector.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
