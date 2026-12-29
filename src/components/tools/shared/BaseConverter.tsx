"use client";

import React, { useMemo, useState } from "react";
import { ArrowRightLeft, Check, ClipboardPaste, Copy, Download, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  ToolField,
  ToolGrid,
  ToolModeTabs,
  ToolPanel,
  ToolSectionTitle,
  ToolShell,
} from "@/components/tools/shared/design-system";
import { ToolAutoSaveIndicator } from "@/components/tools/shared/ToolAutoSaveIndicator";
import { useToolStorage } from "@/hooks/useToolStorage";
import { type Converted, type DecimalCodes, type Separator, convertNumbers, decodeText, encodeText } from "@/lib/text/base-convert";

export type BaseConverterKind =
  | "ascii-to-binary"
  | "binary-to-text"
  | "binary-to-decimal"
  | "binary-to-hex"
  | "binary-to-octal"
  | "decimal-to-text"
  | "ascii-to-text"
  | "decimal-to-hex"
  | "binary-to-ascii"
  | "decimal-to-binary"
  | "decimal-to-octal"
  | "text-to-binary"
  | "text-to-hex"
  | "text-to-octal"
  | "text-to-decimal"
  | "text-to-ascii"
  | "hex-to-text"
  | "hex-to-binary"
  | "hex-to-decimal"
  | "hex-to-octal"
  | "octal-to-text"
  | "octal-to-binary"
  | "octal-to-decimal"
  | "octal-to-hex";

interface BaseConverterProps {
  inputPlaceholder?: string;
  outputPlaceholder?: string;
  converterKind: BaseConverterKind;
}

const KIND_METADATA: Record<
  BaseConverterKind,
  {
    inputTitle: string;
    outputTitle: string;
    inputDesc: string;
    outputDesc: string;
    sample: string;
    isTextInput: boolean;
    isTextOutput: boolean;
  }
