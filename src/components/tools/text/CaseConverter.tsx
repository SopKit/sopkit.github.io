"use client";

import React, { useMemo } from "react";
import { Check, Copy, Trash2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useToolStorage, useCopyFeedback } from "@/hooks/useToolStorage";
import { ToolAutoSaveIndicator } from "@/components/tools/shared/ToolAutoSaveIndicator";
import { convertNames, convertProse, type NameStyle, type ProseStyle } from "@/lib/text/case";

type Mode = ProseStyle | NameStyle;

const PROSE_MODES: { id: ProseStyle; label: string }[] = [
  { id: "upper", label: "UPPER CASE" },
  { id: "lower", label: "lower case" },
  { id: "title", label: "Title Case" },
  { id: "sentence", label: "Sentence case" },
  { id: "alternating", label: "aLtErNaTiNg" },
  { id: "inverse", label: "InVeRsE cAsE" },
];

const NAME_MODES: { id: NameStyle; label: string }[] = [
  { id: "camel", label: "camelCase" },
  { id: "pascal", label: "PascalCase" },
  { id: "snake", label: "snake_case" },
  { id: "kebab", label: "kebab-case" },
  { id: "constant", label: "CONSTANT_CASE" },
  { id: "dot", label: "dot.case" },
  { id: "path", label: "path/case" },
];

const isNameMode = (mode: Mode): mode is NameStyle => NAME_MODES.some((m) => m.id === mode);

function transform(text: string, mode: Mode | null): string {
  if (!text || !mode) return text;
  return isNameMode(mode) ? convertNames(text, mode) : convertProse(text, mode);
}

const SAMPLE_TEXT =
  "the quick brown fox jumps over the lazy dog. it did not wait for NASA.";

export default function CaseConverter() {
  const [inputText, setInputText, { isSaved, hasStoredValue, clearStorage }] =
    useToolStorage<string>("case-converter", "text", SAMPLE_TEXT);

  const [mode, setMode] = useToolStorage<Mode | null>(
    "case-converter",
    "mode",
    "title"
  );

  const outputText = useMemo(() => transform(inputText, mode), [inputText, mode]);
  const { copied, copy } = useCopyFeedback();

  const copyToClipboard = async () => {
    if (!outputText) return;
    const ok = await copy(outputText);
    if (ok) toast.success("Copied converted text to clipboard!");
  };

  const clearText = () => {
    clearStorage();
    setInputText("");
    toast.info("Cleared text");
  };

  const activeLabel = [...PROSE_MODES, ...NAME_MODES].find((m) => m.id === mode)?.label;

  const renderModes = (modes: { id: Mode; label: string }[], columns: string) => (
    <div className={cn("grid grid-cols-2 sm:grid-cols-3 gap-2", columns)}>
      {modes.map((m) => (
        <Button
          key={m.id}
          type="button"
          variant={mode === m.id ? "default" : "outline"}
          size="sm"
          aria-pressed={mode === m.id}
          onClick={() => setMode(m.id)}
          className={cn(
            "h-10 text-xs font-semibold rounded-xl transition-all duration-200 gap-1.5",
            mode === m.id ? "shadow-sm" : "hover:border-primary/50"
          )}
        >
          <span className="truncate">{m.label}</span>
        </Button>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Mode Buttons */}
      <div role="group" aria-labelledby="case-converter-prose" className="space-y-2">
        <p id="case-converter-prose" className="text-sm font-medium">Text</p>
        {renderModes(PROSE_MODES, "lg:grid-cols-6")}
      </div>
      <div role="group" aria-labelledby="case-converter-names" className="space-y-2">
        <p id="case-converter-names" className="text-sm font-medium">
          Names in code <span className="font-normal text-muted-foreground">(one name per line)</span>
        </p>
        {renderModes(NAME_MODES, "lg:grid-cols-7")}
      </div>

      {/* Editor & Action Bar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/20 border border-border/50 p-2.5 sm:p-3 rounded-xl">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setInputText(SAMPLE_TEXT)}
              className="h-7 text-xs font-semibold rounded-lg"
            >
              <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Sample
            </Button>
            {activeLabel && (
              <span role="status" className="text-xs text-muted-foreground">
                Result in <strong className="text-foreground">{activeLabel}</strong>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ToolAutoSaveIndicator
              isSaved={isSaved}
              hasStoredValue={hasStoredValue}
              onClear={clearText}
            />
            {inputText && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearText}
                className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" /> Clear
              </Button>
            )}
            <Button
              onClick={copyToClipboard}
              disabled={!outputText}
              size="sm"
              className="h-7 text-xs font-semibold rounded-lg gap-1.5 px-3"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? "Copied!" : "Copy Result"}
            </Button>
          </div>
        </div>

        {/* Input and converted result side by side */}
        <div className="grid gap-3 lg:grid-cols-2">
        <Textarea
          aria-label="Your text"
          value={inputText}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setInputText(e.target.value)
          }
          placeholder="Type or paste your text here..."
          className="min-h-[200px] lg:min-h-[300px] text-base p-4 sm:p-6 bg-background/60 border-border/50 focus-visible:ring-primary/30 rounded-xl transition-all resize-none shadow-xs font-sans leading-relaxed"
        />
        <Textarea
          aria-label="Converted text"
          readOnly
          value={outputText}
          placeholder="The converted text appears here."
          className="min-h-[200px] lg:min-h-[300px] text-base p-4 sm:p-6 bg-muted/20 border-border/50 focus-visible:ring-primary/30 rounded-xl transition-all resize-none shadow-xs font-sans leading-relaxed"
        />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-muted/20 border border-border/40 rounded-xl text-center">
          <span className="text-xl font-bold text-foreground block">
            {inputText.length}
          </span>
          <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
            Characters
          </span>
        </div>

        <div className="p-3 bg-muted/20 border border-border/40 rounded-xl text-center">
          <span className="text-xl font-bold text-foreground block">
            {inputText.trim() ? inputText.trim().split(/\s+/).length : 0}
          </span>
          <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
            Words
          </span>
        </div>

        <div className="p-3 bg-muted/20 border border-border/40 rounded-xl text-center">
          <span className="text-xl font-bold text-foreground block">
            {inputText.split("\n").filter((l) => l.trim()).length}
          </span>
          <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
            Lines
          </span>
        </div>
      </div>
    </div>
  );
}
