"use client";

import { useCallback, useState } from "react";
import { MessageSquareReply, Shuffle } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { buildReply, checkReply, topicsInReview, type Outcome, type ReplyInput } from "@/lib/writers/review-reply";
import { AreaRow, CheckRow, ChoiceRow, DraftPanel, TextRow } from "./writer-kit";

const START: ReplyInput = {
	review: "Waited 40 minutes for two coffees on Saturday and nobody said sorry. The cake was good though.",
	stars: 2,
	reviewer: "Karen",
	business: "",
	signer: "",
	liked: "",
	problem: "the wait",
	outcome: "looking",
	fix: "",
	contact: "",
	confidential: false,
	variant: 0,
};

const STARS = [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} ${n === 1 ? "star" : "stars"}` }));

export default function ReviewReplyGeneratorTool() {
	const [form, setForm] = useState<ReplyInput>(START);
	const set = <K extends keyof ReplyInput>(key: K) => (value: ReplyInput[K]) => setForm((c) => ({ ...c, [key]: value }));
	const good = form.stars >= 4;

	const readReview = (review: string, stars = form.stars) => {
		const topics = topicsInReview(review, stars >= 4).slice(0, 2).join(", ");
		setForm((c) => ({ ...c, review, stars, liked: stars >= 4 ? topics : c.liked, problem: stars >= 4 ? "" : topics }));
	};
	const check = useCallback((text: string) => checkReply(text, form.confidential), [form.confidential]);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<MessageSquareReply className="h-4 w-4" aria-hidden="true" />} title="The review you received" />
						<AreaRow label="Paste the review" value={form.review} onChange={(value) => readReview(value)} hint="The tool looks for subjects such as waiting, staff, food, price or delivery and fills in the box below." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ChoiceRow label="Their rating" value={String(form.stars)} onChange={(value) => readReview(form.review, Number(value))} options={STARS} />
							<TextRow label="Reviewer's name" value={form.reviewer} onChange={set("reviewer")} />
						</div>
						<Button type="button" variant="ghost" size="sm" onClick={() => setForm((c) => ({ ...START, review: "", reviewer: "", problem: "", business: c.business, signer: c.signer, contact: c.contact, confidential: c.confidential }))}>
							Next review
						</Button>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Your side" />
						<CheckRow
							label="We are a clinic, law firm, bank or similar"
							checked={form.confidential}
							onChange={set("confidential")}
							hint="The reply then avoids confirming that the reviewer is a patient or client"
						/>
						{form.confidential ? null : (
							<>
								{good || form.stars === 3 ? <TextRow label="What they liked" value={form.liked} onChange={set("liked")} placeholder="the almond cake" /> : null}
								<TextRow label={good ? "Small complaint, if any" : "What went wrong"} value={form.problem} onChange={set("problem")} placeholder="the wait" />
								{good ? null : (
									<ChoiceRow
										label="What you can say about it"
										value={form.outcome}
										onChange={(value) => set("outcome")(value as Outcome)}
										options={[
											{ value: "looking", label: "I am finding out what happened" },
											{ value: "fixed", label: "We have changed something" },
											{ value: "disagree", label: "Our records differ" },
											{ value: "none", label: "Just apologise" },
										]}
									/>
								)}
								{!good && form.outcome === "fixed" ? <TextRow label="Since then we have..." value={form.fix} onChange={set("fix")} placeholder="added a second person on Saturdays" /> : null}
								{!good && form.outcome === "disagree" ? <TextRow label="The one fact you are sure of" value={form.fix} onChange={set("fix")} placeholder="the order was collected at 10:12" /> : null}
							</>
						)}
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Business name" value={form.business} onChange={set("business")} />
							<TextRow label="Signed by" value={form.signer} onChange={set("signer")} />
						</div>
						<TextRow label="Phone or email for a private talk" value={form.contact} onChange={set("contact")} />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<DraftPanel
						title="Your public reply"
						draft={buildReply(form)}
						filename="review-reply.txt"
						check={check}
						note="For answering reviews real customers left you. It does not write reviews. Never offer anything in return for changing one."
					>
						<Button type="button" variant="outline" size="sm" onClick={() => setForm((c) => ({ ...c, variant: c.variant + 1 }))}>
							<Shuffle className="h-4 w-4" aria-hidden="true" />
							Another wording
						</Button>
					</DraftPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