> = {
  "ascii-to-binary": {
    inputTitle: "ASCII Text",
    outputTitle: "8-Bit Binary",
    inputDesc: "Plain text characters",
    outputDesc: "UTF-8 bytes, 8 bits each",
    sample: "Hello World",
    isTextInput: true,
    isTextOutput: false,
  },
  "binary-to-ascii": {
    inputTitle: "Binary Stream",
    outputTitle: "ASCII Text",
    inputDesc: "Binary octets (e.g. 01001000 01100101)",
    outputDesc: "The characters those bytes stand for",
    sample: "01001000 01100101 01101100 01101100 01101111",
    isTextInput: false,
    isTextOutput: true,
  },
  "ascii-to-text": {
    inputTitle: "ASCII Decimal Codes",
    outputTitle: "Plain Text",
    inputDesc: "Base-10 character numbers (e.g. 72 101 108 108 111)",
    outputDesc: "Decoded text string",
    sample: "72 101 108 108 111 32 87 111 114 108 100",
    isTextInput: false,
    isTextOutput: true,
  },
  "text-to-ascii": {
    inputTitle: "Plain Text",
    outputTitle: "ASCII Decimal Codes",
    inputDesc: "Plain text characters",
    outputDesc: "Decimal character codes",
    sample: "Hello World",
    isTextInput: true,
    isTextOutput: false,
  },
  "binary-to-text": {
    inputTitle: "Binary Bytes",
    outputTitle: "Plain Text",
    inputDesc: "8-bit binary byte sequences",
    outputDesc: "Decoded plain text",
    sample: "01010011 01101111 01110000 01001011 01101001 01110100",
    isTextInput: false,
    isTextOutput: true,
  },
  "text-to-binary": {
    inputTitle: "Plain Text",
    outputTitle: "Binary Octets",
    inputDesc: "Plain text characters",
    outputDesc: "UTF-8 bytes, 8 bits each",
    sample: "SopKit",
    isTextInput: true,
    isTextOutput: false,
  },
  "binary-to-decimal": {
    inputTitle: "Binary Numbers",
    outputTitle: "Decimal Numbers",
    inputDesc: "Base-2 binary integers",
    outputDesc: "Base-10 decimal integers",
    sample: "1010 1100 1111 10000 100000",
    isTextInput: false,
    isTextOutput: false,
  },
  "decimal-to-binary": {
    inputTitle: "Decimal Numbers",
    outputTitle: "Binary Numbers",
    inputDesc: "Base-10 integer values",
    outputDesc: "Base-2 binary representations",
    sample: "10 42 128 255 1024",
    isTextInput: false,
    isTextOutput: false,
  },
  "binary-to-hex": {
    inputTitle: "Binary Numbers",
    outputTitle: "Hexadecimal Bytes",
    inputDesc: "Base-2 binary sequences",
    outputDesc: "Base-16 hex values",
    sample: "11111111 10101010 01010101 00110011",
    isTextInput: false,
    isTextOutput: false,
  },
  "hex-to-binary": {
    inputTitle: "Hexadecimal Bytes",
    outputTitle: "Binary Bytes",
    inputDesc: "Base-16 hex digits (e.g. FF AA 55)",
    outputDesc: "Four bits per hex digit, in groups of eight",
    sample: "FF AA 55 0F",
    isTextInput: false,
    isTextOutput: false,
  },
  "binary-to-octal": {
    inputTitle: "Binary Numbers",
    outputTitle: "Octal Values",
    inputDesc: "Base-2 binary sequences",
    outputDesc: "Base-8 octal values",
    sample: "11111111 10101010 01111111",
    isTextInput: false,
    isTextOutput: false,
  },
  "octal-to-binary": {
    inputTitle: "Octal Values",
    outputTitle: "Binary Values",
    inputDesc: "Base-8 octal values (0-7)",
    outputDesc: "Base-2 binary digits",
    sample: "377 252 77",
    isTextInput: false,
    isTextOutput: false,
  },
  "decimal-to-text": {
    inputTitle: "Decimal Character Codes",
    outputTitle: "Plain Text",
    inputDesc: "ASCII/Unicode decimal codepoints",
    outputDesc: "Decoded text characters",
    sample: "83 111 112 75 105 116",
    isTextInput: false,
    isTextOutput: true,
  },
  "text-to-decimal": {
    inputTitle: "Plain Text",
    outputTitle: "Decimal Codes",
    inputDesc: "Plain text characters",
    outputDesc: "Decimal codepoint values",
    sample: "SopKit",
    isTextInput: true,
    isTextOutput: false,
  },
  "decimal-to-hex": {
    inputTitle: "Decimal Numbers",
    outputTitle: "Hexadecimal Values",
    inputDesc: "Base-10 integer numbers",
    outputDesc: "Base-16 hex numbers",
    sample: "255 128 42 16 1024",
    isTextInput: false,
    isTextOutput: false,
  },
  "hex-to-decimal": {
    inputTitle: "Hexadecimal Values",
    outputTitle: "Decimal Numbers",
    inputDesc: "Base-16 hex numbers (e.g. FF 80 2A)",
    outputDesc: "Base-10 decimal numbers",
    sample: "FF 80 2A 10 400",
    isTextInput: false,
    isTextOutput: false,
  },
  "decimal-to-octal": {
    inputTitle: "Decimal Numbers",
    outputTitle: "Octal Values",
    inputDesc: "Base-10 integer numbers",
    outputDesc: "Base-8 octal values",
    sample: "255 128 64 32",
    isTextInput: false,
    isTextOutput: false,
  },
  "octal-to-decimal": {
    inputTitle: "Octal Values",
    outputTitle: "Decimal Numbers",
    inputDesc: "Base-8 octal values (0-7)",
    outputDesc: "Base-10 decimal numbers",
    sample: "377 200 100 40",
    isTextInput: false,
    isTextOutput: false,
  },
  "hex-to-text": {
    inputTitle: "Hexadecimal Bytes",
    outputTitle: "Plain Text",
    inputDesc: "Hex byte pairs (e.g. 53 6F 70 4B 69 74 or 536F704B6974)",
    outputDesc: "Decoded text string",
    sample: "53 6F 70 4B 69 74",
    isTextInput: false,
    isTextOutput: true,
  },
  "text-to-hex": {
    inputTitle: "Plain Text",
    outputTitle: "Hexadecimal Bytes",
    inputDesc: "Plain text characters",
    outputDesc: "UTF-8 bytes, two hex digits each",
    sample: "SopKit",
    isTextInput: true,
    isTextOutput: false,
  },
  "hex-to-octal": {
    inputTitle: "Hexadecimal Values",
    outputTitle: "Octal Values",
    inputDesc: "Base-16 hex numbers",
    outputDesc: "Base-8 octal numbers",
    sample: "FF A0 7F 3B",
    isTextInput: false,
    isTextOutput: false,
  },
  "octal-to-hex": {
    inputTitle: "Octal Values",
    outputTitle: "Hexadecimal Values",
    inputDesc: "Base-8 octal numbers",
    outputDesc: "Base-16 hex numbers",
    sample: "377 240 177 73",
    isTextInput: false,
    isTextOutput: false,
  },
  "octal-to-text": {
    inputTitle: "Octal Codes",
    outputTitle: "Plain Text",
    inputDesc: "Octal byte values (e.g. 123 157 160)",
    outputDesc: "Decoded plain text",
    sample: "123 157 160 113 151 164",
    isTextInput: false,
    isTextOutput: true,
  },
  "text-to-octal": {
    inputTitle: "Plain Text",
    outputTitle: "Octal Codes",
    inputDesc: "Plain text characters",
    outputDesc: "UTF-8 bytes, three octal digits each",
    sample: "SopKit",
    isTextInput: true,
    isTextOutput: false,
  },
};

