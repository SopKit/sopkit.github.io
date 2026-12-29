"use client";

import React, { useState, useMemo } from "react";
import dynamic from "next/dynamic";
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

/* The fixed deposit and salary pages show only their own calculator. */
const FdCalculatorIndia = dynamic(() => import("@/components/tools/calculators/FdCalculatorIndia"));
const SalaryCalculatorIndia = dynamic(() => import("@/components/tools/calculators/SalaryCalculatorIndia"));

export default function FinanceCalculators({ defaultTab = "sip" }) {
  if (defaultTab === "fd") return <FdCalculatorIndia />;
  if (defaultTab === "salary") return <SalaryCalculatorIndia />;
  return <SipCalculator defaultTab={defaultTab} />;
}

function SipCalculator({ defaultTab }) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  // SIP States
  const [sipMonthly, setSipMonthly] = useState("5000");
  const [sipRate, setSipRate] = useState("12");
  const [sipYears, setSipYears] = useState("10");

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

        {activeTab !== "sip" && <div className="mt-8">{activeTab === "fd" ? <FdCalculatorIndia /> : <SalaryCalculatorIndia />}</div>}
        {activeTab === "sip" && <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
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
              </CardContent>
            </Card>
          </div>
        </div>}
      </Tabs>

      <div className="p-4 rounded-xl bg-secondary/10 border border-secondary/20 flex gap-3 text-xs text-muted-foreground">
        <Info className="h-4 w-4 shrink-0" />
        <p>Disclaimer: These calculators provide estimates only. Actual values may vary based on market conditions, specific bank rules, or tax laws. Please consult a financial advisor for critical decisions.</p>
      </div>
    </div>
  );
}
