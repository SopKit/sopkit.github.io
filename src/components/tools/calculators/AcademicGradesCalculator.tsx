"use client";

import { useState } from "react";
import { ToolModeTabs, ToolShell } from "@/components/tools/shared/design-system";
import CgpaPanel from "@/components/tools/calculators/academic/CgpaPanel";
import CgpaPercentPanel from "@/components/tools/calculators/academic/CgpaPercentPanel";
import RequiredMarksPanel from "@/components/tools/calculators/academic/RequiredMarksPanel";
import SgpaPanel from "@/components/tools/calculators/academic/SgpaPanel";

type AcademicTab = "sgpa" | "cgpa" | "cgpa-pct" | "req-marks";

interface Props {
    defaultTab?: AcademicTab;
}

export default function AcademicGradesCalculator({ defaultTab = "sgpa" }: Props) {
    const [activeTab, setActiveTab] = useState<AcademicTab>(defaultTab);

    return (
        <ToolShell>
            <ToolModeTabs
                ariaLabel="Grade calculators"
                tabs={[
                    { value: "sgpa", label: "SGPA" },
                    { value: "cgpa", label: "CGPA" },
                    { value: "cgpa-pct", label: "CGPA to %" },
                    { value: "req-marks", label: "Marks needed" },
                ]}
                value={activeTab}
                onChange={(tab) => setActiveTab(tab as AcademicTab)}
            />

            {/* Kept mounted so entries survive a look at another tab. */}
            <div hidden={activeTab !== "sgpa"}><SgpaPanel /></div>
            <div hidden={activeTab !== "cgpa"}><CgpaPanel /></div>
            <div hidden={activeTab !== "cgpa-pct"}><CgpaPercentPanel /></div>
            <div hidden={activeTab !== "req-marks"}><RequiredMarksPanel /></div>
        </ToolShell>
    );
}
