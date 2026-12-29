"use client";

import React, { useState, useMemo } from "react";
import { ToolModeTabs, ToolShell } from "@/components/tools/shared/design-system";
import CgpaPanel from "@/components/tools/calculators/academic/CgpaPanel";
import RequiredMarksPanel from "@/components/tools/calculators/academic/RequiredMarksPanel";
import SgpaPanel from "@/components/tools/calculators/academic/SgpaPanel";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type AcademicTab = "sgpa" | "cgpa" | "cgpa-pct" | "req-marks";

interface Props {
    defaultTab?: AcademicTab;
}

export default function AcademicGradesCalculator({ defaultTab = "sgpa" }: Props) {
    const [activeTab, setActiveTab] = useState<AcademicTab>(defaultTab);

    // CGPA to Pct States
    const [cgpaInput, setCgpaInput] = useState("8.8");
    const [factor, setFactor] = useState("9.5");

    // --- CGPA TO PERCENTAGE ---
    const percentageResult = useMemo(() => {
        const cgpa = parseFloat(cgpaInput) || 0;
        const fac = parseFloat(factor) || 9.5;
        return (cgpa * fac).toFixed(1);
    }, [cgpaInput, factor]);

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
            <div hidden={activeTab !== "req-marks"}><RequiredMarksPanel /></div>

            {activeTab === "cgpa-pct" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Inputs area */}
                <div className="lg:col-span-7 space-y-6">
                    <Card className="border border-border/40 bg-card/20 backdrop-blur-sm shadow-md">
                        <CardContent className="p-6 space-y-6">
                            
                            {/* CGPA to Percentage View */}
                            {activeTab === "cgpa-pct" && (
                                <div className="space-y-4">
                                    <h3 className="font-bold text-sm text-primary uppercase">CGPA Conversion settings</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="cgpa-pct-input">Your Cumulative CGPA</Label>
                                            <Input
                                                id="cgpa-pct-input"
                                                type="number"
                                                step="0.01"
                                                value={cgpaInput}
                                                onChange={(e) => setCgpaInput(e.target.value)}
                                                className="h-10 text-base"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="factor-select">Conversion Factor Formula</Label>
                                            <Select value={factor} onValueChange={setFactor}>
                                                <SelectTrigger id="factor-select" className="h-10">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="9.5">CBSE / Standard (9.5x)</SelectItem>
                                                    <SelectItem value="10">Direct Ratio (10.0x)</SelectItem>
                                                    <SelectItem value="9.0">Custom University (9.0x)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>
                            )}

                        </CardContent>
                    </Card>
                </div>

                {/* Output Panel */}
                <div className="lg:col-span-5 space-y-6">
                    <Card className="border-2 border-primary/10 bg-card/30 backdrop-blur-sm shadow-xl min-h-[300px] flex flex-col justify-between">
                        <CardContent className="p-6 flex-1 flex flex-col justify-center space-y-6">
                            
                            {/* CGPA to Percentage Result */}
                            {activeTab === "cgpa-pct" && (
                                <div className="text-center space-y-4">
                                    <h4 className="text-sm uppercase font-bold text-muted-foreground">Equivalent Percentage Marks</h4>
                                    <div className="text-5xl font-black font-mono text-emerald-500">{percentageResult}%</div>
                                    <p className="text-xs text-muted-foreground">Formula: CGPA ({cgpaInput}) × Factor ({factor})</p>
                                </div>
                            )}

                        </CardContent>
                    </Card>
                </div>

            </div>
            )}
        </ToolShell>
    );
}
