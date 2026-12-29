"use client";

import { useState } from "react";
import UniversalUnitConverter from "@/components/tools/built-ins/UniversalUnitConverter";
import { ToolPanel } from "@/components/tools/shared/design-system";
import { SelectField } from "@/components/tools/units/SelectField";
import type { UnitPreset } from "@/lib/units/unit-presets";

const QUANTITIES: { value: UnitPreset; label: string }[] = [
	{ value: "length", label: "Length and distance" },
	{ value: "mass", label: "Weight and mass" },
	{ value: "temperature", label: "Temperature" },
	{ value: "volume", label: "Volume and cooking measures" },
	{ value: "area", label: "Area and land" },
	{ value: "speed", label: "Speed" },
	{ value: "time", label: "Time" },
	{ value: "digital", label: "Data size" },
	{ value: "fuelEconomy", label: "Fuel economy" },
	{ value: "energy", label: "Energy" },
	{ value: "power", label: "Power" },
	{ value: "pressure", label: "Pressure" },
	{ value: "torque", label: "Torque" },
	{ value: "flowVolume", label: "Flow rate" },
	{ value: "angle", label: "Angle" },
	{ value: "frequency", label: "Frequency" },
	{ value: "voltage", label: "Voltage" },
	{ value: "current", label: "Electric current" },
];

/** Every quantity on one page. Both unit lists only hold units of the chosen quantity, so they always match. */
export default function AllUnitsConverter() {
	const [quantity, setQuantity] = useState<UnitPreset>("length");
	return (
		<UniversalUnitConverter
			key={quantity}
			preset={quantity}
			header={
				<ToolPanel>
					<SelectField
						id="quantity-u"
						label="What are you converting?"
						value={quantity}
						options={QUANTITIES}
						onChange={(value) => setQuantity(value as UnitPreset)}
						className="w-full sm:max-w-sm"
					/>
				</ToolPanel>
			}
		/>
	);
}
