"use client";

import dynamic from "next/dynamic";

/* Each page shows only its own calculator. */
const FdCalculatorIndia = dynamic(() => import("@/components/tools/calculators/FdCalculatorIndia"));
const SalaryCalculatorIndia = dynamic(() => import("@/components/tools/calculators/SalaryCalculatorIndia"));
const SipCalculator = dynamic(() => import("@/components/tools/calculators/SipCalculator"));

export default function FinanceCalculators({ defaultTab = "sip" }) {
  if (defaultTab === "fd") return <FdCalculatorIndia />;
  if (defaultTab === "salary") return <SalaryCalculatorIndia />;
  return <SipCalculator />;
}