const RECIPROCAL_MAP: Partial<
  Record<BaseConverterKind, { kind: BaseConverterKind; label: string }>
> = {
  "ascii-to-binary": { kind: "binary-to-ascii", label: "Binary to ASCII" },
  "binary-to-ascii": { kind: "ascii-to-binary", label: "ASCII to Binary" },
  "ascii-to-text": { kind: "text-to-ascii", label: "Text to ASCII" },
  "text-to-ascii": { kind: "ascii-to-text", label: "ASCII to Text" },
  "binary-to-text": { kind: "text-to-binary", label: "Text to Binary" },
  "text-to-binary": { kind: "binary-to-text", label: "Binary to Text" },
  "binary-to-decimal": { kind: "decimal-to-binary", label: "Decimal to Binary" },
  "decimal-to-binary": { kind: "binary-to-decimal", label: "Binary to Decimal" },
  "binary-to-hex": { kind: "hex-to-binary", label: "Hex to Binary" },
  "hex-to-binary": { kind: "binary-to-hex", label: "Binary to Hex" },
  "binary-to-octal": { kind: "octal-to-binary", label: "Octal to Binary" },
  "octal-to-binary": { kind: "binary-to-octal", label: "Binary to Octal" },
  "decimal-to-text": { kind: "text-to-decimal", label: "Text to Decimal" },
  "text-to-decimal": { kind: "decimal-to-text", label: "Decimal to Text" },
  "decimal-to-hex": { kind: "hex-to-decimal", label: "Hex to Decimal" },
  "hex-to-decimal": { kind: "decimal-to-hex", label: "Decimal to Hex" },
  "decimal-to-octal": { kind: "octal-to-decimal", label: "Octal to Decimal" },
  "octal-to-decimal": { kind: "decimal-to-octal", label: "Decimal to Octal" },
  "hex-to-text": { kind: "text-to-hex", label: "Text to Hex" },
  "text-to-hex": { kind: "hex-to-text", label: "Hex to Text" },
  "hex-to-octal": { kind: "octal-to-hex", label: "Octal to Hex" },
  "octal-to-hex": { kind: "hex-to-octal", label: "Hex to Octal" },
  "octal-to-text": { kind: "text-to-octal", label: "Text to Octal" },
  "text-to-octal": { kind: "octal-to-text", label: "Octal to Text" },
};

const BASES = { binary: 2, octal: 8, decimal: 10, hex: 16 } as const;
type NumberName = keyof typeof BASES;

const isNumberName = (name: string): name is NumberName => name in BASES;

/** "Text" and "ASCII" mean characters, except in ASCII to Text and Text to ASCII, where ASCII means decimal codes. */
function convertByKind(kind: BaseConverterKind, input: string, separator: Separator, codes: DecimalCodes): Converted {
  const [from, to] = kind.split("-to-");
  if (kind === "text-to-ascii") return encodeText(input, 10, separator, codes);
  if (kind === "ascii-to-text") return decodeText(input, 10, codes);
  if (isNumberName(from)) return isNumberName(to) ? convertNumbers(input, BASES[from], BASES[to], separator) : decodeText(input, BASES[from], codes);
  return encodeText(input, BASES[to as NumberName], separator, codes);
}

