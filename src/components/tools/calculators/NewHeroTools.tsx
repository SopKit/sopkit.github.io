"use client";

/** Calculators and converters that share one import path; each lives in its own file. */

/* 1. NPS Calculator ---------------------------------------------------- */

export { default as NpsCalculator } from "./NpsCalculator";

/* 2. Sukanya Samriddhi Yojana ------------------------------------------ */

export { default as SukanyaCalculator } from "./SukanyaCalculator";

/* 3. Notice Period Calculator ------------------------------------------ */

export { default as NoticePeriodCalculator } from "./NoticePeriodCalculator";

/* 4. Salary Hike Calculator -------------------------------------------- */

export { default as SalaryHikeCalculator } from "./SalaryHikeCalculator";

/* 5. Marks to Percentage ----------------------------------------------- */

export { default as MarksPercentageCalculator } from "./MarksPercentageCalculator";

/* 6. IFSC Code Validator ----------------------------------------------- */

export { default as IfscValidator } from "./IfscFormatChecker";

/* 7. UPI ID Validator --------------------------------------------------- */

export { default as UpiValidator } from "./UpiIdChecker";

/* 8. Indian Number Formatter ------------------------------------------- */

export { default as IndianNumberFormatter } from "./IndianNumberFormatter";

/* 9. Data Size Converter ------------------------------------------------ */

export { DataSizeConverter } from "@/components/tools/units/DataSizeConverter";

/* 10. Paper Size Converter ---------------------------------------------- */

export { PaperSizeConverter } from "@/components/tools/units/PaperSizeConverter";

/* 11. .env File Converter and 12. Snowflake ID Decoder */

export { default as EnvFileConverter } from "@/components/tools/developer/EnvFileConverterTool";
export { default as SnowflakeDecoder } from "@/components/tools/developer/SnowflakeDecoderTool";

/* 13. Typing Speed Test -------------------------------------------------- */

export { default as TypingSpeedTest } from "@/components/tools/utilities/TypingSpeedTest";

/* 14. Quotation Generator ----------------------------------------------- */

export { QuotationGenerator } from "@/components/tools/business/QuotationGenerator";
