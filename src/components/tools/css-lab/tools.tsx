"use client";

import type { LabDefinition } from "@/lib/css/lab/core";
import { flexbox } from "@/lib/css/lab/flex";
import { mesh } from "@/lib/css/lab/mesh";
import { pattern } from "@/lib/css/lab/pattern";
import { blob, noise } from "@/lib/css/lab/shapes";
import { button, neoBrutal, softUi } from "@/lib/css/lab/surfaces";
import { filters, gradientText, textShadow } from "@/lib/css/lab/text-effects";
import { CssLab } from "./CssLab";

const labTool = (definition: LabDefinition) =>
	function LabTool() {
		return <CssLab definition={definition} />;
	};

export const SoftUiTool = labTool(softUi);
export const NeoBrutalTool = labTool(neoBrutal);
export const ButtonTool = labTool(button);
export const BlobTool = labTool(blob);
export const NoiseTool = labTool(noise);
export const FilterTool = labTool(filters);
export const GradientTextTool = labTool(gradientText);
export const TextShadowTool = labTool(textShadow);
export const FlexboxTool = labTool(flexbox);
export const PatternTool = labTool(pattern);
export const MeshTool = labTool(mesh);