const VISIBLE: Record<string, string> = { " ": "\u2423", "\n": "\u21b5", "\t": "\u21e5" };
const ROW_LIMIT = 24;

function characterRows(text: string) {
  const encoder = new TextEncoder();
  const rows: { glyph: string; code: number; bytes: number[] }[] = [];
  for (const glyph of text) {
    if (rows.length === ROW_LIMIT) break;
    rows.push({ glyph: VISIBLE[glyph] ?? glyph, code: glyph.codePointAt(0) ?? 0, bytes: Array.from(encoder.encode(glyph)) });
  }
  return rows;
}

const inBase = (bytes: number[], base: number, width: number) =>
  bytes.map((byte) => byte.toString(base).toUpperCase().padStart(width, "0")).join(" ");

interface Entry {
  kind: BaseConverterKind;
  text: string;
}

export default function BaseConverter({ inputPlaceholder, outputPlaceholder, converterKind }: BaseConverterProps) {
  const first = useMemo<Entry>(() => ({ kind: converterKind, text: KIND_METADATA[converterKind].sample }), [converterKind]);
  // The direction is stored with the text: after Swap the same digits mean something else.
  const [entry, setEntry, storageMeta] = useToolStorage<Entry>(`converter-${converterKind}`, "entry", first);
  const [delimiter, setDelimiter] = useState<Separator>("space");
  const [codes, setCodes] = useState<DecimalCodes>("code-points");
  const [isCopied, setIsCopied] = useState(false);

  const kind = entry.kind in KIND_METADATA ? entry.kind : converterKind;
  const input = entry.text;
  const meta = KIND_METADATA[kind];
  const reciprocal = RECIPROCAL_MAP[kind];
  const setInput = (text: string) => setEntry({ kind, text });
  const hasCodes = ["ascii-to-text", "text-to-ascii", "decimal-to-text", "text-to-decimal"].includes(kind);

  const result = useMemo<Converted & { error?: string }>(() => {
    if (!(meta.isTextInput ? input : input.trim())) return { output: "" };
    try {
      return convertByKind(kind, input, delimiter, hasCodes ? codes : "bytes");
    } catch (error) {
      return { output: "", error: error instanceof Error ? error.message : "These values could not be read." };
    }
  }, [kind, input, delimiter, codes, hasCodes, meta.isTextInput]);
  const { output } = result;

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setIsCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      toast.error("The browser blocked copying. Select the result and copy it by hand.");
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setInput(text);
    } catch {
      toast.error("The browser did not allow reading the clipboard. Press Ctrl+V in the box instead.");
    }
  };

  const handleDownload = () => {
    if (!output) return;
    const url = URL.createObjectURL(new Blob([output], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${kind}-output.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSwap = () => {
    if (!reciprocal) return;
    setEntry({ kind: reciprocal.kind, text: output || KIND_METADATA[reciprocal.kind].sample });
  };

  const rows = useMemo(
    () => characterRows(meta.isTextInput ? input : meta.isTextOutput ? output : ""),
    [input, output, meta.isTextInput, meta.isTextOutput],
  );
  const inputBytes = useMemo(() => new TextEncoder().encode(input).length, [input]);
  const inputCharacters = useMemo(() => Array.from(input).length, [input]);
  const outputCount = meta.isTextOutput
    ? `${Array.from(output).length} characters`
    : `${output.trim() ? output.trim().split(/[\s,]+/).length : 0} values`;

  return (
    <ToolShell className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <ToolAutoSaveIndicator
          isSaved={storageMeta.isSaved}
          hasStoredValue={storageMeta.hasStoredValue}
          onClear={() => setInput("")}
        />
        {reciprocal && (
          <Button variant="outline" size="sm" onClick={handleSwap} className="gap-1.5" title={`Change to ${reciprocal.label}`}>
            <ArrowRightLeft aria-hidden="true" className="h-3.5 w-3.5" />
            Swap
          </Button>
        )}
      </div>

      <ToolGrid className="grid-cols-1 lg:grid-cols-2 gap-6">
        <ToolPanel>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <ToolSectionTitle title={meta.inputTitle} subtitle={meta.inputDesc} />
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={() => setInput(meta.sample)} className="gap-1">
                <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                Sample
              </Button>
              <Button variant="ghost" size="sm" onClick={handlePaste} className="gap-1">
                <ClipboardPaste aria-hidden="true" className="h-3.5 w-3.5" />
                Paste
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setInput("")} disabled={!input} aria-label="Clear the input">
                <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
          <Textarea
            aria-label={meta.inputTitle}
            placeholder={inputPlaceholder || `Type or paste ${meta.inputTitle.toLowerCase()}`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="min-h-[200px] font-mono text-sm leading-relaxed"
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{inputCharacters} characters</span>
            {meta.isTextInput && <span>{inputBytes} bytes in UTF-8</span>}
          </div>
          {!meta.isTextOutput && (
            <ToolField label="Output delimiter">
              <ToolModeTabs
                ariaLabel="Output delimiter"
                value={delimiter}
                onChange={(value) => setDelimiter(value as Separator)}
                tabs={[
                  { value: "space", label: "Space" },
                  { value: "comma", label: "Comma" },
                  { value: "newline", label: "Newline" },
                  { value: "none", label: "None" },
                ]}
              />
            </ToolField>
          )}
          {hasCodes && (
            <ToolField label="Codes are">
              <ToolModeTabs
                ariaLabel="Meaning of the decimal codes"
                value={codes}
                onChange={(value) => setCodes(value as DecimalCodes)}
                tabs={[
                  { value: "code-points", label: "Unicode code points" },
                  { value: "bytes", label: "UTF-8 bytes" },
                ]}
              />
            </ToolField>
          )}
        </ToolPanel>

        <ToolPanel>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <ToolSectionTitle title={meta.outputTitle} subtitle={meta.outputDesc} />
            <div className="flex items-center gap-1.5">
              <Button variant="outline" size="sm" onClick={handleCopy} disabled={!output} className="gap-1">
                {isCopied ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : <Copy aria-hidden="true" className="h-3.5 w-3.5" />}
                {isCopied ? "Copied" : "Copy"}
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownload} disabled={!output} className="gap-1">
                <Download aria-hidden="true" className="h-3.5 w-3.5" />
                Download
              </Button>
            </div>
          </div>
          <Textarea
            aria-label={meta.outputTitle}
            placeholder={outputPlaceholder || "The result appears here as you type"}
            value={output}
            readOnly
            className="min-h-[200px] font-mono text-sm leading-relaxed"
          />
          <p className="text-xs text-muted-foreground" aria-live="polite">{outputCount}</p>
          {result.error && <p role="alert" className="text-sm text-destructive">{result.error}</p>}
          {result.note && <p role="alert" className="text-sm text-(--color-text-secondary)">{result.note}</p>}
        </ToolPanel>
      </ToolGrid>

      {rows.length > 0 && (
        <ToolPanel>
          <div className="flex items-center justify-between gap-2">
            <ToolSectionTitle title="Character breakdown" subtitle="The code point of each character and its bytes in UTF-8" />
            <Badge variant="secondary" className="text-xs">{rows.length === ROW_LIMIT ? `First ${ROW_LIMIT}` : rows.length} characters</Badge>
          </div>
          <div className="overflow-x-auto rounded-xl border border-border/60" tabIndex={0} role="region" aria-label="Character breakdown table">
            <table className="w-full text-xs text-left font-mono">
              <thead className="bg-muted/70 text-muted-foreground border-b border-border/60">
                <tr>
                  {["Character", "Code point", "Hex bytes", "Binary bytes", "Octal bytes"].map((name) => (
                    <th key={name} scope="col" className="px-3 py-2 whitespace-nowrap">{name}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {rows.map((row, index) => (
                  <tr key={index}>
                    <td className="px-3 py-1.5 font-sans text-sm font-bold">{row.glyph}</td>
                    <td className="px-3 py-1.5 whitespace-nowrap">{row.code}</td>
                    <td className="px-3 py-1.5 whitespace-nowrap">{inBase(row.bytes, 16, 2)}</td>
                    <td className="px-3 py-1.5 whitespace-nowrap">{inBase(row.bytes, 2, 8)}</td>
                    <td className="px-3 py-1.5 whitespace-nowrap">{inBase(row.bytes, 8, 3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ToolPanel>
      )}
    </ToolShell>
  );
}
