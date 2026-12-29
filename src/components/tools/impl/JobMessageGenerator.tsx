"use client";

import CoverLetterBuilder from "@/components/tools/generators/CoverLetterBuilder";
import InternshipMessageBuilder from "@/components/tools/generators/InternshipMessageBuilder";
import LinkedInHeadlineBuilder from "@/components/tools/generators/LinkedInHeadlineBuilder";

interface JobMessageGeneratorProps {
	defaultTab?: string;
}

/** Three routes share this entry point; each one shows only its own builder. */
export default function JobMessageGenerator({ defaultTab = "cover-letter" }: JobMessageGeneratorProps) {
	if (defaultTab === "linkedin-headline") return <LinkedInHeadlineBuilder />;
	if (defaultTab === "internship-message") return <InternshipMessageBuilder />;
	return <CoverLetterBuilder />;
}
