"use client";

import { Check, Download, HardDrive, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	ToolField,
	ToolPrivacyNote,
	ToolSectionTitle,
} from "@/components/tools/shared/design-system";
import type { LocalSpeechModel } from "@/features/local-models/catalog";

export type LocalModelStatus = "idle" | "loading" | "ready" | "error";

interface LocalModelPickerProps {
	models: LocalSpeechModel[];
	value: string;
	onChange: (key: string) => void;
	status: LocalModelStatus;
	progress: number | null;
	error?: string;
	onLoad: () => void;
	actionLabel?: string;
	readyLabel?: string;
	disabled?: boolean;
}

export function LocalModelPicker({
	models,
	value,
	onChange,
	status,
	progress,
	error,
	onLoad,
	actionLabel = "Download model",
	readyLabel = "Model ready in this tab",
	disabled = false,
}: LocalModelPickerProps) {
	const selected = models.find((model) => model.key === value) ?? models[0];
	if (!selected) return null;

	return (
		<div className="space-y-4">
			<ToolSectionTitle>
				<HardDrive aria-hidden="true" className="size-4" />
				On-device model
			</ToolSectionTitle>
			<ToolField
				label="Choose a model"
				fieldId={`local-model-${selected.task}`}
				hint="Models download only after you choose one. Your browser keeps a cache for later visits."
			>
				<Select value={selected.key} onValueChange={onChange} disabled={disabled || status === "loading"}>
					<SelectTrigger id={`local-model-${selected.task}`} className="w-full">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						{models.map((model) => (
							<SelectItem key={model.key} value={model.key}>
								{model.label} · {model.estimatedDownload}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</ToolField>

			<div className="space-y-2 border border-(--color-border) bg-(--color-background-muted) p-3">
				<p className="text-sm font-semibold text-(--color-text-primary)">{selected.label}</p>
				<p className="text-sm text-(--color-text-secondary)">{selected.description}</p>
				<p className="text-xs text-(--color-text-secondary)">
					Download {selected.estimatedDownload}. Inference runs in this browser.
				</p>
			</div>

			{status === "loading" && (
				<div className="space-y-2">
					<p className="inline-flex items-center gap-2 text-sm text-(--color-text-secondary)" role="status">
						<LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
						Downloading model files
					</p>
					{progress !== null && (
						<>
							<p className="text-right text-xs text-(--color-text-secondary)" aria-hidden="true">{Math.round(progress)}% · current file</p>
							<progress
								className="h-2 w-full accent-(--color-accent)"
								max={100}
								value={progress}
								aria-label="Current model file download progress"
							/>
						</>
					)}
				</div>
			)}

			{status === "ready" && (
				<p className="inline-flex items-center gap-2 text-sm text-(--color-text-primary)" role="status">
					<Check aria-hidden="true" className="size-4 text-(--color-text-accent)" />
					{readyLabel}
				</p>
			)}

			{error && <p className="text-sm text-destructive" role="alert">{error}</p>}

			{status !== "ready" && (
				<Button type="button" variant="outline" onClick={onLoad} disabled={disabled || status === "loading"}>
					<Download aria-hidden="true" className="size-4" />
					{status === "loading" ? "Preparing model…" : actionLabel}
				</Button>
			)}

			<ToolPrivacyNote>
				The model file comes from Hugging Face. Your text or audio is not sent with local inference.
			</ToolPrivacyNote>
		</div>
	);
}
