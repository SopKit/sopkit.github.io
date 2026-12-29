"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { drawMockChat, MOCK_LOOKS, type MockLook, type MockMessage } from "@/lib/image/mock-chat";
import { AreaRow, ChoiceRow, TextRow } from "./writer-kit";

const START: MockMessage[] = [
	{ id: 1, isMine: false, text: "Did you feed the dragon?", time: "10:30" },
	{ id: 2, isMine: true, text: "I thought it was your turn", time: "10:31" },
	{ id: 3, isMine: false, text: "The neighbours say the hedge is on fire again", time: "10:32" },
	{ id: 4, isMine: true, text: "On my way", time: "10:33" },
];

export default function FakeChatGeneratorTool() {
	const [name, setName] = useState("Robin");
	const [look, setLook] = useState<MockLook>("green");
	const [messages, setMessages] = useState(START);
	const [text, setText] = useState("");
	const [time, setTime] = useState("10:34");
	const [side, setSide] = useState<"mine" | "theirs">("theirs");
	const [error, setError] = useState("");
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		if (canvasRef.current) drawMockChat(canvasRef.current, { name, look, messages });
	}, [name, look, messages]);

	const add = () => {
		if (!text.trim()) {
			setError("Type a message first.");
			return;
		}
		setError("");
		setMessages((list) => [...list, { id: Math.max(0, ...list.map((m) => m.id)) + 1, isMine: side === "mine", text: text.trim(), time: time.trim() }]);
		setText("");
	};

	const save = () => {
		canvasRef.current?.toBlob((blob) => {
			if (!blob) {
				setError("The picture could not be made in this browser.");
				return;
			}
			const url = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = "made-up-chat.png";
			document.body.appendChild(link);
			link.click();
			link.remove();
			setTimeout(() => URL.revokeObjectURL(url), 10_000);
		}, "image/png");
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="The chat" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Name at the top" value={name} onChange={setName} />
							<ChoiceRow label="Look" value={look} onChange={(next) => setLook(next)} options={MOCK_LOOKS} />
						</div>
						<ul className="divide-y divide-(--color-border) text-sm text-(--color-text-primary)">
							{messages.map((message) => (
								<li key={message.id} className="flex items-center justify-between gap-2 py-1">
									<span className="min-w-0 break-words">
										<span className="font-medium">{message.isMine ? "Me" : name || "Name"}:</span> {message.text}
									</span>
									<Button type="button" variant="ghost" size="icon" aria-label={`Delete message: ${message.text}`} onClick={() => setMessages((list) => list.filter((m) => m.id !== message.id))}>
										<Trash2 className="h-4 w-4" aria-hidden="true" />
									</Button>
								</li>
							))}
						</ul>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Add a message" />
						<AreaRow label="Message" value={text} onChange={setText} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ChoiceRow
								label="Who writes it"
								value={side}
								onChange={(next) => setSide(next)}
								options={[
									{ value: "theirs", label: "The other person" },
									{ value: "mine", label: "Me" },
								]}
							/>
							<TextRow label="Time shown" value={time} onChange={setTime} hint="Leave empty for none" />
						</div>
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
						<Button type="button" onClick={add}>
							<Plus className="h-4 w-4" aria-hidden="true" />
							Add the message
						</Button>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Picture" />
						<canvas ref={canvasRef} role="img" aria-label="The made-up chat as a picture" className="h-auto w-full rounded-xl border border-(--color-border)" />
						<Button type="button" onClick={save}>
							<Download className="h-4 w-4" aria-hidden="true" />
							Save PNG
						</Button>
						<p className="text-sm text-(--color-text-primary)">Every picture says at the bottom that the chat is made up. Use it for stories, lessons and design drafts, never as proof of something a person said.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
