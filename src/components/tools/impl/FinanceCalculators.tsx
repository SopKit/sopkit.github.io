"use client";

import React, { useState, useMemo } from "react";
import { 
  IndianRupee, 
  TrendingUp, 
  PieChart, 
  Briefcase,
  Info
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function FinanceCalculators({ defaultTab = "sip" }) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  // SIP States
  const [sipMonthly, setSipMonthly] = useState("5000");
  const [sipRate, setSipRate] = useState("12");
  const [sipYears, setSipYears] = useState("10");

  // FD States
  const [fdPrincipal, setFdPrincipal] = useState("100000");
  const [fdRate, setFdRate] = useState("7");
  const [fdYears, setFdYears] = useState("5");

  // Salary States
  const [ctc, setCtc] = useState("1200000");
  const [bonus, setBonus] = useState("100000");
  const [basicPct, setBasicPct] = useState("50");

  // --- SIP Calculations ---
  const sipResult = useMemo(() => {
    const P = parseFloat(sipMonthly) || 0;
    const i = (parseFloat(sipRate) || 0) / 12 / 100;
    const n = (parseFloat(sipYears) || 0) * 12;
    
    if (i === 0) return { invested: P * n, total: P * n, returns: 0 };
    
    const totalValue = P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    const invested = P * n;
    return {
      invested: Math.round(invested),
      total: Math.round(totalValue),
      returns: Math.round(totalValue - invested)
    };
  }, [sipMonthly, sipRate, sipYears]);

  // --- FD Calculations ---
  const fdResult = useMemo(() => {
    const P = parseFloat(fdPrincipal) || 0;
    const r = parseFloat(fdRate) || 0;
    const t = parseFloat(fdYears) || 0;
    const n = 4; // Quarterly compounding
    
    const totalValue = P * Math.pow(1 + (r / 100) / n, n * t);
    return {
      principal: Math.round(P),
      total: Math.round(totalValue),
      interest: Math.round(totalValue - P)
    };
  }, [fdPrincipal, fdRate, fdYears]);

  // --- Salary Calculations (India, new regime FY 2025-26) ---
  // Assumptions (also disclosed in the UI): CTC is treated as gross annual pay
  // including the bonus; basic = basicPct% of fixed pay (CTC - bonus); employee
  // PF is 12% of basic with no wage-ceiling cap; professional tax is a flat
  // Rs 2,500/yr; employer PF/gratuity inside CTC are not modelled. Tax uses the
  // FY 2025-26 new-regime slabs, Rs 75,000 standard deduction, section 87A
  // rebate (taxable income up to Rs 12 lakh, rebate capped at Rs 60,000, with
  // marginal relief just above Rs 12 lakh) and 4% health & education cess.
  const salaryResult = useMemo(() => {
    const annualCtc = parseFloat(ctc) || 0;
    const annualBonus = Math.min(parseFloat(bonus) || 0, annualCtc);
    const fixedPay = annualCtc - annualBonus;
    const basic = fixedPay * Math.min(100, Math.max(0, parseFloat(basicPct) || 0)) / 100;

    const epf = basic * 0.12; // Employee PF: 12% of basic salary
    const professionalTax = 2500;

    // Bonus is part of gross pay: it is taxed and paid out, never subtracted.
    const taxableIncome = Math.max(0, annualCtc - 75000); // standard deduction
    const slabs: Array<[number, number]> = [
      [400000, 0], [800000, 0.05], [1200000, 0.10], [1600000, 0.15],
      [2000000, 0.20], [2400000, 0.25], [Infinity, 0.30],
    ];
    let tax = 0;
    let prev = 0;
    for (const [limit, rate] of slabs) {
      if (taxableIncome <= prev) break;
      tax += (Math.min(taxableIncome, limit) - prev) * rate;
      prev = limit;
    }
    // Section 87A rebate + marginal relief
    if (taxableIncome <= 1200000) tax = Math.max(0, tax - Math.min(tax, 60000));
    else tax = Math.min(tax, taxableIncome - 1200000);
    tax *= 1.04; // 4% health & education cess

    const netAnnual = annualCtc - epf - professionalTax - tax;
    return {
      monthly: Math.round(netAnnual / 12),
      annual: Math.round(netAnnual),
      deductions: Math.round(epf + professionalTax + tax),
      epf: Math.round(epf),
      professionalTax,
      tax: Math.round(tax),
      taxableIncome: Math.round(taxableIncome),
    };
  }, [ctc, bonus, basicPct]);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-14 bg-muted/50 p-1 rounded-2xl">
          <TabsTrigger value="sip" className="rounded-xl gap-2">
            <TrendingUp className="h-4 w-4" />
            SIP
          </TabsTrigger>
          <TabsTrigger value="fd" className="rounded-xl gap-2">
            <PieChart className="h-4 w-4" />
            Fixed Deposit
          </TabsTrigger>
          <TabsTrigger value="salary" className="rounded-xl gap-2">
            <Briefcase className="h-4 w-4" />
            Salary
          </TabsTrigger>
        </TabsList>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          {/* Inputs */}
          <div className="lg:col-span-5 space-y-6">
            {activeTab === "sip" && (
              <Card className="border-primary/10">
                <CardHeader>
                  <CardTitle className="text-lg">SIP Investment</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Monthly Investment (₹)</Label>
                    <Input type="number" value={sipMonthly} onChange={(e) => setSipMonthly(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Expected Return Rate (% p.a.)</Label>
                    <Input type="number" value={sipRate} onChange={(e) => setSipRate(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Time Period (Years)</Label>
                    <Input type="number" value={sipYears} onChange={(e) => setSipYears(e.target.value)} />
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "fd" && (
              <Card className="border-primary/10">
                <CardHeader>
                  <CardTitle className="text-lg">FD Investment</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Principal Amount (₹)</Label>
                    <Input type="number" value={fdPrincipal} onChange={(e) => setFdPrincipal(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Interest Rate (% p.a.)</Label>
                    <Input type="number" value={fdRate} onChange={(e) => setFdRate(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Tenure (Years)</Label>
                    <Input type="number" value={fdYears} onChange={(e) => setFdYears(e.target.value)} />
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "salary" && (
              <Card className="border-primary/10">
                <CardHeader>
                  <CardTitle className="text-lg">Annual Salary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Annual CTC (₹)</Label>
                    <Input type="number" value={ctc} onChange={(e) => setCtc(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Annual Bonus included in CTC (₹)</Label>
                    <Input type="number" value={bonus} onChange={(e) => setBonus(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Basic salary (% of fixed pay, for PF)</Label>
                    <Input type="number" value={basicPct} onChange={(e) => setBasicPct(e.target.value)} />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Results */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="border-primary/20 bg-primary/5 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IndianRupee className="h-5 w-5 text-primary" />
                  Calculated Results
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-8">
                {activeTab === "sip" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Invested Amount</p>
                        <p className="text-xl font-bold">{formatCurrency(sipResult.invested)}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Est. Returns</p>
                        <p className="text-xl font-bold text-green-600">+{formatCurrency(sipResult.returns)}</p>
                      </div>
                    </div>
                    <div className="pt-6 border-t">
                      <p className="text-sm text-muted-foreground mb-1">Total Value</p>
                      <p className="text-4xl font-black text-primary">{formatCurrency(sipResult.total)}</p>
                    </div>
                  </>
                )}

                {activeTab === "fd" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Principal</p>
                        <p className="text-xl font-bold">{formatCurrency(fdResult.principal)}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Total Interest</p>
                        <p className="text-xl font-bold text-green-600">+{formatCurrency(fdResult.interest)}</p>
                      </div>
                    </div>
                    <div className="pt-6 border-t">
                      <p className="text-sm text-muted-foreground mb-1">Maturity Value</p>
                      <p className="text-4xl font-black text-primary">{formatCurrency(fdResult.total)}</p>
                    </div>
                  </>
                )}

                {activeTab === "salary" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Annual In-Hand</p>
                        <p className="text-xl font-bold">{formatCurrency(salaryResult.annual)}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Annual Deductions</p>
                        <p className="text-xl font-bold text-red-600">-{formatCurrency(salaryResult.deductions)}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="space-y-1">
                        <p className="text-muted-foreground">Employee PF (12% of basic)</p>
                        <p className="font-bold">-{formatCurrency(salaryResult.epf)}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-muted-foreground">Income tax incl. 4% cess</p>
                        <p className="font-bold">-{formatCurrency(salaryResult.tax)}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-muted-foreground">Professional tax (assumed)</p>
                        <p className="font-bold">-{formatCurrency(salaryResult.professionalTax)}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-muted-foreground">Taxable income</p>
                        <p className="font-bold">{formatCurrency(salaryResult.taxableIncome)}</p>
                      </div>
                    </div>
                    <div className="pt-6 border-t bg-background/40 p-6 rounded-2xl border">
                      <p className="text-sm text-muted-foreground mb-1">Monthly Take-Home Salary</p>
                      <p className="text-4xl font-black text-primary">{formatCurrency(salaryResult.monthly)}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Assumptions: new tax regime FY 2025-26 slabs with ₹75,000 standard deduction,
                      section 87A rebate up to ₹12 lakh taxable income and 4% cess. The bonus is
                      included in CTC, taxed, and paid out in the in-hand figure. PF is 12% of basic
                      (basic % of fixed pay above, no wage-ceiling cap); professional tax is assumed
                      ₹2,500/year. Employer PF, gratuity and other CTC components are not modelled,
                      so treat this as an estimate.
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </Tabs>

      <div className="p-4 rounded-xl bg-secondary/10 border border-secondary/20 flex gap-3 text-xs text-muted-foreground">
        <Info className="h-4 w-4 shrink-0" />
        <p>Disclaimer: These calculators provide estimates only. Actual values may vary based on market conditions, specific bank rules, or tax laws. Please consult a financial advisor for critical decisions.</p>
      </div>
    </div>
  );
}
