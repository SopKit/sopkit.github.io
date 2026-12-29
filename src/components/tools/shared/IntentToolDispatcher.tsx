"use client";

import dynamic from "next/dynamic";
import React, { Suspense } from "react";
import { ToolShell } from "@/components/tools/shared/design-system/ToolShell";

const AIImageGeneratorTool = dynamic(() => import("@/components/tools/generators/AIImageGeneratorTool"), { ssr: false });
const AcademicGradesCalculator = dynamic(() => import("@/components/tools/calculators/AcademicGradesCalculator"), { ssr: false });
const AgeCalculatorTool = dynamic(() => import("@/components/tools/calculators/AgeCalculatorTool"), { ssr: false });
const AsciiArtGeneratorTool = dynamic(() => import("@/components/tools/generators/AsciiArtGeneratorTool"), { ssr: false });
const ColorPaletteGenerator = dynamic(() => import("@/components/tools/generators/ColorPaletteGenerator"), { ssr: false });
const MemeGenerator = dynamic(() => import("@/components/tools/generators/MemeGenerator"), { ssr: false });
const StoryIdeaGenerator = dynamic(() => import("@/components/tools/generators/StoryIdeaGenerator"), { ssr: false });
const PixelArtMaker = dynamic(() => import("@/components/tools/generators/PixelArtMaker"), { ssr: false });
const AvatarGenerator = dynamic(() => import("@/components/tools/generators/AvatarGenerator"), { ssr: false });
const AttendanceCalculator = dynamic(() => import("@/components/tools/calculators/AttendanceCalculator"), { ssr: false });
const NpsCalculator = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.NpsCalculator), { ssr: false });
const SukanyaCalculator = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.SukanyaCalculator), { ssr: false });
const NoticePeriodCalculator = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.NoticePeriodCalculator), { ssr: false });
const SalaryHikeCalculator = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.SalaryHikeCalculator), { ssr: false });
const MarksPercentageCalculator = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.MarksPercentageCalculator), { ssr: false });
const IfscValidator = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.IfscValidator), { ssr: false });
const UpiValidator = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.UpiValidator), { ssr: false });
const IndianNumberFormatter = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.IndianNumberFormatter), { ssr: false });
const DataSizeConverter = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.DataSizeConverter), { ssr: false });
const PaperSizeConverter = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.PaperSizeConverter), { ssr: false });
const EnvFileConverter = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.EnvFileConverter), { ssr: false });
const SnowflakeDecoder = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.SnowflakeDecoder), { ssr: false });
const TypingSpeedTest = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.TypingSpeedTest), { ssr: false });
const QuotationGenerator = dynamic(() => import("@/components/tools/calculators/NewHeroTools").then((m) => m.QuotationGenerator), { ssr: false });
const BackgroundRemoverTool = dynamic(() => import("@/components/tools/image/BackgroundRemoverTool"), { ssr: false });
const Base64ToImageTool = dynamic(() => import("@/components/tools/image/Base64ToImageTool"), { ssr: false });
const Base64Tool = dynamic(() => import("@/components/tools/developer/Base64Tool"), { ssr: false });
const PiiScrubber = dynamic(() => import("@/components/tools/privacy/PiiScrubber"), { ssr: false });
const EmailSubjectLineTester = dynamic(() => import("@/components/tools/privacy/EmailSubjectLineTester"), { ssr: false });
const AiTextDetector = dynamic(() => import("@/components/tools/privacy/AiTextDetector"), { ssr: false });
const EmailValidator = dynamic(() => import("@/components/tools/privacy/EmailValidator"), { ssr: false });
const SpamWordChecker = dynamic(() => import("@/components/tools/privacy/SpamWordChecker"), { ssr: false });
const PhishingUrlChecker = dynamic(() => import("@/components/tools/privacy/PhishingUrlChecker"), { ssr: false });
const PasswordStrengthChecker = dynamic(() => import("@/components/tools/privacy/PasswordStrengthChecker"), { ssr: false });
const SecurityHeadersChecker = dynamic(() => import("@/components/tools/privacy/SecurityHeadersChecker"), { ssr: false });
const SslCertificateChecker = dynamic(() => import("@/components/tools/privacy/SslCertificateChecker"), { ssr: false });
const DomainReputationChecker = dynamic(() => import("@/components/tools/privacy/DomainReputationChecker"), { ssr: false });
const CookieConsentGenerator = dynamic(() => import("@/components/tools/privacy/CookieConsentGenerator"), { ssr: false });
const GdprComplianceChecker = dynamic(() => import("@/components/tools/privacy/GdprComplianceChecker"), { ssr: false });
const DataRetentionPolicyGenerator = dynamic(() => import("@/components/tools/privacy/DataRetentionPolicyGenerator"), { ssr: false });
const EmailHeaderAnalyzer = dynamic(() => import("@/components/tools/privacy/EmailHeaderAnalyzer"), { ssr: false });
const AiImageDetector = dynamic(() => import("@/components/tools/privacy/AiImageDetector"), { ssr: false });
const DataBreachChecker = dynamic(() => import("@/components/tools/privacy/DataBreachChecker"), { ssr: false });
const EmailDeliverabilityChecker = dynamic(() => import("@/components/tools/privacy/EmailDeliverabilityChecker"), { ssr: false });
const PrivacyPolicyAuditor = dynamic(() => import("@/components/tools/privacy/PrivacyPolicyAuditor"), { ssr: false });
const EmailPreviewGenerator = dynamic(() => import("@/components/tools/privacy/EmailPreviewGenerator"), { ssr: false });
const SpamScoreChecker = dynamic(() => import("@/components/tools/privacy/SpamScoreChecker"), { ssr: false });
const ConsentManagementGenerator = dynamic(() => import("@/components/tools/privacy/ConsentManagementGenerator"), { ssr: false });
const BreachNotificationGenerator = dynamic(() => import("@/components/tools/privacy/BreachNotificationGenerator"), { ssr: false });
const DataAnonymizationReportGenerator = dynamic(() => import("@/components/tools/privacy/DataAnonymizationReportGenerator"), { ssr: false });
const CssGlassmorphismGenerator = dynamic(() => import("@/components/tools/developer/CssGlassmorphismGenerator"), { ssr: false });
const MarkdownTableGenerator = dynamic(() => import("@/components/tools/developer/MarkdownTableGenerator"), { ssr: false });
const JsonDiffChecker = dynamic(() => import("@/components/tools/developer/JsonDiffChecker"), { ssr: false });
const FreelanceHourlyRateCalculator = dynamic(() => import("@/components/tools/calculators/FreelanceHourlyRateCalculator"), { ssr: false });
const IpSubnetCalculator = dynamic(() => import("@/components/tools/developer/IpSubnetCalculator"), { ssr: false });
const BaseConverter = dynamic(() => import("@/components/tools/shared/BaseConverter"), { ssr: false });
const BioDataMaker = dynamic(() => import("@/components/tools/generators/BioDataMaker"), { ssr: false });
const BrowserDetectTool = dynamic(() => import("@/components/tools/built-ins/BrowserDetectTool"), { ssr: false });
const BuiltInCalculators = dynamic(() => import("@/components/tools/built-ins/BuiltInCalculators"), { ssr: false });
const BuiltInMarkup = dynamic(() => import("@/components/tools/built-ins/BuiltInMarkup"), { ssr: false });
const DevSpeedChallenge = dynamic(() => import("@/components/features/DevSpeedChallenge"), { ssr: false });
const ArchitectureCanvas = dynamic(() => import("@/components/features/ArchitectureCanvas"), { ssr: false });
const BuiltInSerialization = dynamic(() => import("@/components/tools/built-ins/BuiltInSerialization"), { ssr: false });
const CSSGradientTool = dynamic(() => import("@/components/tools/developer/CSSGradientTool"), { ssr: false });
const CSSShadowTool = dynamic(() => import("@/components/tools/developer/CSSShadowTool"), { ssr: false });
const CommaSeparatorTool = dynamic(() => import("@/components/tools/text/CommaSeparatorTool"), { ssr: false });
const CreditCardGeneratorTool = dynamic(() => import("@/components/tools/security/CreditCardGeneratorTool"), { ssr: false });
const CreditCardValidatorTool = dynamic(() => import("@/components/tools/security/CreditCardValidatorTool"), { ssr: false });
const DnsLookupTool = dynamic(() => import("@/components/tools/built-ins/DnsLookupTool"), { ssr: false });
const ExamPhotoResizer = dynamic(() => import("@/components/tools/exam/ExamPhotoResizer"), { ssr: false });
const FancyTextGenerator = dynamic(() => import("@/components/tools/text/FancyTextGenerator"), { ssr: false });
const LoveCalculator = dynamic(() => import("@/components/tools/calculators/LoveCalculator"), { ssr: false });
const TaxCalculator = dynamic(() => import("@/components/tools/calculators/TaxCalculator"), { ssr: false });
const TextToHandwriting = dynamic(() => import("@/components/tools/text/TextToHandwriting"), { ssr: false });
const ExifReaderTool = dynamic(() => import("@/components/tools/image/ExifReaderTool"), { ssr: false });
const FakeChatGeneratorTool = dynamic(() => import("@/components/tools/generators/FakeChatGeneratorTool"), { ssr: false });
const FaqSchemaGenerator = dynamic(() => import("@/components/tools/built-ins/FaqSchemaGenerator"), { ssr: false });
const FaviconGeneratorTool = dynamic(() => import("@/components/tools/image/FaviconGeneratorTool"), { ssr: false });
const FontGeneratorTool = dynamic(() => import("@/components/tools/generators/FontGeneratorTool"), { ssr: false });
const FormImageSizeChecker = dynamic(() => import("@/components/tools/exam/FormImageSizeChecker"), { ssr: false });
const GuitarTunerTool = dynamic(() => import("@/components/tools/audio/GuitarTunerTool"), { ssr: false });
const MetronomeTool = dynamic(() => import("@/components/tools/audio/MetronomeTool"), { ssr: false });
const NoiseGeneratorTool = dynamic(() => import("@/components/tools/audio/NoiseGeneratorTool"), { ssr: false });
const BinauralBeatsTool = dynamic(() => import("@/components/tools/audio/BinauralBeatsTool"), { ssr: false });
const VideoToGifTool = dynamic(() => import("@/components/tools/video/VideoToGifTool"), { ssr: false });
const AudioEqualizerTool = dynamic(() => import("@/components/tools/audio/AudioEqualizerTool"), { ssr: false });
const SpeechToTextTool = dynamic(() => import("@/components/tools/audio/SpeechToTextTool"), { ssr: false });
const AudioJoinerTool = dynamic(() => import("@/components/tools/audio/AudioJoinerTool"), { ssr: false });
const AiVideoSummarizerTool = dynamic(() => import("@/components/tools/video/AiVideoSummarizerTool"), { ssr: false });
const HashGeneratorTool = dynamic(() => import("@/components/tools/security/HashGeneratorTool"), { ssr: false });
const HindiTypingTool = dynamic(() => import("@/components/tools/text/HindiTypingTool"), { ssr: false });
const HtaccessGenerator = dynamic(() => import("@/components/tools/built-ins/HtaccessGenerator"), { ssr: false });
const IPLocationFinderTool = dynamic(() => import("@/components/tools/utilities/IPLocationFinderTool"), { ssr: false });
const ImageCompressorTool = dynamic(() => import("@/components/tools/image/ImageCompressorTool"), { ssr: false });
const ImageConverterTool = dynamic(() => import("@/components/tools/image/ImageConverterTool"), { ssr: false });
const ImagePillar = dynamic(() => import("@/components/pillars/ImagePillar"), { ssr: false });
const ImageResizerTool = dynamic(() => import("@/components/tools/image/ImageResizerTool"), { ssr: false });
const ImageToBase64Tool = dynamic(() => import("@/components/tools/image/ImageToBase64Tool"), { ssr: false });
const ImageToPDFTool = dynamic(() => import("@/components/tools/pdf/ImageToPDF"), { ssr: false });
const InternetSpeedTestTool = dynamic(() => import("@/components/tools/utilities/InternetSpeedTestTool"), { ssr: false });
const JSONMinifierTool = dynamic(() => import("@/components/tools/developer/JSONMinifierTool"), { ssr: false });
const JSONToSchemaTool = dynamic(() => import("@/components/tools/developer/JSONToSchemaTool"), { ssr: false });
const JpgToPdfExam = dynamic(() => import("@/components/tools/exam/JpgToPdfExam"), { ssr: false });
const JavaScriptNotebookTool = dynamic(() => import("@/components/tools/developer/JavaScriptNotebookTool"), { ssr: false });
const KrutiDevConverter = dynamic(() => import("@/components/tools/text/KrutiDevConverter"), { ssr: false });
const LeaveLetterGenerator = dynamic(() => import("@/components/tools/generators/LeaveLetterGenerator"), { ssr: false });
const LegalTemplateGenerator = dynamic(() => import("@/components/tools/built-ins/LegalTemplateGenerator"), { ssr: false });
const LineSorterTool = dynamic(() => import("@/components/tools/text/LineSorterTool"), { ssr: false });
const LogoGeneratorTool = dynamic(() => import("@/components/tools/image/LogoGeneratorTool"), { ssr: false });
const GeminiWatermarkRemover = dynamic(() => import("@/components/tools/image/GeminiWatermarkRemover"), { ssr: false });
const LoremIpsumGeneratorTool = dynamic(() => import("@/components/tools/generators/LoremIpsumGeneratorTool"), { ssr: false });
const MarkdownToText = dynamic(() => import("@/components/tools/text/MarkdownToText"), { ssr: false });
const MetaTagGenerator = dynamic(() => import("@/components/tools/built-ins/MetaTagGenerator"), { ssr: false });
const NumberToWordTool = dynamic(() => import("@/components/tools/text/NumberToWordTool"), { ssr: false });
const OpenGraphGenerator = dynamic(() => import("@/components/tools/built-ins/OpenGraphGenerator"), { ssr: false });
const PDFEditor = dynamic(() => import("@/components/tools/pdf/PDFEditor"), { ssr: false });
const PDFGrayscale = dynamic(() => import("@/components/tools/pdf/PDFGrayscale"), { ssr: false });
const PDFPillar = dynamic(() => import("@/components/pillars/PDFPillar"), { ssr: false });
const PDFRepair = dynamic(() => import("@/components/tools/pdf/PDFRepair"), { ssr: false });
const PDFToImage = dynamic(() => import("@/components/tools/pdf/PDFToImage"), { ssr: false });
const PDFToWord = dynamic(() => import("@/components/tools/pdf/PDFToWord"), { ssr: false });
const PanCardResizer = dynamic(() => import("@/components/tools/exam/PanCardResizer"), { ssr: false });
const PassportPhotoMaker = dynamic(() => import("@/components/tools/exam/PassportPhotoMaker"), { ssr: false });
const PasswordGeneratorTool = dynamic(() => import("@/components/tools/utilities/PasswordGeneratorTool"), { ssr: false });
const PdfCompressor200kb = dynamic(() => import("@/components/tools/exam/PdfCompressor200kb"), { ssr: false });
const PhotoCompressor50kb = dynamic(() => import("@/components/tools/exam/PhotoCompressor50kb"), { ssr: false });
const PhotoEnhancerTool = dynamic(() => import("@/components/tools/image/PhotoEnhancerTool"), { ssr: false });
const PhotoNameDateEditor = dynamic(() => import("@/components/tools/exam/PhotoNameDateEditor"), { ssr: false });
const PublicIpTool = dynamic(() => import("@/components/tools/built-ins/PublicIpTool"), { ssr: false });
const QrGeneratorPremium = dynamic(() => import("@/components/tools/utilities/QrGeneratorPremium"), { ssr: false });
const QrReaderPremium = dynamic(() => import("@/components/tools/utilities/QrReaderPremium"), { ssr: false });
const RemoveLineBreaksTool = dynamic(() => import("@/components/tools/text/RemoveLineBreaksTool"), { ssr: false });
const RentReceiptGenerator = dynamic(() => import("@/components/tools/generators/RentReceiptGenerator"), { ssr: false });
const ResignationLetterGenerator = dynamic(() => import("@/components/tools/generators/ResignationLetterGenerator"), { ssr: false });
const ResizeImageCm = dynamic(() => import("@/components/tools/image/ResizeImageCm"), { ssr: false });
const RgbHexConverter = dynamic(() => import("@/components/tools/built-ins/RgbHexConverter"), { ssr: false });
const RomanNumeralTool = dynamic(() => import("@/components/tools/built-ins/RomanNumeralTool"), { ssr: false });
const ScreenResolutionTool = dynamic(() => import("@/components/tools/built-ins/ScreenResolutionTool"), { ssr: false });
const SignatureResizer = dynamic(() => import("@/components/tools/exam/SignatureResizer"), { ssr: false });
const SlugTool = dynamic(() => import("@/components/tools/text/SlugTool"), { ssr: false });
const SrtToVttTool = dynamic(() => import("@/components/tools/text/SrtToVttTool"), { ssr: false });
const TagsFromTextTool = dynamic(() => import("@/components/tools/text/TagsFromTextTool"), { ssr: false });
const TextCompareTool = dynamic(() => import("@/components/tools/text/TextCompareTool"), { ssr: false });
const TextGeneratorTool = dynamic(() => import("@/components/tools/generators/TextGeneratorTool"), { ssr: false });
const TextRepeaterTool = dynamic(() => import("@/components/tools/text/TextRepeaterTool"), { ssr: false });
const TextToSpeechTool = dynamic(() => import("@/components/tools/audio/TextToSpeechTool"), { ssr: false });
const TwitterCardGenerator = dynamic(() => import("@/components/tools/built-ins/TwitterCardGenerator"), { ssr: false });
const URLShortenerTool = dynamic(() => import("@/components/tools/utilities/URLShortenerTool"), { ssr: false });
const UTMBuilderTool = dynamic(() => import("@/components/tools/utilities/UTMBuilderTool"), { ssr: false });
const UniversalUnitConverter = dynamic(() => import("@/components/tools/built-ins/UniversalUnitConverter"), { ssr: false });
const UrlCodecTool = dynamic(() => import("@/components/tools/built-ins/UrlCodecTool"), { ssr: false });
const UrlParserTool = dynamic(() => import("@/components/tools/built-ins/UrlParserTool"), { ssr: false });
const UserAgentTool = dynamic(() => import("@/components/tools/built-ins/UserAgentTool"), { ssr: false });
const UuidGeneratorTool = dynamic(() => import("@/components/tools/built-ins/UuidGeneratorTool"), { ssr: false });
const VideoConverterTool = dynamic(() => import("@/components/tools/video/VideoConverterTool"), { ssr: false });
const VideoEditorTool = dynamic(() => import("@/components/tools/video/VideoEditorTool"), { ssr: false });
const VttToSrtTool = dynamic(() => import("@/components/tools/text/VttToSrtTool"), { ssr: false });
const WordCounterTool = dynamic(() => import("@/components/tools/text/WordCounterTool"), { ssr: false });
const WordToNumberTool = dynamic(() => import("@/components/tools/text/WordToNumberTool"), { ssr: false });
const WordToPDF = dynamic(() => import("@/components/tools/pdf/WordToPDF"), { ssr: false });
const YoutubeThumbnailDownloader = dynamic(() => import("@/components/tools/youtube/YoutubeThumbnailDownloader"), { ssr: false });
const MidjourneyPromptBuilder = dynamic(() => import("@/components/tools/ai/MidjourneyPromptBuilder"), { ssr: false });
const AiPersonaPromptGenerator = dynamic(() => import("@/components/tools/ai/AiPersonaPromptGenerator"), { ssr: false });
const AiPromptImprover = dynamic(() => import("@/components/tools/ai/AiPromptImprover"), { ssr: false });
const PromptTemplateGenerator = dynamic(() => import("@/components/tools/ai/PromptTemplateGenerator"), { ssr: false });
const NegativePromptGenerator = dynamic(() => import("@/components/tools/ai/NegativePromptGenerator"), { ssr: false });
const ImagePromptExtender = dynamic(() => import("@/components/tools/ai/ImagePromptExtender"), { ssr: false });
const LlmOutputCleaner = dynamic(() => import("@/components/tools/ai/LlmOutputCleaner"), { ssr: false });
const TextChunkSplitter = dynamic(() => import("@/components/tools/ai/TextChunkSplitter"), { ssr: false });
const FewShotFormatter = dynamic(() => import("@/components/tools/ai/FewShotFormatter"), { ssr: false });
const PromptAbComparator = dynamic(() => import("@/components/tools/ai/PromptAbComparator"), { ssr: false });
const XmlPromptFormatter = dynamic(() => import("@/components/tools/ai/XmlPromptFormatter"), { ssr: false });

const FoodCostCalculatorTool = dynamic(() => import("@/components/tools/calculators/FoodCostCalculatorTool"), { ssr: false });
const RentAffordabilityCalculatorTool = dynamic(() => import("@/components/tools/calculators/RentAffordabilityCalculatorTool"), { ssr: false });
const HomeLoanEligibilityCalculatorTool = dynamic(() => import("@/components/tools/calculators/HomeLoanEligibilityCalculatorTool"), { ssr: false });
const PropertyRoiCalculatorTool = dynamic(() => import("@/components/tools/calculators/PropertyRoiCalculatorTool"), { ssr: false });
const CalorieDeficitCalculatorTool = dynamic(() => import("@/components/tools/calculators/CalorieDeficitCalculatorTool"), { ssr: false });
const ProteinIntakeCalculatorTool = dynamic(() => import("@/components/tools/calculators/ProteinIntakeCalculatorTool"), { ssr: false });
const BmiIdealWeightCalculatorTool = dynamic(() => import("@/components/tools/calculators/BmiIdealWeightCalculatorTool"), { ssr: false });
const WaterIntakeCalculatorTool = dynamic(() => import("@/components/tools/calculators/WaterIntakeCalculatorTool"), { ssr: false });
const ProfitMarginCalculatorTool = dynamic(() => import("@/components/tools/calculators/ProfitMarginCalculatorTool"), { ssr: false });
const UnitPriceCalculator = dynamic(() => import("@/components/tools/calculators/UnitPriceCalculator"), { ssr: false });
const InstagramBioGeneratorTool = dynamic(() => import("@/components/tools/generators/InstagramBioGeneratorTool"), { ssr: false });
const InstagramCaptionGeneratorTool = dynamic(() => import("@/components/tools/generators/InstagramCaptionGeneratorTool"), { ssr: false });
const HashtagGeneratorTool = dynamic(() => import("@/components/tools/generators/HashtagGeneratorTool"), { ssr: false });
const YoutubeTitleGeneratorTool = dynamic(() => import("@/components/tools/generators/YoutubeTitleGeneratorTool"), { ssr: false });
const YoutubeDescriptionGeneratorTool = dynamic(() => import("@/components/tools/generators/YoutubeDescriptionGeneratorTool"), { ssr: false });
const YoutubeThumbnailTextGeneratorTool = dynamic(() => import("@/components/tools/generators/YoutubeThumbnailTextGeneratorTool"), { ssr: false });
const SloganGeneratorTool = dynamic(() => import("@/components/tools/generators/SloganGeneratorTool"), { ssr: false });
const LogoIdeaGeneratorTool = dynamic(() => import("@/components/tools/generators/LogoIdeaGeneratorTool"), { ssr: false });
const GoogleBusinessProfileDescriptionGeneratorTool = dynamic(() => import("@/components/tools/generators/GoogleBusinessProfileDescriptionGeneratorTool"), { ssr: false });
const ReviewReplyGeneratorTool = dynamic(() => import("@/components/tools/generators/ReviewReplyGeneratorTool"), { ssr: false });
const RestaurantMenuDescriptionGeneratorTool = dynamic(() => import("@/components/tools/generators/RestaurantMenuDescriptionGeneratorTool"), { ssr: false });
const ClientProposalGeneratorTool = dynamic(() => import("@/components/tools/generators/ClientProposalGeneratorTool"), { ssr: false });
const PaymentReminderGeneratorTool = dynamic(() => import("@/components/tools/generators/PaymentReminderGeneratorTool"), { ssr: false });
const ProductDescriptionGeneratorTool = dynamic(() => import("@/components/tools/generators/ProductDescriptionGeneratorTool"), { ssr: false });
const RefundPolicyGeneratorTool = dynamic(() => import("@/components/tools/generators/RefundPolicyGeneratorTool"), { ssr: false });
const WhatsappLinkGeneratorTool = dynamic(() => import("@/components/tools/generators/WhatsAppLinkGeneratorTool"), { ssr: false });
const TermsAndConditionsGeneratorTool = dynamic(() => import("@/components/tools/built-ins/LegalTemplateGenerator"), { ssr: false });
const ResumeATSChecker = dynamic(() => import("@/components/tools/impl/ResumeATSChecker"), { ssr: false });
const JobMessageGenerator = dynamic(() => import("@/components/tools/impl/JobMessageGenerator"), { ssr: false });

const PDFMerger = dynamic(() => import("@/components/tools/pdf/PDFMerger"), { ssr: false });
const PDFPageDelete = dynamic(() => import("@/components/tools/pdf/PDFPageDelete"), { ssr: false });
const PDFCompressor = dynamic(() => import("@/components/tools/pdf/PDFCompressor"), { ssr: false });
const HTMLToPDF = dynamic(() => import("@/components/tools/pdf/HTMLToPDF"), { ssr: false });
const PDFPageNumbers = dynamic(() => import("@/components/tools/pdf/PDFPageNumbers"), { ssr: false });
const PDFWatermark = dynamic(() => import("@/components/tools/pdf/PDFWatermark"), { ssr: false });
const PDFMetadataEditor = dynamic(() => import("@/components/tools/pdf/PDFMetadataEditor"), { ssr: false });
const PDFSplitter = dynamic(() => import("@/components/tools/pdf/PDFSplitter"), { ssr: false });
const PDFRotation = dynamic(() => import("@/components/tools/pdf/PDFRotation"), { ssr: false });

const CircularImageCropTool = dynamic(() => import("@/components/tools/image/CircularImageCropTool"), { ssr: false });
const ImageWatermarkTool = dynamic(() => import("@/components/tools/image/ImageWatermarkTool"), { ssr: false });
const GifGeneratorTool = dynamic(() => import("@/components/tools/image/GifGeneratorTool"), { ssr: false });

const FinanceCalculators = dynamic(() => import("@/components/tools/impl/FinanceCalculators"), { ssr: false });
const SimpleInvoiceGenerator = dynamic(() => import("@/components/tools/generators/InvoiceGenerator"), { ssr: false });

const WebTools = dynamic(() => import("@/components/tools/impl/WebTools"), { ssr: false });

const BmrCalculatorTool = dynamic(() => import("@/components/tools/calculators/BmrCalculatorTool"), { ssr: false });
const BodyFatCalculatorTool = dynamic(() => import("@/components/tools/calculators/BodyFatCalculatorTool"), { ssr: false });
const DateDifferenceCalculatorTool = dynamic(() => import("@/components/tools/calculators/DateDifferenceCalculatorTool"), { ssr: false });
const EpfCalculatorTool = dynamic(() => import("@/components/tools/calculators/EpfCalculatorTool"), { ssr: false });
const GpaTo4ScaleConverterTool = dynamic(() => import("@/components/tools/calculators/GpaTo4ScaleConverterTool"), { ssr: false });
const GratuityCalculatorTool = dynamic(() => import("@/components/tools/calculators/GratuityCalculatorTool"), { ssr: false });
const MacroCalculatorTool = dynamic(() => import("@/components/tools/calculators/MacroCalculatorTool"), { ssr: false });
const RdCalculatorTool = dynamic(() => import("@/components/tools/calculators/RdCalculatorTool"), { ssr: false });
const TdeeCalculatorTool = dynamic(() => import("@/components/tools/calculators/TdeeCalculatorTool"), { ssr: false });
const WorkingDaysCalculatorTool = dynamic(() => import("@/components/tools/calculators/WorkingDaysCalculatorTool"), { ssr: false });
const CrontabGeneratorTool = dynamic(() => import("@/components/tools/developer/CrontabGeneratorTool"), { ssr: false });
const JsonToTypeScriptTool = dynamic(() => import("@/components/tools/developer/JsonToTypeScriptTool"), { ssr: false });
const YamlToJsonTool = dynamic(() => import("@/components/tools/developer/YamlToJsonTool"), { ssr: false });
const JsonToYamlTool = dynamic(() => import("@/components/tools/developer/JsonToYamlTool"), { ssr: false });
const RandomNameGeneratorTool = dynamic(() => import("@/components/tools/developer/RandomNameGeneratorTool"), { ssr: false });
const XmlFormatterTool = dynamic(() => import("@/components/tools/developer/XmlFormatterTool"), { ssr: false });
const SQLFormatterTool = dynamic(() => import("@/components/tools/developer/SQLFormatterTool"), { ssr: false });
const CodeFormatterTool = dynamic(() => import("@/components/tools/developer/CodeFormatterTool"), { ssr: false });
const UserAgentParserTool = dynamic(() => import("@/components/tools/developer/UserAgentParserTool"), { ssr: false });
const HtmlToXmlEntitiesTool = dynamic(() => import("@/components/tools/developer/HtmlToXmlEntitiesTool"), { ssr: false });
const CssBorderRadiusTool = dynamic(() => import("@/components/tools/developer/CssBorderRadiusTool"), { ssr: false });
const FfmpegCommandGenerator = dynamic(() => import("@/components/tools/developer/FfmpegCommandGenerator"), { ssr: false });
const FaviconGeneratorProTool = dynamic(() => import("@/components/tools/image/FaviconGeneratorProTool"), { ssr: false });
const ImageMetadataRemoverTool = dynamic(() => import("@/components/tools/image/ImageMetadataRemoverTool"), { ssr: false });
const ImageColorPicker = dynamic(() => import("@/components/tools/image/ImageColorPicker"), { ssr: false });
const YouTubeTitleCapitalizerTool = dynamic(() => import("@/components/tools/youtube/YouTubeTitleCapitalizerTool"), { ssr: false });
const YouTubeEmbedGeneratorTool = dynamic(() => import("@/components/tools/youtube/YouTubeEmbedGeneratorTool"), { ssr: false });
const YouTubeTimestampLinkGeneratorTool = dynamic(() => import("@/components/tools/youtube/YouTubeTimestampLinkGeneratorTool"), { ssr: false });
const YouTubeSubscribeLinkGeneratorTool = dynamic(() => import("@/components/tools/youtube/YouTubeSubscribeLinkGeneratorTool"), { ssr: false });
const YouTubeTitleLengthCheckerTool = dynamic(() => import("@/components/tools/youtube/YouTubeTitleLengthCheckerTool"), { ssr: false });
const YouTubeMoneyCalculatorTool = dynamic(() => import("@/components/tools/youtube/YouTubeMoneyCalculatorTool"), { ssr: false });
const EmojiTextGeneratorTool = dynamic(() => import("@/components/tools/text/EmojiTextGeneratorTool"), { ssr: false });
const MarkdownToHtmlTool = dynamic(() => import("@/components/tools/text/MarkdownToHtmlTool"), { ssr: false });
const MarkdownToPdfTool = dynamic(() => import("@/components/tools/text/MarkdownToPdfTool"), { ssr: false });
const RandomWordGeneratorTool = dynamic(() => import("@/components/tools/text/RandomWordGeneratorTool"), { ssr: false });
const RemoveDuplicatesTool = dynamic(() => import("@/components/tools/text/RemoveDuplicatesTool"), { ssr: false });
const TextReverserTool = dynamic(() => import("@/components/tools/text/TextReverserTool"), { ssr: false });
const UrlEncoderDecoderTool = dynamic(() => import("@/components/tools/text/UrlEncoderDecoderTool"), { ssr: false });
const StringLengthCalculatorTool = dynamic(() => import("@/components/tools/text/StringLengthCalculatorTool"), { ssr: false });
const SlugToTextTool = dynamic(() => import("@/components/tools/text/SlugToTextTool"), { ssr: false });
const WordFrequencyCounterTool = dynamic(() => import("@/components/tools/text/WordFrequencyCounterTool"), { ssr: false });
const CaseConverter = dynamic(() => import("@/components/tools/text/CaseConverter"), { ssr: false });
const ApiKeyTester = dynamic(() => import("@/components/tools/developer/ApiKeyTester"), { ssr: false });

const URLExtractorTool = dynamic(() => import("@/components/tools/text/URLExtractorTool"), { ssr: false });
const EntityExtractorTool = dynamic(() => import("@/components/tools/text/EntityExtractorTool"), { ssr: false });
const HtmlExtractorTool = dynamic(() => import("@/components/tools/text/HtmlExtractorTool"), { ssr: false });
const JsonPathExtractorTool = dynamic(() => import("@/components/tools/developer/JsonPathExtractorTool"), { ssr: false });
const RegexExtractorTool = dynamic(() => import("@/components/tools/developer/RegexExtractorTool"), { ssr: false });
const CsvColumnExtractorTool = dynamic(() => import("@/components/tools/developer/CsvColumnExtractorTool"), { ssr: false });

const SimpleInterestCalculator = dynamic(() => import("@/components/tools/calculators/SimpleInterestCalculator"), { ssr: false });
const RuleOf72Calculator = dynamic(() => import("@/components/tools/calculators/RuleOf72Calculator"), { ssr: false });
const VatCalculator = dynamic(() => import("@/components/tools/calculators/VatCalculator"), { ssr: false });
const EngineWorkspace = dynamic(() => import("@/components/tools/shared/EngineWorkspace"), { ssr: false });
const ModelWorkspace = dynamic(() => import("@/components/tools/workspaces/ModelWorkspace"), { ssr: false });
const ImageLayerWorkspace = dynamic(() => import("@/components/tools/workspaces/ImageLayerWorkspace"), { ssr: false });
const CsvStudioWorkspace = dynamic(() => import("@/components/tools/workspaces/CsvStudioWorkspace"), { ssr: false });
const JsonStudioWorkspace = dynamic(() => import("@/components/tools/workspaces/JsonStudioWorkspace"), { ssr: false });
const KeyboardTesterWorkspace = dynamic(() => import("@/components/tools/workspaces/KeyboardTesterWorkspace"), { ssr: false });
const PdfReaderWorkspace = dynamic(() => import("@/components/tools/workspaces/PdfReaderWorkspace"), { ssr: false });
const PdfOrganizerWorkspace = dynamic(() => import("@/components/tools/workspaces/PdfOrganizerWorkspace"), { ssr: false });
const JellyAesEncryptTool = dynamic(() => import("@/components/tools/workspaces/JellyAesEncryptTool"), { ssr: false });
const JellyImageCropResizeTool = dynamic(() => import("@/components/tools/workspaces/JellyImageCropResizeTool"), { ssr: false });
const JellyRegexTesterTool = dynamic(() => import("@/components/tools/workspaces/JellyRegexTesterTool"), { ssr: false });
const JellyNumberBaseTool = dynamic(() => import("@/components/tools/workspaces/JellyNumberBaseTool"), { ssr: false });
const JellyZipStudioTool = dynamic(() => import("@/components/tools/workspaces/JellyZipStudioTool"), { ssr: false });
const JellyFileInspectorTool = dynamic(() => import("@/components/tools/workspaces/JellyFileInspectorTool"), { ssr: false });
const PomodoroTimerComp = dynamic(() => import("@/components/tools/utilities/PomodoroTimer"), { ssr: false });
const TimeZoneConverterComp = dynamic(() => import("@/components/tools/utilities/TimeZoneConverter"), { ssr: false });
const HraExemptionComp = dynamic(() => import("@/components/tools/calculators/HraExemptionCalculator"), { ssr: false });
const PpfComp = dynamic(() => import("@/components/tools/calculators/PpfCalculator"), { ssr: false });
const StepUpSipComp = dynamic(() => import("@/components/tools/calculators/StepUpSipCalculator"), { ssr: false });
const CagrComp = dynamic(() => import("@/components/tools/calculators/CagrCalculator"), { ssr: false });
const SeoTitleGenerator = dynamic(() => import("@/components/tools/seo/SeoTitleGenerator"), { ssr: false });
const TipCalculator = dynamic(() => import("@/components/tools/calculators/TipCalculator"), { ssr: false });
const BrickCalculator = dynamic(() => import("@/components/tools/calculators/BrickCalculator"), { ssr: false });
const ConfidenceIntervalCalculator = dynamic(() => import("@/components/tools/calculators/ConfidenceIntervalCalculator"), { ssr: false });
const CpmCalculator = dynamic(() => import("@/components/tools/calculators/CpmCalculator"), { ssr: false });
const CurrencyConverter = dynamic(() => import("@/components/tools/calculators/CurrencyConverter"), { ssr: false });
const DiscountCalculator = dynamic(() => import("@/components/tools/calculators/DiscountCalculator"), { ssr: false });
const HtmlDecoderTool = dynamic(() => import("@/components/tools/developer/HtmlDecoderTool"), { ssr: false });
const HtmlEncoderTool = dynamic(() => import("@/components/tools/developer/HtmlEncoderTool"), { ssr: false });
const IcoToPngTool = dynamic(() => import("@/components/tools/image/IcoToPngTool"), { ssr: false });
const ImageDpiConverter = dynamic(() => import("@/components/tools/image/ImageDpiConverter"), { ssr: false });
const KeywordDensityChecker = dynamic(() => import("@/components/tools/seo/KeywordDensityChecker"), { ssr: false });
const PaintCalculator = dynamic(() => import("@/components/tools/calculators/PaintCalculator"), { ssr: false });
const PaypalFeeCalculator = dynamic(() => import("@/components/tools/calculators/PaypalFeeCalculator"), { ssr: false });
const ProbabilityCalculator = dynamic(() => import("@/components/tools/calculators/ProbabilityCalculator"), { ssr: false });
const TextToBinaryTool = dynamic(() => import("@/components/tools/developer/TextToBinaryTool"), { ssr: false });
const TileCalculator = dynamic(() => import("@/components/tools/calculators/TileCalculator"), { ssr: false });
const DocumentScannerTool = dynamic(() => import("@/components/tools/image/DocumentScannerTool"), { ssr: false });
const XlsxToPdf = dynamic(() => import("@/components/tools/pdf/XlsxToPdf"), { ssr: false });
const CsvMissing = dynamic(() => import("@/components/tools/workspaces/csv/CsvMissing"), { ssr: false });
const CsvSortFilter = dynamic(() => import("@/components/tools/workspaces/csv/CsvSortFilter"), { ssr: false });
const CsvCompare = dynamic(() => import("@/components/tools/workspaces/csv/CsvCompare"), { ssr: false });
const CsvAppend = dynamic(() => import("@/components/tools/workspaces/csv/CsvAppend"), { ssr: false });
const CsvSplit = dynamic(() => import("@/components/tools/workspaces/csv/CsvSplit"), { ssr: false });
const CsvDedupe = dynamic(() => import("@/components/tools/workspaces/csv/CsvDedupe"), { ssr: false });
const GpxToGeojson = dynamic(() => import("@/components/tools/workspaces/geo/GpxToGeojson"), { ssr: false });
const GeojsonToWkt = dynamic(() => import("@/components/tools/workspaces/geo/GeojsonToWkt"), { ssr: false });
const GitCommandsTool = dynamic(() => import("@/components/tools/developer/GitCommandsTool"), { ssr: false });
const AsciiTableTool = dynamic(() => import("@/components/tools/developer/AsciiTableTool"), { ssr: false });
const GitignoreGeneratorTool = dynamic(() => import("@/components/tools/developer/GitignoreGeneratorTool"), { ssr: false });
const ChmodCalculatorTool = dynamic(() => import("@/components/tools/developer/ChmodCalculatorTool"), { ssr: false });
const NameCaseTool = dynamic(() => import("@/components/tools/text/NameCaseTool"), { ssr: false });
const SentenceCaseTool = dynamic(() => import("@/components/tools/text/SentenceCaseTool"), { ssr: false });
const HexViewer = dynamic(() => import("@/components/tools/workspaces/files/HexViewer"), { ssr: false });
const PxToRemConverter = dynamic(() => import("@/components/tools/units/PxToRemConverter"), { ssr: false });
const SerpSnippetPreview = dynamic(() => import("@/components/tools/seo/SerpSnippetPreview"), { ssr: false });
const CharacterCounter = dynamic(() => import("@/components/tools/text/CharacterCounter"), { ssr: false });
const UnicodeStyleTool = dynamic(() => import("@/components/tools/text/UnicodeStyleTool"), { ssr: false });
const FancyToPlainText = dynamic(() => import("@/components/tools/text/FancyToPlainText"), { ssr: false });
const ReadabilityChecker = dynamic(() => import("@/components/tools/text/ReadabilityChecker"), { ssr: false });
const AspectRatioCalculator = dynamic(() => import("@/components/tools/units/AspectRatioCalculator"), { ssr: false });
const PrintSizeCalculator = dynamic(() => import("@/components/tools/units/PrintSizeCalculator"), { ssr: false });
const CssClipPathTool = dynamic(() => import("@/components/tools/developer/CssClipPathTool"), { ssr: false });
const FolderOverview = dynamic(() => import("@/components/tools/workspaces/files/FolderOverview"), { ssr: false });
const ResolutionCalculator = dynamic(() => import("@/components/tools/units/ResolutionCalculator"), { ssr: false });
const ScientificCalculator = dynamic(() => import("@/components/tools/calculators/ScientificCalculator"), { ssr: false });
const WeightedGradeCalculator = dynamic(() => import("@/components/tools/calculators/WeightedGradeCalculator"), { ssr: false });
const BusinessDocumentTool = dynamic(() => import("@/components/tools/business/BusinessDocumentTool"), { ssr: false });
const MetricCalculator = dynamic(() => import("@/components/tools/business/MetricCalculator"), { ssr: false });
const VoiceRecorderTool = dynamic(() => import("@/components/tools/audio/VoiceRecorderTool"), { ssr: false });
const AudioToMp3Tool = dynamic(() => import("@/components/tools/audio/AudioToMp3Tool"), { ssr: false });
const SignatureGenerator = dynamic(() => import("@/components/tools/generators/SignatureGenerator"), { ssr: false });
const CaesarCipher = dynamic(() => import("@/components/tools/text/CaesarCipher"), { ssr: false });
const NatoPhoneticAlphabet = dynamic(() => import("@/components/tools/text/NatoPhoneticAlphabet"), { ssr: false });
const HeicToPdf = dynamic(() => import("@/components/tools/pdf/HeicToPdf"), { ssr: false });
const EpubToPdf = dynamic(() => import("@/components/tools/pdf/EpubToPdf"), { ssr: false });
const SimpleTeraboxPlayer = dynamic(() => import("@/components/tools/video/SimpleTeraboxPlayer").then((m) => m.SimpleTeraboxPlayer), { ssr: false });
const MicTest = dynamic(() => import("@/components/tools/device/MicTest"), { ssr: false });
const SpeakerTest = dynamic(() => import("@/components/tools/device/SpeakerTest"), { ssr: false });
const WebcamTest = dynamic(() => import("@/components/tools/device/WebcamTest"), { ssr: false });
const GamepadTester = dynamic(() => import("@/components/tools/device/GamepadTester"), { ssr: false });
const CpsTest = dynamic(() => import("@/components/tools/device/CpsTest"), { ssr: false });
const MouseTest = dynamic(() => import("@/components/tools/device/MouseTest"), { ssr: false });
const ReactionTimeTest = dynamic(() => import("@/components/tools/device/ReactionTimeTest"), { ssr: false });
const RefreshRateTest = dynamic(() => import("@/components/tools/device/RefreshRateTest"), { ssr: false });
const DeadPixelTest = dynamic(() => import("@/components/tools/device/DeadPixelTest"), { ssr: false });
const OnlineNotepad = dynamic(() => import("@/components/tools/utilities/OnlineNotepad"), { ssr: false });
const Teleprompter = dynamic(() => import("@/components/tools/utilities/Teleprompter"), { ssr: false });
const CoinFlip = dynamic(() => import("@/components/tools/utilities/CoinFlip"), { ssr: false });
const HindiTypingTest = dynamic(() => import("@/components/tools/utilities/HindiTypingTest"), { ssr: false });
const MetaTagChecker = dynamic(() => import("@/components/tools/seo/MetaTagChecker"), { ssr: false });
const SwpCalculator = dynamic(() => import("@/components/tools/calculators/SwpCalculator"), { ssr: false });
const LumpsumCalculator = dynamic(() => import("@/components/tools/calculators/LumpsumCalculator"), { ssr: false });
const FinalGradeCalculator = dynamic(() => import("@/components/tools/calculators/FinalGradeCalculator"), { ssr: false });
const ConcreteCalculator = dynamic(() => import("@/components/tools/calculators/ConcreteCalculator"), { ssr: false });

interface RegistryEntry {
    component: React.ComponentType<any>;
    props: any;
    /** Set for components that leave the outer ToolShell to whoever renders them. */
    shell?: boolean;
}

// Tool id to component and props. Embeds (/embed-tool/?id=) always use this map, so each
// entry must match what the tool's own page renders: scripts/validate-dispatcher.ts compares them.
export const INTENT_TOOL_REGISTRY: Record<string, RegistryEntry> = {
    "url-extractor": { component: URLExtractorTool, props: {} },
    "email-extractor": { component: EntityExtractorTool, props: { mode: "email" } },
    "phone-number-extractor": { component: EntityExtractorTool, props: { mode: "phone" } },
    "ip-address-extractor": { component: EntityExtractorTool, props: { mode: "ip" } },
    "domain-extractor": { component: EntityExtractorTool, props: { mode: "domain" } },
    "html-link-extractor": { component: HtmlExtractorTool, props: { mode: "link" } },
    "html-image-extractor": { component: HtmlExtractorTool, props: { mode: "image" } },
    "html-meta-extractor": { component: HtmlExtractorTool, props: { mode: "meta" } },
    "json-path-extractor": { component: JsonPathExtractorTool, props: {} },
    "regex-extractor": { component: RegexExtractorTool, props: {} },
    "csv-column-extractor": { component: CsvColumnExtractorTool, props: {} },

    "domain-name-generator": { component: WebTools, props: { defaultTab: "domain" } },
    "website-cost-calculator": { component: WebTools, props: { defaultTab: "cost" } },
    "seo-title-meta-description-generator": { component: SeoTitleGenerator, props: {} },
    // Health & Fitness
    "bmr-calculator": { component: BmrCalculatorTool, props: {} },
    "tdee-calculator": { component: TdeeCalculatorTool, props: {} },
    "macro-calculator": { component: MacroCalculatorTool, props: {} },
    "ideal-body-weight-calculator": { component: BmiIdealWeightCalculatorTool, props: {} },
    "body-fat-calculator": { component: BodyFatCalculatorTool, props: {} },
    // Developer & Data
    "uuid-generator": { component: UuidGeneratorTool, props: {} },
    "slug-generator": { component: SlugTool, props: {} },
    "json-to-typescript": { component: JsonToTypeScriptTool, props: {} },
    "crontab-generator": { component: CrontabGeneratorTool, props: {} },
    "xml-formatter": { component: XmlFormatterTool, props: {} },
    "sql-formatter": { component: SQLFormatterTool, props: {} },
    "jwt-decoder": { component: EngineWorkspace, props: { toolId: "jwt-decoder", toolName: "JWT Decoder & Debugger", bundle: "filesSecurity", engineSlug: "jwt-decoder" } },
    "random-name-generator": { component: RandomNameGeneratorTool, props: {} },
    "html-minifier": { component: EngineWorkspace, props: { toolId: "html-minifier", toolName: "HTML Minifier", bundle: "developer", engineSlug: "html-minifier" } },
    "user-agent-parser": { component: UserAgentParserTool, props: {} },
    "yaml-to-json-converter": { component: YamlToJsonTool, props: {} },
    "json-to-yaml-converter": { component: JsonToYamlTool, props: {} },
    "html-to-xml-entities": { component: HtmlToXmlEntitiesTool, props: {} },
    "css-border-radius-generator": { component: CssBorderRadiusTool, props: {} },
    // Math, Date & Calculators
    "roman-numerals-converter": { component: RomanNumeralTool, props: {} },
    "date-difference-calculator": { component: DateDifferenceCalculatorTool, props: {} },
    "gpa-to-4-scale-converter": { component: GpaTo4ScaleConverterTool, props: {} },
    "rd-calculator": { component: RdCalculatorTool, props: {} },
    "gratuity-calculator": { component: GratuityCalculatorTool, props: {} },
    "epf-calculator": { component: EpfCalculatorTool, props: {} },
    "working-days-calculator": { component: WorkingDaysCalculatorTool, props: {} },
    "number-to-words-converter": { component: NumberToWordTool, props: {} },
    // Text Utilities
    "text-reverser": { component: TextReverserTool, props: {} },
    "remove-duplicate-lines": { component: RemoveDuplicatesTool, props: {} },
    "markdown-to-html": { component: MarkdownToHtmlTool, props: {} },
    "markdown-to-pdf": { component: MarkdownToPdfTool, props: {} },
    "url-encoder-decoder": { component: UrlEncoderDecoderTool, props: {} },
    "string-length-calculator": { component: StringLengthCalculatorTool, props: {} },
    "slug-to-text-converter": { component: SlugToTextTool, props: {} },
    "word-frequency-counter": { component: WordFrequencyCounterTool, props: {} },
    "case-converter": { component: CaseConverter, props: {} },
    "emoji-text-generator": { component: EmojiTextGeneratorTool, props: {} },
    "random-word-generator": { component: RandomWordGeneratorTool, props: {} },
    // Image & Format
    "favicon-generator-pro": { component: FaviconGeneratorProTool, props: {} },
    "gemini-watermark-remover": { component: GeminiWatermarkRemover, props: {} },
    "image-metadata-remover": { component: ImageMetadataRemoverTool, props: {} },
    "image-color-picker-pro": { component: ImageColorPicker, props: {} },
    "image-to-base64": { component: ImageToBase64Tool, props: {} },
    "circular-image-crop": { component: CircularImageCropTool, props: {} },
    "image-watermark": { component: ImageWatermarkTool, props: {} },
    "gif-generator": { component: GifGeneratorTool, props: {} },
    "html-to-pdf": { component: HTMLToPDF, props: {} },
    "pdf-compressor": { component: PDFCompressor, props: {} },
    "pdf-page-numbers": { component: PDFPageNumbers, props: {} },
    "pdf-watermark": { component: PDFWatermark, props: {} },
    "pdf-metadata-editor": { component: PDFMetadataEditor, props: {} },
    "pdf-merger": { component: PDFMerger, props: {} },
    "pdf-splitter": { component: PDFSplitter, props: {} },
    "pdf-rotation": { component: PDFRotation, props: {} },
    "emi-calculator": { component: BuiltInCalculators, props: { kind: "loan-calculator" } },
    "compound-interest-calculator": { component: BuiltInCalculators, props: { kind: "compound-interest-calculator" } },
    "mortgage-calculator": { component: BuiltInCalculators, props: { kind: "mortgage-calculator" } },
    "car-loan-calculator": { component: BuiltInCalculators, props: { kind: "car-loan-calculator" } },
    "roi-calculator": { component: BuiltInCalculators, props: { kind: "roi-calculator" } },
    "savings-goal-calculator": { component: BuiltInCalculators, props: { kind: "savings-goal-calculator" } },
    "tip-calculator": { component: TipCalculator, props: {} },
    "bmi-calculator": { component: BuiltInCalculators, props: { kind: "bmi-calculator" } },
    "fuel-cost-calculator": { component: BuiltInCalculators, props: { kind: "fuel-cost-calculator" } },
    "inflation-calculator": { component: BuiltInCalculators, props: { kind: "inflation-calculator" } },
    "break-even-calculator": { component: BuiltInCalculators, props: { kind: "break-even-calculator" } },
    "sip-calculator": { component: FinanceCalculators, props: { defaultTab: "sip" } },
    "fd-calculator-india": { component: FinanceCalculators, props: { defaultTab: "fd" } },
    "salary-calculator-india": { component: FinanceCalculators, props: { defaultTab: "salary" } },
    "invoice-generator-india": { component: SimpleInvoiceGenerator, props: {} },
    "remove-pages-from-pdf": { component: PDFPageDelete, props: {} },
    "pdf-to-jpg-converter": { component: PDFToImage, props: {} },
    "75-attendance-calculator": { component: AttendanceCalculator, props: {} },
    "nps-calculator": { component: NpsCalculator, props: {} },
    "sukanya-samriddhi-yojana-calculator": { component: SukanyaCalculator, props: {} },
    "notice-period-calculator": { component: NoticePeriodCalculator, props: {} },
    "salary-hike-calculator": { component: SalaryHikeCalculator, props: {} },
    "marks-to-percentage-calculator": { component: MarksPercentageCalculator, props: {} },
    "ifsc-code-validator": { component: IfscValidator, props: {} },
    "upi-id-validator": { component: UpiValidator, props: {} },
    "indian-number-formatter": { component: IndianNumberFormatter, props: {} },
    "data-size-converter": { component: DataSizeConverter, props: {} },
    "paper-size-converter": { component: PaperSizeConverter, props: {} },
    "env-file-converter": { component: EnvFileConverter, props: {} },
    "snowflake-id-decoder": { component: SnowflakeDecoder, props: {} },
    "typing-speed-test": { component: TypingSpeedTest, props: {} },
    "quotation-generator": { component: QuotationGenerator, props: {} },
    "adsense-calculator": { component: BuiltInCalculators, props: {"kind": "adsense-calculator"} },
    "age-calculator": { component: AgeCalculatorTool, props: {} },
    "ai-image-generator": { component: AIImageGeneratorTool, props: {} },
    "ai-persona-prompt-generator": { component: AiPersonaPromptGenerator, props: {} },
    "ai-prompt-improver": { component: AiPromptImprover, props: {} },
    "ai-token-counter": { component: EngineWorkspace, props: { toolId: "ai-token-counter", toolName: "AI Token Counter & Cost Calculator", bundle: "developer", engineSlug: "token-counter" } },
    "angle-converter": { component: UniversalUnitConverter, props: {"preset": "angle"} },
    "apparent-power-converter": { component: UniversalUnitConverter, props: {"preset": "apparentPower"} },
    "area-converter": { component: UniversalUnitConverter, props: {"preset": "area"} },
    "ascii-art-generator": { component: AsciiArtGeneratorTool, props: {} },
    "ascii-to-binary-converter": { component: BaseConverter, props: {"converterKind": "ascii-to-binary"} },
    "ascii-to-text-converter": { component: BaseConverter, props: {"converterKind": "ascii-to-text"} },
    "average-calculator": { component: BuiltInCalculators, props: {"kind": "average-calculator"} },
    "background-remover": { component: BackgroundRemoverTool, props: {} },
    "base64-to-image-converter": { component: Base64ToImageTool, props: {} },
    "base64-tool": { component: Base64Tool, props: {} },
    "binary-to-ascii-converter": { component: BaseConverter, props: {"converterKind": "binary-to-ascii"} },
    "binary-to-decimal-converter": { component: BaseConverter, props: {"converterKind": "binary-to-decimal"} },
    "binary-to-hex-converter": { component: BaseConverter, props: {"converterKind": "binary-to-hex"} },
    "binary-to-octal-converter": { component: BaseConverter, props: {"converterKind": "binary-to-octal"} },
    "binary-to-text-converter": { component: BaseConverter, props: {"converterKind": "binary-to-text"} },
    "bio-data-maker": { component: BioDataMaker, props: {} },
    "bio-generator": { component: TextGeneratorTool, props: {} },
    "brick-calculator": { component: BrickCalculator, props: {} },
    "business-name-generator": { component: TextGeneratorTool, props: { toolId: "business-name-generator" } },
    "cgpa-calculator": { component: AcademicGradesCalculator, props: {"defaultTab": "cgpa"} },
    "cgpa-to-percentage-calculator": { component: AcademicGradesCalculator, props: {"defaultTab": "cgpa-pct"} },
    "charge-converter": { component: UniversalUnitConverter, props: {"preset": "charge"} },
    "code-formatter": { component: CodeFormatterTool, props: {} },
    "comma-separator": { component: CommaSeparatorTool, props: {} },
    "compress-image-to-100kb": { component: ExamPhotoResizer, props: { examName: "100KB Limit", presetWidth: 600, presetHeight: 600, presetMinKb: 10, presetMaxKb: 100, showSignatureOption: false, disclaimer: "Compress your images to exactly under 100KB for online form portals." } },
    "compress-image-to-10kb": { component: ExamPhotoResizer, props: { examName: "10KB Limit", presetWidth: 350, presetHeight: 350, presetMinKb: 2, presetMaxKb: 10, showSignatureOption: false, disclaimer: "Compress your images to exactly under 10KB for online form portals." } },
    "compress-image-to-200kb": { component: ExamPhotoResizer, props: { examName: "200KB Limit", presetWidth: 800, presetHeight: 800, presetMinKb: 20, presetMaxKb: 200, showSignatureOption: false, disclaimer: "Compress your images to exactly under 200KB for online form portals." } },
    "compress-image-to-20kb": { component: ExamPhotoResizer, props: { examName: "20KB Limit", presetWidth: 350, presetHeight: 350, presetMinKb: 5, presetMaxKb: 20, showSignatureOption: false, disclaimer: "Compress your images to exactly under 20KB for online form portals." } },
    "compress-image-to-30kb": { component: ExamPhotoResizer, props: { examName: "30KB Limit", presetWidth: 350, presetHeight: 350, presetMinKb: 5, presetMaxKb: 30, showSignatureOption: false, disclaimer: "Compress your images to exactly under 30KB for online form portals." } },
    "confidence-interval-calculator": { component: ConfidenceIntervalCalculator, props: {} },
    "convert-srt-to-vtt": { component: SrtToVttTool, props: {} },
    "convert-vtt-to-srt": { component: VttToSrtTool, props: {} },
    "cpm-calculator": { component: CpmCalculator, props: {} },
    "credit-card-generator": { component: CreditCardGeneratorTool, props: {} },
    "credit-card-validator": { component: CreditCardValidatorTool, props: {} },
    "css-beautifier": { component: EngineWorkspace, props: { toolId: "css-beautifier", toolName: "CSS Beautifier", bundle: "developer", engineSlug: "css-formatter" } },
    "css-glassmorphism-generator": { component: CssGlassmorphismGenerator, props: {} },
    "css-gradient-generator": { component: CSSGradientTool, props: {} },
    "css-minifier": { component: EngineWorkspace, props: { toolId: "css-minifier", toolName: "CSS Minifier", bundle: "developer", engineSlug: "css-minifier" } },
    "css-shadow-generator": { component: CSSShadowTool, props: {} },
    "csv-to-json-converter": { component: BuiltInSerialization, props: {"toolId": "csv-to-json-converter"} },
    "cuet-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "CUET"} },
    "currency-converter": { component: CurrencyConverter, props: {} },
    "current-converter": { component: UniversalUnitConverter, props: {"preset": "current"} },
    "decimal-to-binary-converter": { component: BaseConverter, props: {"converterKind": "decimal-to-binary"} },
    "decimal-to-hex-converter": { component: BaseConverter, props: {"converterKind": "decimal-to-hex"} },
    "decimal-to-octal-converter": { component: BaseConverter, props: {"converterKind": "decimal-to-octal"} },
    "decimal-to-text-converter": { component: BaseConverter, props: {"converterKind": "decimal-to-text"} },
    "disclaimer-generator": { component: LegalTemplateGenerator, props: {"kind": "disclaimer"} },
    "discount-calculator": { component: DiscountCalculator, props: {} },
    "dns-records-checker": { component: DnsLookupTool, props: {} },
    "energy-converter": { component: UniversalUnitConverter, props: {"preset": "energy"} },
    "excuse-generator": { component: TextGeneratorTool, props: { toolId: "excuse-generator" } },
    "exif-reader": { component: ExifReaderTool, props: {} },
    "fake-chat-generator": { component: FakeChatGeneratorTool, props: {} },
    "fancy-text-generator": { component: FancyTextGenerator, props: {} },
    "ffmpeg-command-generator": { component: FfmpegCommandGenerator, props: {} },
    "faq-schema-generator": { component: FaqSchemaGenerator, props: {} },
    "favicon-generator": { component: FaviconGeneratorTool, props: {} },
    "few-shot-formatter": { component: FewShotFormatter, props: {} },
    "font-generator": { component: FontGeneratorTool, props: {} },
    "form-image-size-checker": { component: FormImageSizeChecker, props: {} },
    "freelance-hourly-rate-calculator": { component: FreelanceHourlyRateCalculator, props: {} },
    "frequency-converter": { component: UniversalUnitConverter, props: {"preset": "frequency"} },
    "gst-calculator": { component: BuiltInCalculators, props: {"kind": "gst-calculator"} },
    "guitar-tuner": { component: GuitarTunerTool, props: {} },
    "audio-equalizer": { component: AudioEqualizerTool, props: {} },
    "audio-joiner": { component: AudioJoinerTool, props: {} },
    "ai-video-summarizer": { component: AiVideoSummarizerTool, props: {} },
    "hex-to-binary-converter": { component: BaseConverter, props: {"converterKind": "hex-to-binary"} },
    "hex-to-decimal-converter": { component: BaseConverter, props: {"converterKind": "hex-to-decimal"} },
    "hex-to-rgb-converter": { component: RgbHexConverter, props: {"mode": "hex2rgb"} },
    "hex-to-text-converter": { component: BaseConverter, props: {"converterKind": "hex-to-text"} },
    "hindi-typing-tool": { component: HindiTypingTool, props: {} },
    "htaccess-redirect-generator": { component: HtaccessGenerator, props: {} },
    "html-beautifier": { component: EngineWorkspace, props: { toolId: "html-beautifier", toolName: "HTML Beautifier", bundle: "developer", engineSlug: "html-formatter" } },
    "html-decoder": { component: HtmlDecoderTool, props: {} },
    "html-encoder": { component: HtmlEncoderTool, props: {} },
    "ibps-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "IBPS"} },
    "ico-to-png-converter": { component: IcoToPngTool, props: {} },
    "illuminance-converter": { component: UniversalUnitConverter, props: {"preset": "illuminance"} },
    "image-compressor": { component: ImageCompressorTool, props: {} },
    "image-converter": { component: ImageConverterTool, props: {} },
    "image-dpi-converter": { component: ImageDpiConverter, props: {} },
    "image-prompt-extender": { component: ImagePromptExtender, props: {} },
    "image-resizer": { component: ImageResizerTool, props: {} },
    "image-to-pdf": { component: ImageToPDFTool, props: {} },
    "image-tools": { component: ImagePillar, props: {} },
    "income-tax-calculator": { component: TaxCalculator, props: {} },
    "internet-speed-test": { component: InternetSpeedTestTool, props: {} },
    "ip-address-lookup": { component: IPLocationFinderTool, props: {} },
    "ip-subnet-calculator": { component: IpSubnetCalculator, props: {} },
    "javascript-beautifier": { component: EngineWorkspace, props: { toolId: "javascript-beautifier", toolName: "JavaScript Beautifier", bundle: "developer", engineSlug: "javascript-formatter" } },
    "javascript-deobfuscator": { component: BuiltInMarkup, props: {"toolId": "javascript-deobfuscator"} },
    "javascript-minifier": { component: EngineWorkspace, props: { toolId: "javascript-minifier", toolName: "JavaScript Minifier", bundle: "developer", engineSlug: "javascript-minifier" } },
    "javascript-obfuscator": { component: BuiltInMarkup, props: {"toolId": "javascript-obfuscator"} },
    "javascript-notebook": { component: JavaScriptNotebookTool, props: {} },
    "jee-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "JEE"} },
    "jpg-converter": { component: ImageConverterTool, props: { defaultOutputFormat: "jpeg" } },
    "jpg-to-pdf-exam-forms": { component: JpgToPdfExam, props: {} },
    "jpg-to-png-converter": { component: ImageConverterTool, props: { defaultOutputFormat: "png" } },
    "jpg-to-webp-converter": { component: ImageConverterTool, props: { defaultOutputFormat: "webp" } },
    "json-diff-checker": { component: JsonDiffChecker, props: {} },
    "json-formatter": { component: JsonStudioWorkspace, props: {} },
    "json-minify": { component: JSONMinifierTool, props: {} },
    "json-to-csv-converter": { component: BuiltInSerialization, props: {"toolId": "json-to-csv-converter"} },
    "json-to-json-schema": { component: JSONToSchemaTool, props: {} },
    "json-to-text-converter": { component: BuiltInSerialization, props: {"toolId": "json-to-text-converter"} },
    "json-to-tsv-converter": { component: BuiltInSerialization, props: {"toolId": "json-to-tsv-converter"} },
    "json-to-xml-converter": { component: BuiltInSerialization, props: {"toolId": "json-to-xml-converter"} },
    "keyword-density-checker": { component: KeywordDensityChecker, props: {} },
    "kruti-dev-to-unicode": { component: KrutiDevConverter, props: {} },
    "leave-application-generator": { component: LeaveLetterGenerator, props: {} },
    "length-converter": { component: UniversalUnitConverter, props: {"preset": "length"} },
    "line-sorter": { component: LineSorterTool, props: {} },
    "llm-output-cleaner": { component: LlmOutputCleaner, props: {} },
    "logo-generator": { component: LogoGeneratorTool, props: {} },
    "lorem-ipsum-generator": { component: LoremIpsumGeneratorTool, props: {} },
    "love-calculator": { component: LoveCalculator, props: {} },
    "color-palette-generator": { component: ColorPaletteGenerator, props: {} },
    "meme-generator": { component: MemeGenerator, props: {} },
    "story-idea-generator": { component: StoryIdeaGenerator, props: {} },
    "pixel-art-maker": { component: PixelArtMaker, props: {} },
    "avatar-generator": { component: AvatarGenerator, props: {} },
    "markdown-table-generator": { component: MarkdownTableGenerator, props: {} },
    "markdown-to-text": { component: MarkdownToText, props: {} },
    "sha256-hash-generator": { component: HashGeneratorTool, props: {} },
    "midjourney-prompt-builder": { component: MidjourneyPromptBuilder, props: {} },
    "meta-tag-generator": { component: MetaTagGenerator, props: {} },
    "neet-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "NEET"} },
    "negative-prompt-generator": { component: NegativePromptGenerator, props: {} },
    "octal-to-binary-converter": { component: BaseConverter, props: {"converterKind": "octal-to-binary"} },
    "octal-to-decimal-converter": { component: BaseConverter, props: {"converterKind": "octal-to-decimal"} },
    "octal-to-hex-converter": { component: BaseConverter, props: {"converterKind": "octal-to-hex"} },
    "octal-to-text-converter": { component: BaseConverter, props: {"converterKind": "octal-to-text"} },
    "open-graph-generator": { component: OpenGraphGenerator, props: {} },
    "pace-converter": { component: UniversalUnitConverter, props: {"preset": "pace"} },
    "paint-calculator": { component: PaintCalculator, props: {} },
    "pan-card-photo-resizer": { component: PanCardResizer, props: {} },
    "parts-per-converter": { component: UniversalUnitConverter, props: {"preset": "dimensionless"} },
    "passport-photo-maker": { component: PassportPhotoMaker, props: {} },
    "password-generator": { component: PasswordGeneratorTool, props: {} },
    "paypal-fee-calculator": { component: PaypalFeeCalculator, props: {} },
    "pdf-compressor-under-200kb": { component: PdfCompressor200kb, props: {} },
    "pdf-editor": { component: PDFEditor, props: {} },
    "pdf-grayscale": { component: PDFGrayscale, props: {} },
    "pdf-protect": { component: EngineWorkspace, props: { toolId: "pdf-protect", toolName: "Password Protect a PDF", bundle: "pdf", engineSlug: "pdf-protect" } },
    "pdf-repair": { component: PDFRepair, props: {} },
    "pdf-to-word": { component: PDFToWord, props: {} },
    "pdf-tools": { component: PDFPillar, props: {} },
    "pdf-unlocker": { component: EngineWorkspace, props: { toolId: "pdf-unlocker", toolName: "PDF Unlocker", bundle: "pdf", engineSlug: "pdf-unlock" } },
    "percentage-calculator": { component: BuiltInCalculators, props: {"kind": "percentage-calculator"} },
    "photo-compressor-under-50kb": { component: PhotoCompressor50kb, props: {} },
    "photo-enhancer": { component: PhotoEnhancerTool, props: {} },
    "photo-name-date-editor": { component: PhotoNameDateEditor, props: {} },
    "png-to-jpg-converter": { component: ImageConverterTool, props: { defaultOutputFormat: "jpeg" } },
    "png-to-webp-converter": { component: ImageConverterTool, props: { defaultOutputFormat: "webp" } },
    "poetry-generator": { component: TextGeneratorTool, props: { toolId: "poetry-generator" } },
    "power-converter": { component: UniversalUnitConverter, props: {"preset": "power"} },
    "pressure-converter": { component: UniversalUnitConverter, props: {"preset": "pressure"} },
    "privacy-policy-generator": { component: LegalTemplateGenerator, props: {} },
    "probability-calculator": { component: ProbabilityCalculator, props: {} },
    "prompt-a-b-comparator": { component: PromptAbComparator, props: {} },
    "prompt-template-generator": { component: PromptTemplateGenerator, props: {} },
    "qr-code-generator": { component: QrGeneratorPremium, props: {} },
    "qr-code-reader": { component: QrReaderPremium, props: {} },
    "rrb-group-d-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "Railway"} },
    "reactive-power-converter": { component: UniversalUnitConverter, props: {"preset": "reactivePower"} },
    "remove-line-breaks": { component: RemoveLineBreaksTool, props: {} },
    "rent-receipt-generator": { component: RentReceiptGenerator, props: {} },
    "required-marks-calculator": { component: AcademicGradesCalculator, props: {"defaultTab": "req-marks"} },
    "resignation-letter-generator": { component: ResignationLetterGenerator, props: {} },
    "resize-image-in-cm": { component: ResizeImageCm, props: {} },
    "rgb-to-hex-converter": { component: RgbHexConverter, props: {"mode": "rgb2hex"} },
    "sales-tax-calculator": { component: BuiltInCalculators, props: {"kind": "sales-tax-calculator"} },
    "sgpa-calculator": { component: AcademicGradesCalculator, props: {"defaultTab": "sgpa"} },
    "signature-resizer-under-20kb": { component: SignatureResizer, props: {} },
    "speed-converter": { component: UniversalUnitConverter, props: {"preset": "speed"} },
    "ssc-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "SSC"} },
    "temperature-converter": { component: UniversalUnitConverter, props: {"preset": "temperature"} },
    "text-chunk-splitter": { component: TextChunkSplitter, props: {} },
    "text-compare": { component: TextCompareTool, props: {} },
    "text-repeater": { component: TextRepeaterTool, props: {} },
    "text-to-ascii-converter": { component: BaseConverter, props: {"converterKind": "text-to-ascii"} },
    "text-to-binary-converter": { component: TextToBinaryTool, props: {} },
    "text-to-decimal-converter": { component: BaseConverter, props: {"converterKind": "text-to-decimal"} },
    "text-to-hex-converter": { component: BaseConverter, props: {"converterKind": "text-to-hex"} },
    "text-to-octal-converter": { component: BaseConverter, props: {"converterKind": "text-to-octal"} },
    "text-to-handwriting": { component: TextToHandwriting, props: {} },
    "text-to-speech": { component: TextToSpeechTool, props: {} },
    "speech-to-text": { component: SpeechToTextTool, props: {} },
    "text-to-tags-converter": { component: TagsFromTextTool, props: { prefix: "" } },
    "tile-calculator": { component: TileCalculator, props: {} },
    "time-converter": { component: UniversalUnitConverter, props: {"preset": "time"} },
    "torque-converter": { component: UniversalUnitConverter, props: {"preset": "torque"} },
    "tsv-to-json-converter": { component: BuiltInSerialization, props: {"toolId": "tsv-to-json-converter"} },
    "twitter-card-generator": { component: TwitterCardGenerator, props: {} },
    "unicode-to-kruti-dev": { component: KrutiDevConverter, props: {"defaultMode": "uni-to-kruti"} },
    "upsc-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "UPSC"} },
    "url-decode": { component: UrlCodecTool, props: {"mode": "dec"} },
    "url-encode": { component: UrlCodecTool, props: {"mode": "enc"} },
    "url-parser": { component: UrlParserTool, props: {} },
    "url-shortener": { component: URLShortenerTool, props: {} },
    "utm-builder": { component: UTMBuilderTool, props: {} },
    "video-converter": { component: VideoConverterTool, props: {} },
    "video-editor": { component: VideoEditorTool, props: {} },
    "voltage-converter": { component: UniversalUnitConverter, props: {"preset": "voltage"} },
    "volume-converter": { component: UniversalUnitConverter, props: {"preset": "volume"} },
    "volumetric-flow-rate-converter": { component: UniversalUnitConverter, props: {"preset": "flowVolume"} },
    "webp-to-jpg-converter": { component: ImageConverterTool, props: { defaultOutputFormat: "jpeg" } },
    "webp-to-png-converter": { component: ImageConverterTool, props: { defaultOutputFormat: "png" } },
    "svg-to-png-converter": { component: ImageConverterTool, props: { defaultOutputFormat: "png" } },
    "weight-converter": { component: UniversalUnitConverter, props: {"preset": "mass"} },
    "what-is-my-browser": { component: BrowserDetectTool, props: {} },
    "what-is-my-ip-address": { component: PublicIpTool, props: {} },
    "what-is-my-screen-resolution": { component: ScreenResolutionTool, props: {} },
    "what-is-my-user-agent": { component: UserAgentTool, props: {} },
    "word-counter": { component: WordCounterTool, props: {} },
    "word-to-number-converter": { component: WordToNumberTool, props: {} },
    "word-to-pdf": { component: WordToPDF, props: {} },
    "xml-prompt-formatter": { component: XmlPromptFormatter, props: {} },
    "xml-to-json-converter": { component: BuiltInSerialization, props: {"toolId": "xml-to-json-converter"} },
    "youtube-thumbnail-downloader": { component: YoutubeThumbnailDownloader, props: {} },

    "food-cost-calculator": { component: FoodCostCalculatorTool, props: {} },
    "rent-affordability-calculator": { component: RentAffordabilityCalculatorTool, props: {} },
    "home-loan-eligibility-calculator": { component: HomeLoanEligibilityCalculatorTool, props: {} },
    "property-roi-calculator": { component: PropertyRoiCalculatorTool, props: {} },
    "calorie-deficit-calculator": { component: CalorieDeficitCalculatorTool, props: {} },
    "protein-intake-calculator": { component: ProteinIntakeCalculatorTool, props: {} },
    "water-intake-calculator": { component: WaterIntakeCalculatorTool, props: {} },
    "profit-margin-calculator": { component: ProfitMarginCalculatorTool, props: {} },
    "instagram-bio-generator": { component: InstagramBioGeneratorTool, props: {} },
    "instagram-caption-generator": { component: InstagramCaptionGeneratorTool, props: {} },
    "hashtag-generator": { component: HashtagGeneratorTool, props: {} },
    "youtube-title-generator": { component: YoutubeTitleGeneratorTool, props: {} },
    "youtube-description-generator": { component: YoutubeDescriptionGeneratorTool, props: {} },
    "youtube-thumbnail-text-generator": { component: YoutubeThumbnailTextGeneratorTool, props: {} },
    "slogan-generator": { component: SloganGeneratorTool, props: {} },
    "logo-idea-generator": { component: LogoIdeaGeneratorTool, props: {} },
    "google-business-profile-description-generator": { component: GoogleBusinessProfileDescriptionGeneratorTool, props: {} },
    "review-reply-generator": { component: ReviewReplyGeneratorTool, props: {} },
    "restaurant-menu-description-generator": { component: RestaurantMenuDescriptionGeneratorTool, props: {} },
    "client-proposal-generator": { component: ClientProposalGeneratorTool, props: {} },
    "payment-reminder-generator": { component: PaymentReminderGeneratorTool, props: {} },
    "product-description-generator": { component: ProductDescriptionGeneratorTool, props: {} },
    "refund-policy-generator": { component: RefundPolicyGeneratorTool, props: {} },
    "whatsapp-link-generator": { component: WhatsappLinkGeneratorTool, props: {} },
    "resume-ats-score-checker": { component: ResumeATSChecker, props: {} },
    "cover-letter-generator": { component: JobMessageGenerator, props: { defaultTab: "cover-letter" } },
    "linkedin-headline-generator": { component: JobMessageGenerator, props: { defaultTab: "linkedin-headline" } },
    "internship-message-generator": { component: JobMessageGenerator, props: { defaultTab: "internship-message" } },
    "terms-and-conditions-generator": { component: TermsAndConditionsGeneratorTool, props: { kind: "terms" } },
    "youtube-title-capitalizer": { component: YouTubeTitleCapitalizerTool, props: {} },
    "youtube-embed-code-generator": { component: YouTubeEmbedGeneratorTool, props: {} },
    "youtube-timestamp-link-generator": { component: YouTubeTimestampLinkGeneratorTool, props: {} },
    "youtube-subscribe-link-generator": { component: YouTubeSubscribeLinkGeneratorTool, props: {} },
    "youtube-title-length-checker": { component: YouTubeTitleLengthCheckerTool, props: {} },
    "youtube-money-calculator": { component: YouTubeMoneyCalculatorTool, props: {} },
    "amazon-ses-api-key-tester": { component: ApiKeyTester, props: { toolName: "Amazon SES API Key Tester" } },
    "openai-api-key-tester": { component: ApiKeyTester, props: { toolName: "OpenAI API Key Tester" } },
    "anthropic-api-key-tester": { component: ApiKeyTester, props: { toolName: "Anthropic Claude API Key Tester" } },
    "attio-api-key-tester": { component: ApiKeyTester, props: { toolName: "Attio API Key Tester" } },
    "brevo-api-key-tester": { component: ApiKeyTester, props: { toolName: "Brevo API Key Tester" } },
    "clearbit-api-key-tester": { component: ApiKeyTester, props: { toolName: "Clearbit API Key Tester" } },
    "cohere-api-key-tester": { component: ApiKeyTester, props: { toolName: "Cohere API Key Tester" } },
    "coresignal-api-key-tester": { component: ApiKeyTester, props: { toolName: "Coresignal API Key Tester" } },
    "crunchbase-api-key-tester": { component: ApiKeyTester, props: { toolName: "Crunchbase API Key Tester" } },
    "data-axle-api-key-tester": { component: ApiKeyTester, props: { toolName: "Data Axle API Key Tester" } },
    "datanyze-api-key-tester": { component: ApiKeyTester, props: { toolName: "Datanyze API Key Tester" } },
    "deepseek-api-key-tester": { component: ApiKeyTester, props: { toolName: "DeepSeek API Key Tester" } },
    "demandbase-api-key-tester": { component: ApiKeyTester, props: { toolName: "Demandbase API Key Tester" } },
    "enrich-api-key-tester": { component: ApiKeyTester, props: { toolName: "Enrich API Key Tester" } },
    "freshdesk-api-key-tester": { component: ApiKeyTester, props: { toolName: "Freshdesk API Key Tester" } },
    "fullcontact-api-key-tester": { component: ApiKeyTester, props: { toolName: "FullContact API Key Tester" } },
    "google-gemini-api-key-tester": { component: ApiKeyTester, props: { toolName: "Google Gemini API Key Tester" } },
    "groq-api-key-tester": { component: ApiKeyTester, props: { toolName: "Groq API Key Tester" } },
    "hg-insights-api-key-tester": { component: ApiKeyTester, props: { toolName: "HG Insights API Key Tester" } },
    "hubspot-api-key-tester": { component: ApiKeyTester, props: { toolName: "HubSpot API Key Tester" } },
    "intercom-api-key-tester": { component: ApiKeyTester, props: { toolName: "Intercom API Key Tester" } },
    "leadgenius-api-key-tester": { component: ApiKeyTester, props: { toolName: "LeadGenius API Key Tester" } },
    "leadspace-api-key-tester": { component: ApiKeyTester, props: { toolName: "Leadspace API Key Tester" } },
    "loops-api-key-tester": { component: ApiKeyTester, props: { toolName: "Loops API Key Tester" } },
    "lusha-api-key-tester": { component: ApiKeyTester, props: { toolName: "Lusha API Key Tester" } },
    "mailgun-api-key-tester": { component: ApiKeyTester, props: { toolName: "Mailgun API Key Tester" } },
    "mattermark-api-key-tester": { component: ApiKeyTester, props: { toolName: "Mattermark API Key Tester" } },
    "melissa-api-key-tester": { component: ApiKeyTester, props: { toolName: "Melissa API Key Tester" } },
    "people-data-labs-api-key-tester": { component: ApiKeyTester, props: { toolName: "People Data Labs API Key Tester" } },
    "pipedrive-api-key-tester": { component: ApiKeyTester, props: { toolName: "Pipedrive API Key Tester" } },
    "pipl-api-key-tester": { component: ApiKeyTester, props: { toolName: "Pipl API Key Tester" } },
    "postmark-api-key-tester": { component: ApiKeyTester, props: { toolName: "Postmark Server Token Tester" } },
    "resend-api-key-tester": { component: ApiKeyTester, props: { toolName: "Resend API Key Tester" } },
    "sendgrid-api-key-tester": { component: ApiKeyTester, props: { toolName: "SendGrid API Key Tester" } },
    "snov-io-api-key-tester": { component: ApiKeyTester, props: { toolName: "Snov.io API Key Tester" } },
    "sparkpost-api-key-tester": { component: ApiKeyTester, props: { toolName: "SparkPost API Key Tester" } },
    "stripe-api-key-tester": { component: ApiKeyTester, props: { toolName: "Stripe API Key Tester" } },
    "twilio-api-key-tester": { component: ApiKeyTester, props: { toolName: "Twilio API Key Tester" } },
    "zendesk-api-key-tester": { component: ApiKeyTester, props: { toolName: "Zendesk API Key Tester" } },
    "zoominfo-api-key-tester": { component: ApiKeyTester, props: { toolName: "ZoomInfo API Key Tester" } },
    "pii-scrubber": { component: PiiScrubber, props: {} },
    "email-subject-line-tester": { component: EmailSubjectLineTester, props: {} },
    "ai-text-detector": { component: AiTextDetector, props: {} },
    "email-validator": { component: EmailValidator, props: {} },
    "spam-word-checker": { component: SpamWordChecker, props: {} },
    "phishing-url-checker": { component: PhishingUrlChecker, props: {} },
    "password-strength-checker": { component: PasswordStrengthChecker, props: {} },
    "security-headers-checker": { component: SecurityHeadersChecker, props: {} },
    "ssl-certificate-checker": { component: SslCertificateChecker, props: {} },
    "domain-reputation-checker": { component: DomainReputationChecker, props: {} },
    "cookie-consent-generator": { component: CookieConsentGenerator, props: {} },
    "gdpr-compliance-checker": { component: GdprComplianceChecker, props: {} },
    "data-retention-policy-generator": { component: DataRetentionPolicyGenerator, props: {} },
    "email-header-analyzer": { component: EmailHeaderAnalyzer, props: {} },
    "ai-image-detector": { component: AiImageDetector, props: {} },
    "data-breach-checker": { component: DataBreachChecker, props: {} },
    "email-deliverability-checker": { component: EmailDeliverabilityChecker, props: {} },
    "privacy-policy-auditor": { component: PrivacyPolicyAuditor, props: {} },
    "email-preview-generator": { component: EmailPreviewGenerator, props: {} },
    "spam-score-checker": { component: SpamScoreChecker, props: {} },
    "consent-management-generator": { component: ConsentManagementGenerator, props: {} },
    "breach-notification-generator": { component: BreachNotificationGenerator, props: {} },
    "data-anonymization-report-generator": { component: DataAnonymizationReportGenerator, props: {} },
    "dev-speed": { component: DevSpeedChallenge, props: {} },
    "architecture-canvas": { component: ArchitectureCanvas, props: {} },
    "pomodoro-timer": { component: PomodoroTimerComp, props: {} },
    "time-zone-converter": { component: TimeZoneConverterComp, props: {} },
    "hra-exemption-calculator": { component: HraExemptionComp, props: {} },
    "ppf-calculator": { component: PpfComp, props: {} },
    "step-up-sip-calculator": { component: StepUpSipComp, props: {} },
    "cagr-calculator": { component: CagrComp, props: {} },
    "api-key-tester": { component: ApiKeyTester, props: {} },
    "photo-editor": { component: EngineWorkspace, props: {"toolId":"photo-editor","toolName":"Photo Editor","toolDescription":"Crop, adjust, filter, annotate and layer photos","category":"image","bundle":"visual","engineSlug":"photo-editor"} },
    "screenshot-studio": { component: EngineWorkspace, props: {"toolId":"screenshot-studio","toolName":"Screenshot Studio","toolDescription":"Frame screenshots with backgrounds, shadows and annotations","category":"image","bundle":"visual","engineSlug":"screenshot-studio"} },
    "image-crop": { component: JellyImageCropResizeTool, props: {} },
    "image-rotate": { component: EngineWorkspace, props: {"toolId":"image-rotate","toolName":"Image Rotator","toolDescription":"Rotate, flip and straighten images","category":"image","bundle":"visual","engineSlug":"image-rotate"} },
    "batch-resize": { component: EngineWorkspace, props: {"toolId":"batch-resize","toolName":"Batch Resize","toolDescription":"Resize dozens of images at once","category":"image","bundle":"visual","engineSlug":"batch-resize"} },
    "batch-convert": { component: EngineWorkspace, props: {"toolId":"batch-convert","toolName":"Batch Converter","toolDescription":"Convert many images to one format","category":"image","bundle":"visual","engineSlug":"batch-convert"} },
    "batch-compress": { component: EngineWorkspace, props: {"toolId":"batch-compress","toolName":"Batch Compressor","toolDescription":"Compress a whole folder of images","category":"image","bundle":"visual","engineSlug":"batch-compress"} },
    "image-redact": { component: EngineWorkspace, props: {"toolId":"image-redact","toolName":"Blur & Redact","toolDescription":"Hide faces, names and numbers before sharing","category":"image","bundle":"visual","engineSlug":"image-redact"} },
    "image-pixelate": { component: EngineWorkspace, props: {"toolId":"image-pixelate","toolName":"Pixelate","toolDescription":"Pixelate selected areas of an image","category":"image","bundle":"visual","engineSlug":"image-pixelate"} },
    "image-split": { component: EngineWorkspace, props: {"toolId":"image-split","toolName":"Image Splitter","toolDescription":"Cut an image into a grid of tiles","category":"image","bundle":"visual","engineSlug":"image-split"} },
    "image-combine": { component: EngineWorkspace, props: {"toolId":"image-combine","toolName":"Image Combiner","toolDescription":"Join images side by side or stacked","category":"image","bundle":"visual","engineSlug":"image-combine"} },
    "contact-sheet": { component: EngineWorkspace, props: {"toolId":"contact-sheet","toolName":"Contact Sheet Maker","toolDescription":"Put many photos on one page with file names underneath, on A4, US Letter or a compact screen sheet.","category":"image","bundle":"visual","engineSlug":"contact-sheet"} },
    "image-dimensions": { component: EngineWorkspace, props: {"toolId":"image-dimensions","toolName":"Image Dimensions","toolDescription":"Width, height, aspect ratio and megapixels","category":"image","bundle":"visual","engineSlug":"image-dimensions"} },
    "image-compare": { component: EngineWorkspace, props: {"toolId":"image-compare","toolName":"Image Compare","toolDescription":"Compare two images with a slider or difference view","category":"image","bundle":"visual","engineSlug":"image-compare"} },
    "image-filters": { component: EngineWorkspace, props: {"toolId":"image-filters","toolName":"Image Filters","toolDescription":"Apply film looks like Noir, Warm and Matte","category":"image","bundle":"visual","engineSlug":"image-filters"} },
    "image-effects": { component: EngineWorkspace, props: {"toolId":"image-effects","toolName":"Image Effects","toolDescription":"21 effects: duotone, halftone, sketch, emboss, edges, posterize and more","category":"image","bundle":"visual","engineSlug":"image-effects"} },
    "grayscale-image": { component: EngineWorkspace, props: {"toolId":"grayscale-image","toolName":"Grayscale Image","toolDescription":"Convert a photo to black and white","category":"image","bundle":"visual","engineSlug":"grayscale-image"} },
    "sepia-filter": { component: EngineWorkspace, props: {"toolId":"sepia-filter","toolName":"Sepia Filter","toolDescription":"Warm vintage brown tones","category":"image","bundle":"visual","engineSlug":"sepia-filter"} },
    "invert-image": { component: EngineWorkspace, props: {"toolId":"invert-image","toolName":"Invert Colors","toolDescription":"Negative of an image","category":"image","bundle":"visual","engineSlug":"invert-image"} },
    "duotone-generator": { component: EngineWorkspace, props: {"toolId":"duotone-generator","toolName":"Duotone Effect","toolDescription":"Map shadows and highlights to two colors","category":"image","bundle":"visual","engineSlug":"duotone-generator"} },
    "posterize-image": { component: EngineWorkspace, props: {"toolId":"posterize-image","toolName":"Posterize Image","toolDescription":"Reduce to a few color levels","category":"image","bundle":"visual","engineSlug":"posterize-image"} },
    "threshold-image": { component: EngineWorkspace, props: {"toolId":"threshold-image","toolName":"Black & White Threshold","toolDescription":"Pure black and white, adjustable cutoff","category":"image","bundle":"visual","engineSlug":"threshold-image"} },
    "emboss-image": { component: EngineWorkspace, props: {"toolId":"emboss-image","toolName":"Emboss Effect","toolDescription":"Raised relief look","category":"image","bundle":"visual","engineSlug":"emboss-image"} },
    "edge-detection": { component: EngineWorkspace, props: {"toolId":"edge-detection","toolName":"Edge Detection","toolDescription":"Sobel outlines of a photo as white, black or transparent line art in PNG.","category":"image","bundle":"visual","engineSlug":"edge-detection"} },
    "photo-to-sketch": { component: EngineWorkspace, props: {"toolId":"photo-to-sketch","toolName":"Photo to Pencil Sketch","toolDescription":"Turn a photo into a pencil drawing","category":"image","bundle":"visual","engineSlug":"photo-to-sketch"} },
    "halftone-generator": { component: EngineWorkspace, props: {"toolId":"halftone-generator","toolName":"Halftone Generator","toolDescription":"Comic-style dot screens","category":"image","bundle":"visual","engineSlug":"halftone-generator"} },
    "colorize-image": { component: EngineWorkspace, props: {"toolId":"colorize-image","toolName":"Colorize Image","toolDescription":"Tint a whole image with one color","category":"image","bundle":"visual","engineSlug":"colorize-image"} },
    "vignette-effect": { component: EngineWorkspace, props: {"toolId":"vignette-effect","toolName":"Vignette","toolDescription":"Darken the edges to focus attention","category":"image","bundle":"visual","engineSlug":"vignette-effect"} },
    "film-grain": { component: EngineWorkspace, props: {"toolId":"film-grain","toolName":"Film Grain","toolDescription":"Add fine or coarse film grain to a photo, with amount, size and color noise.","category":"image","bundle":"visual","engineSlug":"film-grain"} },
    "blur-image": { component: EngineWorkspace, props: {"toolId":"blur-image","toolName":"Blur Image","toolDescription":"Blur a whole image (for backgrounds)","category":"image","bundle":"visual","engineSlug":"blur-image"} },
    "sharpen-image": { component: EngineWorkspace, props: {"toolId":"sharpen-image","toolName":"Sharpen Image","toolDescription":"Crisper detail","category":"image","bundle":"visual","engineSlug":"sharpen-image"} },
    "gamma-correction": { component: EngineWorkspace, props: {"toolId":"gamma-correction","toolName":"Gamma Correction","toolDescription":"Brighten or darken the mid-tones of a picture while black and white stay fixed.","category":"image","bundle":"visual","engineSlug":"gamma-correction"} },
    "hue-shift": { component: EngineWorkspace, props: {"toolId":"hue-shift","toolName":"Hue Shift","toolDescription":"Turn every color in a picture around the color wheel by an exact angle.","category":"image","bundle":"visual","engineSlug":"hue-shift"} },
    "solarize-image": { component: EngineWorkspace, props: {"toolId":"solarize-image","toolName":"Solarize","toolDescription":"Partially inverted, surreal tones","category":"image","bundle":"visual","engineSlug":"solarize-image"} },
    "image-color-blindness": { component: EngineWorkspace, props: {"toolId":"image-color-blindness","toolName":"Color Blindness Simulator","toolDescription":"See a chart, photo or screenshot as people with four types of color blindness see it.","category":"image","bundle":"visual","engineSlug":"image-color-blindness"} },
    "image-viewer": { component: EngineWorkspace, props: {"toolId":"image-viewer","toolName":"Image Viewer","toolDescription":"Zoom, pan and flip through images with the keyboard","category":"image","bundle":"visual","engineSlug":"image-viewer"} },
    "image-transform": { component: EngineWorkspace, props: {"toolId":"image-transform","toolName":"Rotate, Flip & Crop (Batch)","toolDescription":"Rotate, flip, crop to a ratio and frame, one image or hundreds","category":"image","bundle":"visual","engineSlug":"image-transform"} },
    "image-flip": { component: EngineWorkspace, props: {"toolId":"image-flip","toolName":"Image Flipper","toolDescription":"Mirror an image horizontally or vertically","category":"image","bundle":"visual","engineSlug":"image-flip"} },
    "batch-rotate": { component: EngineWorkspace, props: {"toolId":"batch-rotate","toolName":"Batch Rotate","toolDescription":"Rotate or flip many images at once","category":"image","bundle":"visual","engineSlug":"batch-rotate"} },
    "batch-crop": { component: EngineWorkspace, props: {"toolId":"batch-crop","toolName":"Batch Crop Images","toolDescription":"Crop many photos to one shape, such as 1:1, 4:5, 16:9 or your own ratio, and save them as a ZIP.","category":"image","bundle":"visual","engineSlug":"batch-crop"} },
    "image-border": { component: EngineWorkspace, props: {"toolId":"image-border","toolName":"Add Border to Photo","toolDescription":"Add a border in any color around one or many photos, or pad them to a square or 4:5 without cropping.","category":"image","bundle":"visual","engineSlug":"image-border"} },
    "rounded-corners": { component: EngineWorkspace, props: {"toolId":"rounded-corners","toolName":"Rounded Corners","toolDescription":"Round the corners of any image (transparent PNG)","category":"image","bundle":"visual","engineSlug":"rounded-corners"} },
    "screenshot-stitch-vertical": { component: EngineWorkspace, props: {"toolId":"screenshot-stitch-vertical","toolName":"Stitch Screenshots (Vertical)","toolDescription":"Combine screenshots into one long image","category":"image","bundle":"visual","engineSlug":"screenshot-stitch-vertical"} },
    "screenshot-stitch-horizontal": { component: EngineWorkspace, props: {"toolId":"screenshot-stitch-horizontal","toolName":"Stitch Images (Side by Side)","toolDescription":"Join images left to right","category":"image","bundle":"visual","engineSlug":"screenshot-stitch-horizontal"} },
    "browser-mockup": { component: EngineWorkspace, props: {"toolId":"browser-mockup","toolName":"Browser Mockup Generator","toolDescription":"Put a screenshot in a light or dark browser window with your own web address and background.","category":"image","bundle":"visual","engineSlug":"browser-mockup"} },
    "macos-window-frame": { component: EngineWorkspace, props: {"toolId":"macos-window-frame","toolName":"macOS Window Frame","toolDescription":"Screenshot in a macOS window with traffic lights","category":"image","bundle":"visual","engineSlug":"macos-window-frame"} },
    "windows-window-frame": { component: EngineWorkspace, props: {"toolId":"windows-window-frame","toolName":"Windows Window Frame","toolDescription":"Screenshot in a Windows-style title bar","category":"image","bundle":"visual","engineSlug":"windows-window-frame"} },
    "phone-mockup": { component: EngineWorkspace, props: {"toolId":"phone-mockup","toolName":"Phone Mockup","toolDescription":"Screenshot inside a modern phone frame","category":"image","bundle":"visual","engineSlug":"phone-mockup"} },
    "laptop-mockup": { component: EngineWorkspace, props: {"toolId":"laptop-mockup","toolName":"Laptop Mockup","toolDescription":"Screenshot on a laptop screen","category":"image","bundle":"visual","engineSlug":"laptop-mockup"} },
    "avif-to-jpg": { component: EngineWorkspace, props: {"toolId":"avif-to-jpg","toolName":"AVIF to JPG","toolDescription":"Convert AVIF images to JPG, one or many","category":"image","bundle":"visual","engineSlug":"avif-to-jpg"} },
    "avif-to-png": { component: EngineWorkspace, props: {"toolId":"avif-to-png","toolName":"AVIF to PNG","toolDescription":"Convert AVIF images to PNG, one or many","category":"image","bundle":"visual","engineSlug":"avif-to-png"} },
    "bmp-to-png": { component: EngineWorkspace, props: {"toolId":"bmp-to-png","toolName":"BMP to PNG","toolDescription":"Convert BMP images to PNG, one or many","category":"image","bundle":"visual","engineSlug":"bmp-to-png"} },
    "gif-to-png": { component: EngineWorkspace, props: {"toolId":"gif-to-png","toolName":"GIF to PNG","toolDescription":"Convert GIF images to PNG, one or many","category":"image","bundle":"visual","engineSlug":"gif-to-png"} },
    "text-favicon": { component: EngineWorkspace, props: {"toolId":"text-favicon","toolName":"Letter / Emoji Favicon","toolDescription":"A favicon from a letter, initials or an emoji","category":"image","bundle":"visual","engineSlug":"text-favicon"} },
    "remove-white-background": { component: EngineWorkspace, props: {"toolId":"remove-white-background","toolName":"Remove White Background","toolDescription":"Turn white pixels transparent, including inside letters","category":"image","bundle":"visual","engineSlug":"remove-white-background"} },
    "signature-extractor": { component: EngineWorkspace, props: {"toolId":"signature-extractor","toolName":"Signature Extractor","toolDescription":"Lift a handwritten signature off paper as a transparent PNG","category":"image","bundle":"visual","engineSlug":"signature-extractor"} },
    "green-screen-remover": { component: EngineWorkspace, props: {"toolId":"green-screen-remover","toolName":"Green Screen Remover","toolDescription":"Remove a green or blue screen from a photo, clean the edges, and save a transparent PNG or add a new background.","category":"image","bundle":"visual","engineSlug":"green-screen-remover"} },
    "add-caption": { component: EngineWorkspace, props: {"toolId":"add-caption","toolName":"Add Caption to Image","toolDescription":"A clean caption bar above or below an image","category":"image","bundle":"visual","engineSlug":"add-caption"} },
    "add-text-to-image": { component: EngineWorkspace, props: {"toolId":"add-text-to-image","toolName":"Add Text to Image","toolDescription":"Place text with outline, font and position on a photo","category":"image","bundle":"visual","engineSlug":"add-text-to-image"} },
    "sprite-sheet-generator": { component: EngineWorkspace, props: {"toolId":"sprite-sheet-generator","toolName":"Sprite Sheet Generator","toolDescription":"Pack icons or frames into one PNG with CSS and JSON","category":"image","bundle":"visual","engineSlug":"sprite-sheet-generator"} },
    "placeholder-image": { component: EngineWorkspace, props: {"toolId":"placeholder-image","toolName":"Placeholder Image Generator","toolDescription":"Dummy images of any size as PNG, JPG, WebP or SVG","category":"image","bundle":"visual","engineSlug":"placeholder-image"} },
    "batch-images": { component: EngineWorkspace, props: {"toolId":"batch-images","toolName":"Batch Image Processor","toolDescription":"Resize, convert and compress many images in one run and download a single ZIP.","category":"files","bundle":"visual","engineSlug":"batch-images"} },
    "pdf-images": { component: EngineWorkspace, props: {"toolId":"pdf-images","toolName":"Extract Images from PDF","toolDescription":"Save the pictures stored in a PDF at full size, with JPEG photos copied out unchanged.","category":"pdf","bundle":"pdf","engineSlug":"pdf-images"} },
    "background-generator": { component: EngineWorkspace, props: {"toolId":"background-generator","toolName":"Background Generator","toolDescription":"Wallpapers: mesh, gradients, noise and patterns at any size","category":"design","bundle":"visual","engineSlug":"background-generator"} },
    "mesh-gradient-generator": { component: EngineWorkspace, props: {"toolId":"mesh-gradient-generator","toolName":"Mesh Gradient Generator","toolDescription":"Soft, blended multi-color gradients","category":"design","bundle":"visual","engineSlug":"mesh-gradient-generator"} },
    "pattern-generator": { component: EngineWorkspace, props: {"toolId":"pattern-generator","toolName":"Pattern Generator","toolDescription":"Dots, grids, stripes, waves, checks and geometric patterns","category":"design","bundle":"visual","engineSlug":"pattern-generator"} },
    "noise-texture-generator": { component: EngineWorkspace, props: {"toolId":"noise-texture-generator","toolName":"Noise Texture Generator","toolDescription":"Make a seamless grain tile as a PNG, solid or as a transparent overlay, with CSS.","category":"design","bundle":"visual","engineSlug":"noise-texture-generator"} },
    "css-pattern-generator": { component: EngineWorkspace, props: {"toolId":"css-pattern-generator","toolName":"CSS Pattern Generator","toolDescription":"Patterns you can copy as pure CSS backgrounds","category":"design","bundle":"visual","engineSlug":"css-pattern-generator"} },
    "gif-frames": { component: EngineWorkspace, props: {"toolId":"gif-frames","toolName":"GIF Frame Extractor","toolDescription":"Split an animated GIF into individual frames","category":"image","bundle":"visual","engineSlug":"gif-frames"} },
    "webcam-photo": { component: EngineWorkspace, props: {"toolId":"webcam-photo","toolName":"Webcam Photo","toolDescription":"Take photos with your camera, with a countdown","category":"image","bundle":"visual","engineSlug":"webcam-photo"} },
    "image-auto-trim": { component: EngineWorkspace, props: {"toolId":"image-auto-trim","toolName":"Trim Image Edges","toolDescription":"Cut transparent padding or a white margin off a logo, scan or product photo automatically.","category":"image","bundle":"visual","engineSlug":"image-auto-trim"} },
    "png-chunk-inspector": { component: EngineWorkspace, props: {"toolId":"png-chunk-inspector","toolName":"PNG Chunk Inspector","toolDescription":"Inspect PNG chunks, offsets and CRC checksums","category":"image","bundle":"visual","engineSlug":"png-chunk-inspector"} },
    "png-validator": { component: EngineWorkspace, props: {"toolId":"png-validator","toolName":"PNG Structure Validator","toolDescription":"Check PNG signature, required chunks, ordering and CRCs","category":"image","bundle":"visual","engineSlug":"png-validator"} },
    "png-alpha-channel": { component: EngineWorkspace, props: {"toolId":"png-alpha-channel","toolName":"PNG Alpha Channel","toolDescription":"Extract, flatten or invert a still PNG’s transparency","category":"image","bundle":"visual","engineSlug":"png-alpha-channel"} },
    "apng-maker": { component: EngineWorkspace, props: {"toolId":"apng-maker","toolName":"Animated PNG Maker","toolDescription":"Make an APNG from still PNGs with individual frame durations and loop settings","category":"image","bundle":"visual","engineSlug":"apng-maker"} },
    "apng-extract-frames": { component: EngineWorkspace, props: {"toolId":"apng-extract-frames","toolName":"Animated PNG Frame Extractor","toolDescription":"Export composited APNG frames and their timing and loop settings","category":"image","bundle":"visual","engineSlug":"apng-extract-frames"} },
    "heic-converter": { component: EngineWorkspace, props: {"toolId":"heic-converter","toolName":"HEIC Converter","toolDescription":"Convert HEIC or HEIF images to JPEG, PNG or WebP","category":"image","bundle":"visual","engineSlug":"heic-converter"} },
    "image-ocr": { component: EngineWorkspace, props: {"toolId":"image-ocr","toolName":"Image OCR to Text","toolDescription":"Extract printed English text from images locally inside your browser using Tesseract WASM.","category":"image","bundle":"visual","engineSlug":"image-ocr"} },
    "tiff-converter": { component: EngineWorkspace, props: {"toolId":"tiff-converter","toolName":"TIFF Converter","toolDescription":"Convert a selected TIFF page to PNG, JPEG or WebP","category":"image","bundle":"visual","engineSlug":"tiff-converter"} },
    "mozjpeg-optimizer": { component: EngineWorkspace, props: {"toolId":"mozjpeg-optimizer","toolName":"MozJPEG Optimizer","toolDescription":"Re-encode images as JPEG with MozJPEG compression controls","category":"image","bundle":"visual","engineSlug":"mozjpeg-optimizer"} },
    "png-lossless-optimizer": { component: EngineWorkspace, props: {"toolId":"png-lossless-optimizer","toolName":"Lossless PNG Optimizer","toolDescription":"Optimize PNG compression with OxiPNG while retaining pixel values","category":"image","bundle":"visual","engineSlug":"png-lossless-optimizer"} },
    "image-palette-reducer": { component: EngineWorkspace, props: {"toolId":"image-palette-reducer","toolName":"Image Palette Reducer","toolDescription":"Reduce an image to a selected maximum number of colors","category":"image","bundle":"visual","engineSlug":"image-palette-reducer"} },
    "image-pad-square": { component: EngineWorkspace, props: {"toolId":"image-pad-square","toolName":"Pad Image to Square","toolDescription":"Center an image in a square without rescaling","category":"image","bundle":"visual","engineSlug":"image-pad-square"} },
    "image-histogram": { component: EngineWorkspace, props: {"toolId":"image-histogram","toolName":"Image Channel Histogram","toolDescription":"Count red, green, blue and alpha values by intensity","category":"image","bundle":"visual","engineSlug":"image-histogram"} },
    "image-vectorizer": { component: EngineWorkspace, props: {"toolId":"image-vectorizer","toolName":"Image Vectorizer","toolDescription":"Trace a raster image into SVG paths","category":"image","bundle":"visual","engineSlug":"image-vectorizer"} },
    "image-perspective-crop": { component: EngineWorkspace, props: {"toolId":"image-perspective-crop","toolName":"Document Perspective Crop","toolDescription":"Straighten a photo of a document using its four corner coordinates","category":"image","bundle":"visual","engineSlug":"image-perspective-crop"} },
    "document-scanner": { component: DocumentScannerTool, props: {} },
    "image-color-background-remover": { component: EngineWorkspace, props: {"toolId":"image-color-background-remover","toolName":"Remove Solid Image Background","toolDescription":"Remove connected background color starting at the edges","category":"image","bundle":"visual","engineSlug":"image-color-background-remover"} },
    "image-layer-editor": { component: ImageLayerWorkspace, props: {} },
    "pdf-studio": { component: EngineWorkspace, props: {"toolId":"pdf-studio","toolName":"PDF Studio","toolDescription":"Organize, annotate, sign and watermark, all in one workspace","category":"pdf","bundle":"pdf","engineSlug":"pdf-studio"} },
    "pdf-redact": { component: EngineWorkspace, props: {"toolId":"pdf-redact","toolName":"Redact PDF","toolDescription":"Black out words or areas so they are really gone. Comments, form answers and metadata are removed too.","category":"pdf","bundle":"pdf","engineSlug":"pdf-redact"} },
    "pdf-viewer": { component: PdfReaderWorkspace, props: {} },
    "pdf-extract": { component: EngineWorkspace, props: {"toolId":"pdf-extract","toolName":"Extract Pages from PDF","toolDescription":"Pick pages by clicking or typing 3, 12-14 and save them as a new PDF, with text and links kept.","category":"pdf","bundle":"pdf","engineSlug":"pdf-extract"} },
    "pdf-duplicate": { component: EngineWorkspace, props: {"toolId":"pdf-duplicate","toolName":"Duplicate Pages","toolDescription":"Copy pages within a document","category":"pdf","bundle":"pdf","engineSlug":"pdf-duplicate"} },
    "pdf-reverse": { component: EngineWorkspace, props: {"toolId":"pdf-reverse","toolName":"Reverse PDF Pages","toolDescription":"Turn the page order of a PDF around, so the last page comes first. Links and bookmarks still work.","category":"pdf","bundle":"pdf","engineSlug":"pdf-reverse"} },
    "pdf-organizer": { component: PdfOrganizerWorkspace, props: {} },
    "pdf-annotate": { component: EngineWorkspace, props: {"toolId":"pdf-annotate","toolName":"PDF Annotator","toolDescription":"Highlight, underline, draw and comment","category":"pdf","bundle":"pdf","engineSlug":"pdf-annotate"} },
    "pdf-sign": { component: EngineWorkspace, props: {"toolId":"pdf-sign","toolName":"Sign PDF","toolDescription":"Draw, type or photograph your signature, drag it to the line and save the PDF. A picture, not a certificate.","category":"pdf","bundle":"pdf","engineSlug":"pdf-sign"} },
    "pdf-to-text": { component: EngineWorkspace, props: {"toolId":"pdf-to-text","toolName":"PDF to Text","toolDescription":"Get the text of a PDF to copy or save as a .txt file, with the answers of filled-in forms.","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-text"} },
    "pdf-size-analyzer": { component: EngineWorkspace, props: {"toolId":"pdf-size-analyzer","toolName":"PDF Size Analyzer","toolDescription":"See what makes a PDF large: images, fonts, pages","category":"pdf","bundle":"pdf","engineSlug":"pdf-size-analyzer"} },
    "pdf-screenshot": { component: EngineWorkspace, props: {"toolId":"pdf-screenshot","toolName":"PDF Screenshot","toolDescription":"Capture a region of a page as a crisp PNG","category":"pdf","bundle":"pdf","engineSlug":"pdf-screenshot"} },
    "pdf-compare": { component: EngineWorkspace, props: {"toolId":"pdf-compare","toolName":"Compare PDF Files","toolDescription":"List the changed words of two PDF versions and mark every difference on the pages.","category":"pdf","bundle":"pdf","engineSlug":"pdf-compare"} },
    "pdf-header-footer": { component: EngineWorkspace, props: {"toolId":"pdf-header-footer","toolName":"Add Header and Footer to PDF","toolDescription":"Print the file name, a date, page numbers or your own text at the top and bottom of PDF pages.","category":"pdf","bundle":"pdf","engineSlug":"pdf-header-footer"} },
    "pdf-add-date": { component: EngineWorkspace, props: {"toolId":"pdf-add-date","toolName":"Add Date to PDF","toolDescription":"Print today's or any other date on PDF pages, with a word such as Received in front.","category":"pdf","bundle":"pdf","engineSlug":"pdf-add-date"} },
    "pdf-bates": { component: EngineWorkspace, props: {"toolId":"pdf-bates","toolName":"Bates Numbering for PDF","toolDescription":"Stamp Bates numbers such as ACME-000001 on one PDF or a whole set in one running sequence.","category":"pdf","bundle":"pdf","engineSlug":"pdf-bates"} },
    "pdf-flatten": { component: EngineWorkspace, props: {"toolId":"pdf-flatten","toolName":"Flatten PDF","toolDescription":"Turn filled-in form fields, highlights and comments into fixed page content.","category":"pdf","bundle":"pdf","engineSlug":"pdf-flatten"} },
    "pdf-structure": { component: EngineWorkspace, props: {"toolId":"pdf-structure","toolName":"PDF Structure Inspector","toolDescription":"Version, pages, fonts, attachments, color spaces and annotations","category":"pdf","bundle":"pdf","engineSlug":"pdf-structure"} },
    "pdf-page-counter": { component: EngineWorkspace, props: {"toolId":"pdf-page-counter","toolName":"PDF Page Counter","toolDescription":"How many pages: plus paper sizes and orientation","category":"pdf","bundle":"pdf","engineSlug":"pdf-page-counter"} },
    "pdf-page-dimensions": { component: EngineWorkspace, props: {"toolId":"pdf-page-dimensions","toolName":"PDF Page Size Checker","toolDescription":"See the size, paper name, rotation and boxes of every PDF page, with odd-sized pages grouped.","category":"pdf","bundle":"pdf","engineSlug":"pdf-page-dimensions"} },
    "pdf-version": { component: EngineWorkspace, props: {"toolId":"pdf-version","toolName":"PDF Version Checker","toolDescription":"PDF version, encryption, tagging and fast web view","category":"pdf","bundle":"pdf","engineSlug":"pdf-version"} },
    "pdf-fonts": { component: EngineWorkspace, props: {"toolId":"pdf-fonts","toolName":"PDF Font Inspector","toolDescription":"Which fonts are used, embedded or substituted","category":"pdf","bundle":"pdf","engineSlug":"pdf-fonts"} },
    "pdf-attachments": { component: EngineWorkspace, props: {"toolId":"pdf-attachments","toolName":"PDF Attachment Extractor","toolDescription":"List and save files embedded inside a PDF","category":"pdf","bundle":"pdf","engineSlug":"pdf-attachments"} },
    "pdf-color-space": { component: EngineWorkspace, props: {"toolId":"pdf-color-space","toolName":"PDF Color Space Inspector","toolDescription":"Image color spaces (RGB, CMYK, gray) and annotation types","category":"pdf","bundle":"pdf","engineSlug":"pdf-color-space"} },
    "text-to-pdf": { component: EngineWorkspace, props: {"toolId":"text-to-pdf","toolName":"Text to PDF","toolDescription":"Turn plain text into a clean, paginated PDF","category":"pdf","bundle":"pdf","engineSlug":"text-to-pdf"} },
    "pptx-to-pdf": { component: EngineWorkspace, props: {"toolId":"pptx-to-pdf","toolName":"PowerPoint to PDF","toolDescription":"Convert PowerPoint slides (PPTX) to a PDF, one slide per page","category":"pdf","bundle":"pdf","engineSlug":"pptx-to-pdf"} },
    "pdf-word-counter": { component: EngineWorkspace, props: {"toolId":"pdf-word-counter","toolName":"PDF Word Counter","toolDescription":"Words, characters, reading time and per-page counts","category":"pdf","bundle":"pdf","engineSlug":"pdf-word-counter"} },
    "pdf-to-html": { component: EngineWorkspace, props: {"toolId":"pdf-to-html","toolName":"PDF to HTML","toolDescription":"Convert the text layer into simple semantic HTML","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-html"} },
    "pdf-presentation": { component: PdfReaderWorkspace, props: {"mode":"presentation"} },
    "pdf-to-webp": { component: EngineWorkspace, props: {"toolId":"pdf-to-webp","toolName":"PDF to WebP","toolDescription":"Render pages as WebP images (where the browser supports it)","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-webp"} },
    "pdf-to-png": { component: EngineWorkspace, props: {"toolId":"pdf-to-png","toolName":"PDF to PNG","toolDescription":"Render pages as lossless PNG images","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-png"} },
    "pdf-extract-odd-even": { component: EngineWorkspace, props: {"toolId":"pdf-extract-odd-even","toolName":"Extract Odd or Even PDF Pages","toolDescription":"Save the odd pages, the even pages or both sets of a PDF, with even pages reversed if needed.","category":"pdf","bundle":"pdf","engineSlug":"pdf-extract-odd-even"} },
    "pdf-change-password": { component: EngineWorkspace, props: {"toolId":"pdf-change-password","toolName":"Change PDF Password","toolDescription":"Replace the password of a PDF you can open. The copy is test-opened before you get it.","category":"pdf","bundle":"pdf","engineSlug":"pdf-change-password"} },
    "pdf-restrict": { component: EngineWorkspace, props: {"toolId":"pdf-restrict","toolName":"Restrict PDF Printing, Copying and Editing","toolDescription":"Mark a PDF as no printing, copying or editing without an open password. Some readers ignore these limits.","category":"pdf","bundle":"pdf","engineSlug":"pdf-restrict"} },
    "pdf-n-up": { component: EngineWorkspace, props: {"toolId":"pdf-n-up","toolName":"Multiple PDF Pages per Sheet (N-up)","toolDescription":"Put 2, 4, 6, 9 or 16 PDF pages on each sheet to save paper.","category":"pdf","bundle":"pdf","engineSlug":"pdf-n-up"} },
    "pdf-booklet": { component: EngineWorkspace, props: {"toolId":"pdf-booklet","toolName":"PDF Booklet Maker","toolDescription":"Rearrange PDF pages for a folded booklet on A4, Letter or A3 paper, printed on both sides.","category":"pdf","bundle":"pdf","engineSlug":"pdf-booklet"} },
    "pdf-crop": { component: EngineWorkspace, props: {"toolId":"pdf-crop","toolName":"Crop PDF","toolDescription":"Cut PDF margins by dragging a frame, typing millimetres or trimming white edges. Text stays selectable.","category":"pdf","bundle":"pdf","engineSlug":"pdf-crop"} },
    "pdf-resize": { component: EngineWorkspace, props: {"toolId":"pdf-resize","toolName":"Resize PDF Pages","toolDescription":"Scale pages to A4, Letter, A3, A5 or Legal","category":"pdf","bundle":"pdf","engineSlug":"pdf-resize"} },
    "pdf-margins": { component: EngineWorkspace, props: {"toolId":"pdf-margins","toolName":"Add Margins to PDF","toolDescription":"Add white space around pages for binding or notes","category":"pdf","bundle":"pdf","engineSlug":"pdf-margins"} },
    "pdf-interleave": { component: EngineWorkspace, props: {"toolId":"pdf-interleave","toolName":"Merge Front and Back Scans","toolDescription":"Join scans of front and back pages into reading order, from two PDFs or one combined PDF.","category":"pdf","bundle":"pdf","engineSlug":"pdf-interleave"} },
    "base64-to-pdf": { component: EngineWorkspace, props: {"toolId":"base64-to-pdf","toolName":"Base64 to PDF","toolDescription":"Decode Base64 text or a PDF data URL into a downloadable PDF","category":"pdf","bundle":"pdf","engineSlug":"base64-to-pdf"} },
    "pdf-verify-signatures": { component: EngineWorkspace, props: {"toolId":"pdf-verify-signatures","toolName":"Verify PDF Digital Signatures","toolDescription":"Inspect embedded PDF PKCS#7 signatures, ByteRange byte integrity, and revision coverage locally.","category":"pdf","bundle":"pdf","engineSlug":"pdf-verify-signatures"} },
    "pdf-layers": { component: EngineWorkspace, props: {"toolId":"pdf-layers","toolName":"PDF Layers","toolDescription":"Inspect optional-content groups and save new default layer visibility","category":"pdf","bundle":"pdf","engineSlug":"pdf-layers"} },
    "pdf-linearize": { component: EngineWorkspace, props: {"toolId":"pdf-linearize","toolName":"Linearize PDF for Fast Web View","toolDescription":"Reorder a PDF so a browser can show page 1 while the rest is still downloading.","category":"pdf","bundle":"pdf","engineSlug":"pdf-linearize"} },
    "pdf-add-blank-page": { component: EngineWorkspace, props: {"toolId":"pdf-add-blank-page","toolName":"Add Blank PDF Pages","toolDescription":"Insert or append blank pages in a PDF","category":"pdf","bundle":"pdf","engineSlug":"pdf-add-blank-page"} },
    "pdf-page-labels": { component: EngineWorkspace, props: {"toolId":"pdf-page-labels","toolName":"PDF Page Labels","toolDescription":"Replace PDF navigation labels with custom numbering or prefixes","category":"pdf","bundle":"pdf","engineSlug":"pdf-page-labels"} },
    "pdf-attach-files": { component: EngineWorkspace, props: {"toolId":"pdf-attach-files","toolName":"Attach Files to PDF","toolDescription":"Embed files in a PDF as attachments","category":"pdf","bundle":"pdf","engineSlug":"pdf-attach-files"} },
    "pdf-export-annotations": { component: EngineWorkspace, props: {"toolId":"pdf-export-annotations","toolName":"Export PDF Annotations","toolDescription":"Export PDF comments and link annotations as JSON","category":"pdf","bundle":"pdf","engineSlug":"pdf-export-annotations"} },
    "pdf-to-markdown": { component: EngineWorkspace, props: {"toolId":"pdf-to-markdown","toolName":"PDF to Markdown","toolDescription":"Extract selectable text with a Markdown heading for each page","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-markdown"} },
    "pdf-ocr-to-text": { component: EngineWorkspace, props: {"toolId":"pdf-ocr-to-text","toolName":"PDF OCR to Text","toolDescription":"Recognize English text on scanned PDF pages locally without uploading your documents.","category":"pdf","bundle":"pdf","engineSlug":"pdf-ocr-to-text"} },
    "pdf-ocr-searchable": { component: EngineWorkspace, props: {"toolId":"pdf-ocr-searchable","toolName":"OCR PDF: Make a Scan Searchable","toolDescription":"Add an invisible, searchable text layer to a scanned English PDF. Pages that already have text are skipped.","category":"pdf","bundle":"pdf","engineSlug":"pdf-ocr-searchable"} },
    "pdf-to-pptx": { component: EngineWorkspace, props: {"toolId":"pdf-to-pptx","toolName":"PDF to PowerPoint","toolDescription":"Export PDF pages as images in a PowerPoint presentation","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-pptx"} },
    "pdf-form-filler": { component: EngineWorkspace, props: {"toolId":"pdf-form-filler","toolName":"PDF Form Filler","toolDescription":"Fill text boxes, check boxes and lists of a PDF form and save it, with the option to fix the answers.","category":"pdf","bundle":"pdf","engineSlug":"pdf-form-filler"} },
    "pdf-form-creator": { component: EngineWorkspace, props: {"toolId":"pdf-form-creator","toolName":"PDF Form Creator","toolDescription":"Add editable text, checkbox, and selection fields to PDF pages","category":"pdf","bundle":"pdf","engineSlug":"pdf-form-creator"} },
    "pdf-bookmarks-export": { component: EngineWorkspace, props: {"toolId":"pdf-bookmarks-export","toolName":"Export PDF Bookmarks","toolDescription":"Export nested bookmark titles and target pages as JSON","category":"pdf","bundle":"pdf","engineSlug":"pdf-bookmarks-export"} },
    "pdf-bookmarks-editor": { component: EngineWorkspace, props: {"toolId":"pdf-bookmarks-editor","toolName":"Replace PDF Bookmarks","toolDescription":"Create or replace PDF bookmarks from a JSON outline","category":"pdf","bundle":"pdf","engineSlug":"pdf-bookmarks-editor"} },
    "pdf-split-by-bookmark": { component: EngineWorkspace, props: {"toolId":"pdf-split-by-bookmark","toolName":"Split PDF by Bookmark","toolDescription":"Create one PDF per top-level bookmark page range","category":"pdf","bundle":"pdf","engineSlug":"pdf-split-by-bookmark"} },
    "pdf-remove-annotations": { component: EngineWorkspace, props: {"toolId":"pdf-remove-annotations","toolName":"Remove PDF Annotations","toolDescription":"Remove selected markup or links while retaining form fields","category":"pdf","bundle":"pdf","engineSlug":"pdf-remove-annotations"} },
    "pdf-to-csv": { component: EngineWorkspace, props: {"toolId":"pdf-to-csv","toolName":"PDF Text Tables to CSV","toolDescription":"Extract aligned selectable PDF text to one CSV per page","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-csv"} },
    "pdf-to-bmp": { component: EngineWorkspace, props: {"toolId":"pdf-to-bmp","toolName":"PDF to BMP","toolDescription":"Render selected PDF pages as individual bitmap images","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-bmp"} },
    "pdf-to-tiff": { component: EngineWorkspace, props: {"toolId":"pdf-to-tiff","toolName":"PDF to TIFF","toolDescription":"Render selected PDF pages as individual TIFF images","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-tiff"} },
    "tiff-to-pdf": { component: EngineWorkspace, props: {"toolId":"tiff-to-pdf","toolName":"TIFF to PDF","toolDescription":"Convert ordered pages from a TIFF scan into one PDF","category":"pdf","bundle":"pdf","engineSlug":"tiff-to-pdf"} },
    "pdf-to-cbz": { component: EngineWorkspace, props: {"toolId":"pdf-to-cbz","toolName":"PDF to CBZ","toolDescription":"Render selected PDF pages into an ordered comic book archive","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-cbz"} },
    "cbz-to-pdf": { component: EngineWorkspace, props: {"toolId":"cbz-to-pdf","toolName":"CBZ to PDF","toolDescription":"Put comic book archive images into a PDF in natural filename order","category":"pdf","bundle":"pdf","engineSlug":"cbz-to-pdf"} },
    "pdf-color-adjust": { component: EngineWorkspace, props: {"toolId":"pdf-color-adjust","toolName":"Invert PDF Colors and Adjust Contrast","toolDescription":"Invert a PDF for dark reading with selectable text, or raise the contrast of a pale scan.","category":"pdf","bundle":"pdf","engineSlug":"pdf-color-adjust"} },
    "pdf-to-xlsx": { component: EngineWorkspace, props: {"toolId":"pdf-to-xlsx","toolName":"PDF Text Tables to Excel","toolDescription":"Extract aligned selectable PDF text to separate workbook sheets","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-xlsx"} },
    "xlsx-to-pdf": { component: XlsxToPdf, props: {} },
    "csv-studio": { component: CsvStudioWorkspace, props: {} },
    "mock-data-generator": { component: EngineWorkspace, props: {"toolId":"mock-data-generator","toolName":"Mock Data Generator","toolDescription":"Make up to 10,000 rows of test data with your own columns, as JSON or CSV. A seed word repeats the same rows.","category":"developer","bundle":"developer","engineSlug":"mock-data-generator"} },
    "csv-analyzer": { component: EngineWorkspace, props: {"toolId":"csv-analyzer","toolName":"CSV Analyzer","toolDescription":"See the type, empty cells, range, mean, median and outliers of every column in a CSV file.","category":"data","bundle":"data","engineSlug":"csv-analyzer"} },
    "csv-cleaner": { component: EngineWorkspace, props: {"toolId":"csv-cleaner","toolName":"CSV Cleaner","toolDescription":"Trim cells, drop empty and repeated rows, unify dates and strip currency signs, with a report.","category":"data","bundle":"data","engineSlug":"csv-cleaner"} },
    "csv-chart": { component: EngineWorkspace, props: {"toolId":"csv-chart","toolName":"CSV Charts","toolDescription":"Draw a bar, line, pie, scatter chart or histogram from two CSV columns. Save it as PNG or SVG.","category":"data","bundle":"data","engineSlug":"csv-chart"} },
    "csv-missing": { component: CsvMissing, props: {} },
    "csv-split-column": { component: EngineWorkspace, props: {"toolId":"csv-split-column","toolName":"Column Splitter","toolDescription":"Split names, addresses or dates in one CSV column into several, at any separator, with a limit.","category":"data","bundle":"data","engineSlug":"csv-split-column"} },
    "csv-merge-columns": { component: EngineWorkspace, props: {"toolId":"csv-merge-columns","toolName":"Column Merger","toolDescription":"Join first and last name, address parts or keys into one CSV column, in any order, skipping gaps.","category":"data","bundle":"data","engineSlug":"csv-merge-columns"} },
    "csv-sort-filter": { component: CsvSortFilter, props: {} },
    "json-validator": { component: EngineWorkspace, props: {"toolId":"json-validator","toolName":"JSON Validator","toolDescription":"Check whether a text is valid JSON. The first fault is shown with line, column and a plain explanation.","category":"data","bundle":"data","engineSlug":"json-validator"} },
    "json-viewer": { component: EngineWorkspace, props: {"toolId":"json-viewer","toolName":"JSON Viewer","toolDescription":"Look through JSON as a tree: fold, search names and values, and copy the path or value of an entry.","category":"data","bundle":"data","engineSlug":"json-viewer"} },
    "tsv-to-csv": { component: EngineWorkspace, props: {"toolId":"tsv-to-csv","toolName":"TSV to CSV","toolDescription":"Convert tab-separated text or copied spreadsheet cells to CSV with correct quotation marks.","category":"data","bundle":"data","engineSlug":"tsv-to-csv"} },
    "csv-to-tsv": { component: EngineWorkspace, props: {"toolId":"csv-to-tsv","toolName":"CSV to TSV","toolDescription":"Convert CSV to tab-separated text that pastes into Excel or Google Sheets in the right columns.","category":"data","bundle":"data","engineSlug":"csv-to-tsv"} },
    "csv-delimiter-converter": { component: EngineWorkspace, props: {"toolId":"csv-delimiter-converter","toolName":"CSV Delimiter Converter","toolDescription":"Change a CSV between comma, semicolon, tab and pipe with correct quotation marks.","category":"data","bundle":"data","engineSlug":"csv-delimiter-converter"} },
    "csv-validator": { component: EngineWorkspace, props: {"toolId":"csv-validator","toolName":"CSV Validator","toolDescription":"Find rows with missing or extra cells, repeated column names and open quotation marks in a CSV file.","category":"data","bundle":"data","engineSlug":"csv-validator"} },
    "csv-formatter": { component: EngineWorkspace, props: {"toolId":"csv-formatter","toolName":"CSV Formatter","toolDescription":"Rewrite a CSV with consistent quotation marks, line ends and an optional UTF-8 mark for Excel.","category":"data","bundle":"data","engineSlug":"csv-formatter"} },
    "statistics-calculator": { component: EngineWorkspace, props: {"toolId":"statistics-calculator","toolName":"Statistics Calculator","toolDescription":"Mean, median, mode, quartiles, range, standard deviation and outliers for a list of numbers.","category":"data","bundle":"data","engineSlug":"statistics-calculator"} },
    "standard-deviation": { component: EngineWorkspace, props: {"toolId":"standard-deviation","toolName":"Standard Deviation Calculator","toolDescription":"Get the sample and population standard deviation and variance of a list, with the steps.","category":"data","bundle":"data","engineSlug":"standard-deviation"} },
    "percentile-calculator": { component: EngineWorkspace, props: {"toolId":"percentile-calculator","toolName":"Percentile Calculator","toolDescription":"Find any percentile of a list with the method you need, or the percentile rank of a value.","category":"data","bundle":"data","engineSlug":"percentile-calculator"} },
    "json-sort-keys": { component: EngineWorkspace, props: {"toolId":"json-sort-keys","toolName":"JSON Sort Keys","toolDescription":"Sort the keys of a JSON document at every level, so two files can be compared line by line.","category":"developer","bundle":"data","engineSlug":"json-sort-keys"} },
    "json-flatten": { component: EngineWorkspace, props: {"toolId":"json-flatten","toolName":"JSON Flatten","toolDescription":"Turn nested JSON into flat paths such as project.tags[0], or JSON Pointers. Can be reversed.","category":"developer","bundle":"data","engineSlug":"json-flatten"} },
    "json-unflatten": { component: EngineWorkspace, props: {"toolId":"json-unflatten","toolName":"JSON Unflatten","toolDescription":"Rebuild nested JSON from paths such as user.tags[0] or JSON Pointers. Clashing paths are named.","category":"developer","bundle":"data","engineSlug":"json-unflatten"} },
    "json-escape": { component: EngineWorkspace, props: {"toolId":"json-escape","toolName":"JSON Escape","toolDescription":"Escape quotes, backslashes and line breaks for JSON, with optional codes for accents and emoji.","category":"developer","bundle":"data","engineSlug":"json-escape"} },
    "json-unescape": { component: EngineWorkspace, props: {"toolId":"json-unescape","toolName":"JSON Unescape","toolDescription":"Turn \\n, \\\" and \\u codes back into normal text. For logs and JSON stored inside JSON.","category":"developer","bundle":"data","engineSlug":"json-unescape"} },
    "csv-to-sql": { component: EngineWorkspace, props: {"toolId":"csv-to-sql","toolName":"CSV to SQL INSERT","toolDescription":"Turn a CSV table into INSERT statements with NULLs, correct quoting and codes such as 00501 kept as text.","category":"developer","bundle":"developer","engineSlug":"csv-to-sql"} },
    "json-to-sql": { component: EngineWorkspace, props: {"toolId":"json-to-sql","toolName":"JSON to SQL INSERT","toolDescription":"Turn a JSON array into INSERT statements with the right quotes for your database, NULLs and optional CREATE TABLE.","category":"developer","bundle":"developer","engineSlug":"json-to-sql"} },
    "json-to-jsonl": { component: EngineWorkspace, props: {"toolId":"json-to-jsonl","toolName":"JSON to JSON Lines","toolDescription":"Turn a JSON array into JSON Lines with one entry per line, for BigQuery, logs and AI training files.","category":"data","bundle":"data","engineSlug":"json-to-jsonl"} },
    "jsonl-to-json": { component: EngineWorkspace, props: {"toolId":"jsonl-to-json","toolName":"JSON Lines to JSON","toolDescription":"Join JSON Lines into one JSON array. A broken line is named, and long IDs keep all digits.","category":"data","bundle":"data","engineSlug":"jsonl-to-json"} },
    "csv-to-jsonl": { component: EngineWorkspace, props: {"toolId":"csv-to-jsonl","toolName":"CSV to JSON Lines","toolDescription":"Turn CSV rows into JSON Lines for BigQuery, Elasticsearch or AI training. Codes keep their zeros.","category":"data","bundle":"data","engineSlug":"csv-to-jsonl"} },
    "jsonl-to-csv": { component: EngineWorkspace, props: {"toolId":"jsonl-to-csv","toolName":"JSON Lines to CSV","toolDescription":"Turn JSON Lines into a table with a column for every key. Opens in Excel and Google Sheets.","category":"data","bundle":"data","engineSlug":"jsonl-to-csv"} },
    "jsonc-to-json": { component: EngineWorkspace, props: {"toolId":"jsonc-to-json","toolName":"JSONC to JSON","toolDescription":"Remove comments and trailing commas from tsconfig.json and other JSONC files to get plain JSON.","category":"data","bundle":"data","engineSlug":"jsonc-to-json"} },
    "json5-to-json": { component: EngineWorkspace, props: {"toolId":"json5-to-json","toolName":"JSON5 to JSON","toolDescription":"Convert JSON5 with unquoted keys, single quotes, comments and hex numbers to plain JSON.","category":"data","bundle":"data","engineSlug":"json5-to-json"} },
    "json-repair": { component: EngineWorkspace, props: {"toolId":"json-repair","toolName":"JSON Repair","toolDescription":"Fix missing quotes and commas, comments, Python words and cut-off brackets in broken JSON.","category":"data","bundle":"data","engineSlug":"json-repair"} },
    "json-canonicalize": { component: EngineWorkspace, props: {"toolId":"json-canonicalize","toolName":"Canonical JSON (RFC 8785)","toolDescription":"Write JSON in its canonical form, so that the same data always gives the same hash or signature.","category":"data","bundle":"data","engineSlug":"json-canonicalize"} },
    "csv-transpose": { component: EngineWorkspace, props: {"toolId":"csv-transpose","toolName":"CSV Transpose","toolDescription":"Swap the rows and columns of a CSV file. Every cell stays as it is and short rows are filled.","category":"data","bundle":"data","engineSlug":"csv-transpose"} },
    "csv-column-redactor": { component: EngineWorkspace, props: {"toolId":"csv-column-redactor","toolName":"CSV Column Redactor","toolDescription":"Replace private CSV columns with a fixed text or with labels that keep people apart.","category":"data","bundle":"data","engineSlug":"csv-column-redactor"} },
    "csv-pivot": { component: EngineWorkspace, props: {"toolId":"csv-pivot","toolName":"CSV Pivot Table","toolDescription":"Group a CSV by one column, spread another into new columns, and get sums, counts or averages.","category":"data","bundle":"data","engineSlug":"csv-pivot"} },
    "csv-unpivot": { component: EngineWorkspace, props: {"toolId":"csv-unpivot","toolName":"CSV Unpivot","toolDescription":"Turn column headings such as Q1 and Q2 into rows. Choose which columns stay and name the new ones.","category":"data","bundle":"data","engineSlug":"csv-unpivot"} },
    "csv-join": { component: EngineWorkspace, props: {"toolId":"csv-join","toolName":"CSV Join","toolDescription":"Join two CSV files by a shared column: inner, left or full outer, with a count of unmatched rows.","category":"data","bundle":"data","engineSlug":"csv-join"} },
    "csv-to-markdown": { component: EngineWorkspace, props: {"toolId":"csv-to-markdown","toolName":"CSV to Markdown","toolDescription":"Turn a CSV into a Markdown table for READMEs, issues and notes, with right-aligned numbers.","category":"data","bundle":"data","engineSlug":"csv-to-markdown"} },
    "csv-to-html": { component: EngineWorkspace, props: {"toolId":"csv-to-html","toolName":"CSV to HTML","toolDescription":"Turn a CSV into a clean HTML table with head and body, or a complete page ready to print.","category":"data","bundle":"data","engineSlug":"csv-to-html"} },
    "csv-to-xml": { component: EngineWorkspace, props: {"toolId":"csv-to-xml","toolName":"CSV to XML","toolDescription":"Convert CSV rows to XML elements with your own root and row tags. Special signs are escaped.","category":"data","bundle":"data","engineSlug":"csv-to-xml"} },
    "csv-to-yaml": { component: EngineWorkspace, props: {"toolId":"csv-to-yaml","toolName":"CSV to YAML","toolDescription":"Convert CSV rows to a YAML list. Words like no, dates and codes are quoted so they stay text.","category":"data","bundle":"data","engineSlug":"csv-to-yaml"} },
    "json-pointer": { component: EngineWorkspace, props: {"toolId":"json-pointer","toolName":"JSON Pointer","toolDescription":"Read one value from a JSON document with a pointer such as /items/0/name. Explains ~0 and ~1.","category":"data","bundle":"data","engineSlug":"json-pointer"} },
    "json-patch": { component: EngineWorkspace, props: {"toolId":"json-patch","toolName":"JSON Patch","toolDescription":"Apply a JSON Patch to a document and see the result. The step that fails is named with the reason.","category":"data","bundle":"data","engineSlug":"json-patch"} },
    "json-merge-patch": { component: EngineWorkspace, props: {"toolId":"json-merge-patch","toolName":"JSON Merge Patch","toolDescription":"Merge a small JSON patch into a document. Keys with null are deleted and lists are replaced.","category":"data","bundle":"data","engineSlug":"json-merge-patch"} },
    "json-structural-diff": { component: EngineWorkspace, props: {"toolId":"json-structural-diff","toolName":"JSON Patch Generator","toolDescription":"Compare two JSON documents and get the changes as a JSON Patch with add, remove and replace steps.","category":"data","bundle":"data","engineSlug":"json-structural-diff"} },
    "json-stats": { component: EngineWorkspace, props: {"toolId":"json-stats","toolName":"JSON Statistics","toolDescription":"Count the values, levels, keys and types of a JSON document and see its size in bytes.","category":"data","bundle":"data","engineSlug":"json-stats"} },
    "json-redactor": { component: EngineWorkspace, props: {"toolId":"json-redactor","toolName":"JSON Redactor","toolDescription":"Replace private values in JSON by path or by property name at any depth before you share it.","category":"data","bundle":"data","engineSlug":"json-redactor"} },
    "json-schema-validator": { component: EngineWorkspace, props: {"toolId":"json-schema-validator","toolName":"JSON Schema Validator","toolDescription":"Check JSON against a schema, draft 4 to 2020-12. Says in plain words what is wrong and where.","category":"data","bundle":"data","engineSlug":"json-schema-validator"} },
    "geojson-validator": { component: EngineWorkspace, props: {"toolId":"geojson-validator","toolName":"GeoJSON Validator","toolDescription":"Check GeoJSON for wrong types, open rings and coordinates out of range, with a clear message.","category":"data","bundle":"data","engineSlug":"geojson-validator"} },
    "geojson-bounds": { component: EngineWorkspace, props: {"toolId":"geojson-bounds","toolName":"GeoJSON Coordinate Bounds","toolDescription":"Find the smallest and largest longitude and latitude of a GeoJSON file, ready for bbox.","category":"data","bundle":"data","engineSlug":"geojson-bounds"} },
    "geojson-precision": { component: EngineWorkspace, props: {"toolId":"geojson-precision","toolName":"GeoJSON Coordinate Precision","toolDescription":"Round the coordinates of a GeoJSON file to 5 or 6 decimals and make the file much smaller.","category":"data","bundle":"data","engineSlug":"geojson-precision"} },
    "json-to-markdown-table": { component: EngineWorkspace, props: {"toolId":"json-to-markdown-table","toolName":"JSON to Markdown Table","toolDescription":"Turn a JSON array of objects into a Markdown table for a README, an issue or a wiki page.","category":"data","bundle":"data","engineSlug":"json-to-markdown-table"} },
    "yaml-to-csv": { component: EngineWorkspace, props: {"toolId":"yaml-to-csv","toolName":"YAML to CSV","toolDescription":"Turn a YAML list into a CSV table. Versions such as 1.10 and codes such as 0010 stay as written.","category":"data","bundle":"data","engineSlug":"yaml-to-csv"} },
    "csv-to-xlsx": { component: EngineWorkspace, props: {"toolId":"csv-to-xlsx","toolName":"CSV to Excel","toolDescription":"Make an Excel workbook from CSV. Codes like 00123 stay whole and number columns become real numbers.","category":"data","bundle":"data","engineSlug":"csv-to-xlsx"} },
    "xlsx-to-csv": { component: EngineWorkspace, props: {"toolId":"xlsx-to-csv","toolName":"Excel to CSV","toolDescription":"Convert each sheet of an Excel workbook to CSV with full numbers, leading zeros and YYYY-MM-DD dates.","category":"data","bundle":"data","engineSlug":"xlsx-to-csv"} },
    "xlsx-split-sheets": { component: EngineWorkspace, props: {"toolId":"xlsx-split-sheets","toolName":"Split Excel Sheets into Files","toolDescription":"Save each sheet of an Excel workbook as its own XLSX file, named after the sheet, or all as a ZIP.","category":"data","bundle":"data","engineSlug":"xlsx-split-sheets"} },
    "sqlite-playground": { component: EngineWorkspace, props: {"toolId":"sqlite-playground","toolName":"SQLite Playground","toolDescription":"Query or edit a local SQLite database and import CSV data","category":"data","bundle":"data","engineSlug":"sqlite-playground"} },
    "sqlite-viewer": { component: EngineWorkspace, props: {"toolId":"sqlite-viewer","toolName":"SQLite Database Viewer","toolDescription":"Inspect the tables, indexes and schema of a local SQLite database","category":"data","bundle":"data","engineSlug":"sqlite-viewer"} },
    "csv-compare-by-key": { component: CsvCompare, props: {} },
    "csv-append-by-header": { component: CsvAppend, props: {} },
    "csv-split-by-value": { component: CsvSplit, props: {} },
    "csv-dedupe-by-column": { component: CsvDedupe, props: {} },
    "csv-to-vcard": { component: EngineWorkspace, props: {"toolId":"csv-to-vcard","toolName":"CSV to vCard (VCF)","toolDescription":"Turn a contact list from Excel or Google into a VCF file that iPhone and Android can import.","category":"data","bundle":"data","engineSlug":"csv-to-vcard"} },
    "vcard-to-csv": { component: EngineWorkspace, props: {"toolId":"vcard-to-csv","toolName":"vCard (VCF) to CSV","toolDescription":"Turn a VCF export from your phone into a table with names, numbers, emails, companies and notes.","category":"data","bundle":"data","engineSlug":"vcard-to-csv"} },
    "vcard-merge": { component: EngineWorkspace, props: {"toolId":"vcard-merge","toolName":"Merge VCF Files","toolDescription":"Join many contact files into one VCF and leave out contacts with the same email or phone number.","category":"data","bundle":"data","engineSlug":"vcard-merge"} },
    "vcard-split": { component: EngineWorkspace, props: {"toolId":"vcard-split","toolName":"Split VCF File","toolDescription":"Cut a VCF export into single contact files named after the person. All details stay as they are.","category":"data","bundle":"data","engineSlug":"vcard-split"} },
    "csv-to-ics": { component: EngineWorkspace, props: {"toolId":"csv-to-ics","toolName":"CSV to ICS Calendar","toolDescription":"Turn a table of events into an ICS file for Google Calendar, Outlook or Apple Calendar.","category":"data","bundle":"data","engineSlug":"csv-to-ics"} },
    "ics-to-csv": { component: EngineWorkspace, props: {"toolId":"ics-to-csv","toolName":"ICS Calendar to CSV","toolDescription":"Turn a calendar export into a table with title, start, end, place, time zone and repeat rule.","category":"data","bundle":"data","engineSlug":"ics-to-csv"} },
    "csv-to-geojson": { component: EngineWorkspace, props: {"toolId":"csv-to-geojson","toolName":"CSV to GeoJSON Points","toolDescription":"Turn a table with latitude and longitude into GeoJSON points. Other columns become properties.","category":"data","bundle":"data","engineSlug":"csv-to-geojson"} },
    "geojson-to-csv": { component: EngineWorkspace, props: {"toolId":"geojson-to-csv","toolName":"GeoJSON Points to CSV","toolDescription":"Turn GeoJSON points into a table with longitude, latitude and a column for each property.","category":"data","bundle":"data","engineSlug":"geojson-to-csv"} },
    "gpx-to-geojson": { component: GpxToGeojson, props: {} },
    "kml-to-geojson": { component: EngineWorkspace, props: {"toolId":"kml-to-geojson","toolName":"KML to GeoJSON","toolDescription":"Turn a KML file from Google Earth or My Maps into GeoJSON with names, descriptions and heights.","category":"data","bundle":"data","engineSlug":"kml-to-geojson"} },
    "geojson-to-wkt": { component: GeojsonToWkt, props: {} },
    "wkt-to-geojson": { component: EngineWorkspace, props: {"toolId":"wkt-to-geojson","toolName":"WKT to GeoJSON","toolDescription":"Turn POINT, LINESTRING, POLYGON and other Well-Known Text into GeoJSON, one shape per line.","category":"data","bundle":"data","engineSlug":"wkt-to-geojson"} },
    "benchmark-comparison": { component: EngineWorkspace, props: {"toolId":"benchmark-comparison","toolName":"Benchmark Comparison","toolDescription":"Compare the run times of two versions by median, mean and P95, and see the change in percent.","category":"data","bundle":"data","engineSlug":"benchmark-comparison"} },
    "regex-tester": { component: JellyRegexTesterTool, props: {} },
    "timestamp-converter": { component: EngineWorkspace, props: {"toolId":"timestamp-converter","toolName":"Timestamp Converter","toolDescription":"Convert epoch seconds or milliseconds to a date and back, with time zones, ISO 8601, RFC 2822 and HTTP format.","category":"developer","bundle":"developer","engineSlug":"timestamp-converter"} },
    "color-converter": { component: EngineWorkspace, props: {"toolId":"color-converter","toolName":"Color Picker","toolDescription":"Pick and convert HEX, RGB, HSL, HSV and OKLCH","category":"design","bundle":"design","engineSlug":"color-tools"} },
    "contrast-checker": { component: EngineWorkspace, props: {"toolId":"contrast-checker","toolName":"Contrast Checker","toolDescription":"WCAG 2 contrast ratio for text and UI","category":"design","bundle":"design","engineSlug":"contrast-checker"} },
    "url-cleaner": { component: EngineWorkspace, props: {"toolId":"url-cleaner","toolName":"URL Cleaner","toolDescription":"Remove utm, fbclid, gclid and other tracking codes from links and see what was taken out. Many links at once.","category":"developer","bundle":"developer","engineSlug":"url-cleaner"} },
    "regex-library": { component: EngineWorkspace, props: {"toolId":"regex-library","toolName":"Regex Library","toolDescription":"Ready regex patterns for email, dates, phone, PAN, PIN code, UUID and more, each with matching and failing examples.","category":"developer","bundle":"developer","engineSlug":"regex-library"} },
    "hash-generator": { component: EngineWorkspace, props: {"toolId":"hash-generator","toolName":"Hash Generator","toolDescription":"Get the SHA-256, SHA-384, SHA-512 or SHA-1 hash of a text, or an HMAC with your own secret.","category":"developer","bundle":"filesSecurity","engineSlug":"hash-generator"} },
    "nanoid-generator": { component: EngineWorkspace, props: {"toolId":"nanoid-generator","toolName":"Nano ID Generator","toolDescription":"Create short random IDs that are safe in web addresses. Choose the length and up to 1,000 at once.","category":"developer","bundle":"developer","engineSlug":"nanoid-generator"} },
    "sql-minifier": { component: EngineWorkspace, props: {"toolId":"sql-minifier","toolName":"SQL Minifier","toolDescription":"Put an SQL query on one line. Removes comments and spaces, keeps quoted text and optimizer hints.","category":"developer","bundle":"developer","engineSlug":"sql-minifier"} },
    "yaml-formatter": { component: EngineWorkspace, props: {"toolId":"yaml-formatter","toolName":"YAML Formatter","toolDescription":"Format YAML with even indentation. Comments, anchors and key order stay, and errors show line and column.","category":"developer","bundle":"developer","engineSlug":"yaml-formatter"} },
    "xml-validator": { component: EngineWorkspace, props: {"toolId":"xml-validator","toolName":"XML Validator","toolDescription":"Check XML for open tags, bare ampersands, bad attributes and unknown entities, with line and column.","category":"developer","bundle":"developer","engineSlug":"xml-validator"} },
    "http-status": { component: EngineWorkspace, props: {"toolId":"http-status","toolName":"HTTP Status Code Lookup","toolDescription":"Look up an HTTP status code by number, group such as 4xx, or word, and see what it means and what to do.","category":"developer","bundle":"developer","engineSlug":"http-status"} },
    "mime-lookup": { component: EngineWorkspace, props: {"toolId":"mime-lookup","toolName":"MIME Type Lookup","toolDescription":"Find the MIME type for a file ending, or the endings for a type. Several entries at once.","category":"developer","bundle":"developer","engineSlug":"mime-lookup"} },
    "keyboard-tester": { component: KeyboardTesterWorkspace, props: {} },
    "unicode-converter": { component: EngineWorkspace, props: {"toolId":"unicode-converter","toolName":"Unicode Escape Converter","toolDescription":"Write emoji and accents as escape codes for JavaScript, JSON, Python, CSS or HTML, or decode them again.","category":"developer","bundle":"developer","engineSlug":"unicode-converter"} },
    "code-point-converter": { component: EngineWorkspace, props: {"toolId":"code-point-converter","toolName":"Unicode Code Point Converter","toolDescription":"Turn text into Unicode code points in six notations, and code points back into text.","category":"developer","bundle":"developer","engineSlug":"code-point-converter"} },
    "base32-encoder": { component: EngineWorkspace, props: {"toolId":"base32-encoder","toolName":"Base32 Encoder and Decoder","toolDescription":"Encode text or hex to Base32 and decode it to text and bytes, including two-factor keys.","category":"developer","bundle":"developer","engineSlug":"base32-encoder"} },
    "rot13": { component: EngineWorkspace, props: {"toolId":"rot13","toolName":"ROT13","toolDescription":"Move each letter 13 places to hide or read a text. The same step encodes and decodes.","category":"developer","bundle":"developer","engineSlug":"rot13"} },
    "morse-code": { component: EngineWorkspace, props: {"toolId":"morse-code","toolName":"Morse Code Translator","toolDescription":"Translate text into Morse code and back, with punctuation, clear word breaks and a note on unknown signs.","category":"developer","bundle":"developer","engineSlug":"morse-code"} },
    "unicode-inspector": { component: EngineWorkspace, props: {"toolId":"unicode-inspector","toolName":"Unicode Character Inspector","toolDescription":"See each character of a text with its Unicode number and bytes. Finds invisible signs and look-alike letters.","category":"developer","bundle":"developer","engineSlug":"unicode-inspector"} },
    "query-string-builder": { component: EngineWorkspace, props: {"toolId":"query-string-builder","toolName":"Query String Builder","toolDescription":"Turn name=value lines into a correct URL query. Good for UTM links, API tests and mailto links.","category":"developer","bundle":"developer","engineSlug":"query-string-builder"} },
    "query-string-parser": { component: EngineWorkspace, props: {"toolId":"query-string-parser","toolName":"Query String Parser","toolDescription":"Paste a link and see each URL parameter decoded, repeated names as a list, plus the same data as JSON.","category":"developer","bundle":"developer","engineSlug":"query-string-parser"} },
    "http-client": { component: EngineWorkspace, props: {"toolId":"http-client","toolName":"HTTP Client","toolDescription":"Build and optionally send GET, POST, PUT, PATCH, and DELETE HTTP requests directly from your browser (subject to CORS).","category":"developer","bundle":"developer","engineSlug":"http-client"} },
    "curl-converter": { component: EngineWorkspace, props: {"toolId":"curl-converter","toolName":"cURL Converter","toolDescription":"Paste a curl command and get the same request in fetch, axios, Python requests or HTTPie.","category":"developer","bundle":"developer","engineSlug":"curl-converter"} },
    "curl-generator": { component: EngineWorkspace, props: {"toolId":"curl-generator","toolName":"cURL Generator","toolDescription":"Fill in URL, method, headers and body and get a curl command with correct shell quotes.","category":"developer","bundle":"developer","engineSlug":"curl-generator"} },
    "fetch-generator": { component: EngineWorkspace, props: {"toolId":"fetch-generator","toolName":"JavaScript Fetch Generator","toolDescription":"Write fetch() code for a request with headers, JSON or form body, timeout and status check.","category":"developer","bundle":"developer","engineSlug":"fetch-generator"} },
    "axios-generator": { component: EngineWorkspace, props: {"toolId":"axios-generator","toolName":"Axios Code Generator","toolDescription":"Write axios code for a request with params, headers, body, timeout and error handling.","category":"developer","bundle":"developer","engineSlug":"axios-generator"} },
    "httpie-generator": { component: EngineWorkspace, props: {"toolId":"httpie-generator","toolName":"HTTPie Command Generator","toolDescription":"Fill in URL, method, headers and body and get an HTTPie command for the terminal, with correct quotes.","category":"developer","bundle":"developer","engineSlug":"httpie-generator"} },
    "http-headers-reference": { component: EngineWorkspace, props: {"toolId":"http-headers-reference","toolName":"HTTP Headers Reference","toolDescription":"Look up an HTTP header by name or subject and see who sends it, what it does and an example value.","category":"developer","bundle":"developer","engineSlug":"http-headers-reference"} },
    "git-commands": { component: GitCommandsTool, props: {} },
    "ascii-table": { component: AsciiTableTool, props: {} },
    "gitignore-generator": { component: GitignoreGeneratorTool, props: {} },
    "conventional-commit": { component: EngineWorkspace, props: {"toolId":"conventional-commit","toolName":"Conventional Commit Generator","toolDescription":"Build a commit message with type, scope, body and breaking change, and see the version bump.","category":"developer","bundle":"developer","engineSlug":"conventional-commit"} },
    "git-branch-name": { component: EngineWorkspace, props: {"toolId":"git-branch-name","toolName":"Git Branch Name Generator","toolDescription":"Turn a ticket title into a valid Git branch name with prefix, ticket number and a sensible length.","category":"developer","bundle":"developer","engineSlug":"git-branch-name"} },
    "semver-calculator": { component: EngineWorkspace, props: {"toolId":"semver-calculator","toolName":"SemVer Calculator","toolDescription":"Get the next patch, minor, major or prerelease version and check it against an npm range.","category":"developer","bundle":"developer","engineSlug":"semver-calculator"} },
    "semver-parser": { component: EngineWorkspace, props: {"toolId":"semver-parser","toolName":"SemVer Parser","toolDescription":"Split a version into major, minor, patch, prerelease and build, and see whether it is a valid, stable release.","category":"developer","bundle":"developer","engineSlug":"semver-parser"} },
    "github-url-parser": { component: EngineWorkspace, props: {"toolId":"github-url-parser","toolName":"GitHub URL Parser","toolDescription":"Paste a GitHub address to get its parts, the raw file, the ZIP and the clone commands.","category":"developer","bundle":"developer","engineSlug":"github-url-parser"} },
    "sql-in-clause": { component: EngineWorkspace, props: {"toolId":"sql-in-clause","toolName":"SQL IN Clause Generator","toolDescription":"Paste a column of values and get an SQL IN list with quotes, commas and no repeats. Splits lists over 1,000.","category":"developer","bundle":"developer","engineSlug":"sql-in-clause"} },
    "html-playground": { component: EngineWorkspace, props: {"toolId":"html-playground","toolName":"HTML / CSS / JS Playground","toolDescription":"Write HTML, CSS and JavaScript and see the page live, with a console. Save everything as one .html file.","category":"developer","bundle":"developer","engineSlug":"html-playground"} },
    "css-playground": { component: EngineWorkspace, props: {"toolId":"css-playground","toolName":"CSS Playground","toolDescription":"Change CSS and see the result live on a sample card or on your own HTML. Save the page as one file.","category":"developer","bundle":"developer","engineSlug":"css-playground"} },
    "javascript-playground": { component: EngineWorkspace, props: {"toolId":"javascript-playground","toolName":"JavaScript Playground","toolDescription":"Run JavaScript and read logs and errors with line numbers. Separated from the site, no installation.","category":"developer","bundle":"developer","engineSlug":"javascript-playground"} },
    "regex-escape": { component: EngineWorkspace, props: {"toolId":"regex-escape","toolName":"Regex Escape","toolDescription":"Put a backslash before every regex sign, so a search finds your text exactly as typed.","category":"developer","bundle":"developer","engineSlug":"regex-escape"} },
    "regex-splitter": { component: EngineWorkspace, props: {"toolId":"regex-splitter","toolName":"Regex Splitter","toolDescription":"Cut text into pieces wherever a regular expression matches. Handles mixed separators, sentences and capitals.","category":"developer","bundle":"developer","engineSlug":"regex-splitter"} },
    "jwt-generator": { component: EngineWorkspace, props: {"toolId":"jwt-generator","toolName":"JWT Generator / Signer","toolDescription":"Create a signed test token from your claims and a secret, in the browser. HS256, HS384 or HS512.","category":"developer","bundle":"filesSecurity","engineSlug":"jwt-generator"} },
    "cidr-splitter": { component: EngineWorkspace, props: {"toolId":"cidr-splitter","toolName":"Subnet Splitter","toolDescription":"Divide an IPv4 network into equal subnets with ranges, broadcast addresses and host counts.","category":"developer","bundle":"developer","engineSlug":"cidr-splitter"} },
    "ip-range-to-cidr": { component: EngineWorkspace, props: {"toolId":"ip-range-to-cidr","toolName":"IP Range to CIDR","toolDescription":"Turn a first and last IPv4 address into the shortest exact list of CIDR blocks for firewall rules.","category":"developer","bundle":"developer","engineSlug":"ip-range-to-cidr"} },
    "ipv6-calculator": { component: EngineWorkspace, props: {"toolId":"ipv6-calculator","toolName":"IPv6 Calculator","toolDescription":"Enter an IPv6 address and prefix to get the network, first and last address, count, kind and reverse DNS name.","category":"developer","bundle":"developer","engineSlug":"ipv6-calculator"} },
    "ip-converter": { component: EngineWorkspace, props: {"toolId":"ip-converter","toolName":"IP Address Converter","toolDescription":"Convert an IPv4 address to decimal, hex, binary and octal, or turn such a number back into an address.","category":"developer","bundle":"developer","engineSlug":"ip-converter"} },
    "chmod-calculator": { component: ChmodCalculatorTool, props: {} },
    "code-to-image": { component: EngineWorkspace, props: {"toolId":"code-to-image","toolName":"Code to Image","toolDescription":"Turn a code snippet into a sharp PNG with syntax colours, line numbers and a dark or light window.","category":"developer","bundle":"developer","engineSlug":"code-to-image"} },
    "camel-case": { component: NameCaseTool, props: { target: "camel" } },
    "snake-case": { component: EngineWorkspace, props: {"toolId":"snake-case","toolName":"Snake Case Converter","toolDescription":"Turn names and phrases into snake_case or CONSTANT_CASE, one per line. Splits camelCase and capitals like XML.","category":"text","bundle":"text","engineSlug":"snake-case"} },
    "kebab-case": { component: NameCaseTool, props: { target: "kebab" } },
    "whitespace-visualizer": { component: EngineWorkspace, props: {"toolId":"whitespace-visualizer","toolName":"Hidden Character Viewer","toolDescription":"Make spaces, tabs, line ends and invisible characters visible, with a count and the line number.","category":"text","bundle":"text","engineSlug":"whitespace-visualizer"} },
    "title-case": { component: EngineWorkspace, props: {"toolId":"title-case","toolName":"Title Case Converter","toolDescription":"Capitalise headings by AP, APA, Chicago or MLA rules. Several titles at once, one on each line.","category":"text","bundle":"text","engineSlug":"title-case"} },
    "sentence-case": { component: SentenceCaseTool, props: {} },
    "clamp-generator": { component: EngineWorkspace, props: {"toolId":"clamp-generator","toolName":"CSS clamp() Generator","toolDescription":"Fluid font sizes and spacing between two viewport widths","category":"design","bundle":"design","engineSlug":"clamp-generator"} },
    "hex-viewer": { component: HexViewer, props: {} },
    "px-to-rem": { component: PxToRemConverter, props: {} },
    "viewport-calculator": { component: EngineWorkspace, props: {"toolId":"viewport-calculator","toolName":"PX to VW Converter","toolDescription":"Convert pixels to vw, vh, vmin and vmax for any window size, or back to pixels.","category":"design","bundle":"design","engineSlug":"viewport-calculator"} },
    "grid-calculator": { component: EngineWorkspace, props: {"toolId":"grid-calculator","toolName":"8px Grid Calculator","toolDescription":"Round sizes to the nearest multiple of 8 or another grid step.","category":"design","bundle":"design","engineSlug":"grid-calculator"} },
    "golden-ratio": { component: EngineWorkspace, props: {"toolId":"golden-ratio","toolName":"Golden Ratio Calculator","toolDescription":"Split a size by φ and build a golden type scale","category":"design","bundle":"design","engineSlug":"golden-ratio"} },
    "number-base-converter": { component: JellyNumberBaseTool, props: {} },
    "random-string": { component: EngineWorkspace, props: {"toolId":"random-string","toolName":"Random String Generator","toolDescription":"Random strings from any character set","category":"security","bundle":"filesSecurity","engineSlug":"random-string"} },
    "secret-generator": { component: EngineWorkspace, props: {"toolId":"secret-generator","toolName":"Secret Key Generator","toolDescription":"256-bit keys as hex, Base64 or Base64URL","category":"security","bundle":"filesSecurity","engineSlug":"secret-generator"} },
    "file-hash": { component: EngineWorkspace, props: {"toolId":"file-hash","toolName":"File Hash / Checksum","toolDescription":"SHA-256, SHA-384, SHA-512 and SHA-1 of any file, verify downloads","category":"security","bundle":"filesSecurity","engineSlug":"file-hash"} },
    "totp-generator": { component: EngineWorkspace, props: {"toolId":"totp-generator","toolName":"2FA Code Generator (TOTP)","toolDescription":"Live authenticator codes from a secret or otpauth:// link, plus setup QR codes","category":"security","bundle":"filesSecurity","engineSlug":"totp-generator"} },
    "key-pair-generator": { component: EngineWorkspace, props: {"toolId":"key-pair-generator","toolName":"Key Pair Generator","toolDescription":"Ed25519, RSA and ECDSA keys as OpenSSH, PEM and JWK","category":"security","bundle":"filesSecurity","engineSlug":"key-pair-generator"} },
    "ssh-key-generator": { component: EngineWorkspace, props: {"toolId":"ssh-key-generator","toolName":"SSH Key Generator","toolDescription":"id_ed25519 / id_rsa key pairs ready for ~/.ssh and GitHub","category":"security","bundle":"filesSecurity","engineSlug":"ssh-key-generator"} },
    "rsa-key-generator": { component: EngineWorkspace, props: {"toolId":"rsa-key-generator","toolName":"RSA Key Generator","toolDescription":"2048–4096-bit RSA keys in PEM (SPKI / PKCS#8)","category":"security","bundle":"filesSecurity","engineSlug":"rsa-key-generator"} },
    "og-image-maker": { component: EngineWorkspace, props: {"toolId":"og-image-maker","toolName":"Open Graph Image (1200×630)","toolDescription":"Link-preview images for websites and blogs","category":"social","bundle":"visual","engineSlug":"og-image-maker"} },
    "cron-next-run-calculator": { component: EngineWorkspace, props: {"toolId":"cron-next-run-calculator","toolName":"Cron Next Run Calculator","toolDescription":"List the next 1 to 100 runs of a cron job in any time zone, with clock changes handled.","category":"developer","bundle":"developer","engineSlug":"cron-next-run-calculator"} },
    "toml-validator": { component: EngineWorkspace, props: {"toolId":"toml-validator","toolName":"TOML Validator","toolDescription":"Check pyproject.toml, Cargo.toml and other TOML files. The faulty line is shown with an arrow.","category":"developer","bundle":"developer","engineSlug":"toml-validator"} },
    "toml-formatter": { component: EngineWorkspace, props: {"toolId":"toml-formatter","toolName":"TOML Formatter","toolDescription":"Tidy the spacing of a TOML file. Comments, the order of keys and all values stay as they are.","category":"developer","bundle":"developer","engineSlug":"toml-formatter"} },
    "toml-to-json": { component: EngineWorkspace, props: {"toolId":"toml-to-json","toolName":"TOML to JSON","toolDescription":"Turn TOML into JSON. Tables become objects, dates become text and long numbers are not rounded.","category":"developer","bundle":"developer","engineSlug":"toml-to-json"} },
    "json-to-toml": { component: EngineWorkspace, props: {"toolId":"json-to-toml","toolName":"JSON to TOML","toolDescription":"Turn a JSON object into TOML with tables, ready for a config file. Explains null and dates.","category":"developer","bundle":"developer","engineSlug":"json-to-toml"} },
    "xpath-tester": { component: EngineWorkspace, props: {"toolId":"xpath-tester","toolName":"XPath Tester","toolDescription":"Run an XPath 1.0 expression on your XML and see the matches, with prefixes for namespaces.","category":"developer","bundle":"developer","engineSlug":"xpath-tester"} },
    "sitemap-generator": { component: EngineWorkspace, props: {"toolId":"sitemap-generator","toolName":"XML Sitemap Generator","toolDescription":"Create a sitemap from page URLs and optional metadata","category":"seo","bundle":"developer","engineSlug":"sitemap-generator"} },
    "xml-sitemap-validator": { component: EngineWorkspace, props: {"toolId":"xml-sitemap-validator","toolName":"XML Sitemap Validator","toolDescription":"Check sitemap structure, URL scope and size limits","category":"seo","bundle":"developer","engineSlug":"xml-sitemap-validator"} },
    "heading-hierarchy": { component: EngineWorkspace, props: {"toolId":"heading-hierarchy","toolName":"Heading Structure Checker","toolDescription":"Paste HTML to see the H1 to H6 outline with skipped levels and empty headings marked.","category":"seo","bundle":"developer","engineSlug":"heading-hierarchy"} },
    "social-meta-validator": { component: EngineWorkspace, props: {"toolId":"social-meta-validator","toolName":"Social Meta Tag Validator","toolDescription":"Paste HTML to see which Open Graph and Twitter card tags are missing or would break a share preview.","category":"seo","bundle":"developer","engineSlug":"social-meta-validator"} },
    "breadcrumb-schema-auditor": { component: EngineWorkspace, props: {"toolId":"breadcrumb-schema-auditor","toolName":"Breadcrumb Schema Validator","toolDescription":"Validate BreadcrumbList JSON-LD against Google's rules: positions, names, item URLs and at least two items.","category":"seo","bundle":"developer","engineSlug":"breadcrumb-schema-auditor"} },
    "resource-hints-generator": { component: EngineWorkspace, props: {"toolId":"resource-hints-generator","toolName":"Resource Hints Generator","toolDescription":"Generate preconnect, dns-prefetch, preload and prefetch tags with the right attributes, plus the HTTP Link header.","category":"seo","bundle":"developer","engineSlug":"resource-hints-generator"} },
    "llms-txt-generator": { component: EngineWorkspace, props: {"toolId":"llms-txt-generator","toolName":"llms.txt Generator","toolDescription":"Build a correctly formatted llms.txt from your site name, a summary and a list of pages. Google Search ignores the file.","category":"seo","bundle":"developer","engineSlug":"llms-txt-generator"} },
    "url-normalizer": { component: EngineWorkspace, props: {"toolId":"url-normalizer","toolName":"URL Normalizer","toolDescription":"Write web addresses in one standard form to find repeats. Domain, port, path and percent codes.","category":"developer","bundle":"developer","engineSlug":"url-normalizer"} },
    "ulid-generator": { component: EngineWorkspace, props: {"toolId":"ulid-generator","toolName":"ULID Generator","toolDescription":"Create sortable 26-character IDs that begin with the time. Up to 1,000 at once, in the right order.","category":"developer","bundle":"developer","engineSlug":"ulid-generator"} },
    "robots-txt-generator": { component: EngineWorkspace, props: {"toolId":"robots-txt-generator","toolName":"robots.txt Generator","toolDescription":"Build a robots.txt file with crawler rules and sitemap URLs","category":"seo","bundle":"developer","engineSlug":"robots-txt-generator"} },
    "robots-txt-tester": { component: EngineWorkspace, props: {"toolId":"robots-txt-tester","toolName":"robots.txt Tester","toolDescription":"Test a URL and crawler against pasted robots.txt rules","category":"seo","bundle":"developer","engineSlug":"robots-txt-tester"} },
    "json-ld-builder": { component: EngineWorkspace, props: {"toolId":"json-ld-builder","toolName":"JSON-LD Builder","toolDescription":"Build a Schema.org entity from JSON properties","category":"seo","bundle":"developer","engineSlug":"json-ld-builder"} },
    "json-ld-checker": { component: EngineWorkspace, props: {"toolId":"json-ld-checker","toolName":"JSON-LD Structure Checker","toolDescription":"Inspect JSON-LD entities and common Schema.org fields without fetching contexts","category":"seo","bundle":"developer","engineSlug":"json-ld-checker"} },
    "serp-snippet-preview": { component: SerpSnippetPreview, props: {} },
    "json-code-generator": { component: EngineWorkspace, props: {"toolId":"json-code-generator","toolName":"JSON to Code Generator","toolDescription":"Turn a JSON example into types for ten languages, among them Go, C#, Java, Python and Swift.","category":"developer","bundle":"developer","engineSlug":"json-code-generator"} },
    "phone-number-parser": { component: EngineWorkspace, props: {"toolId":"phone-number-parser","toolName":"Phone Number Parser","toolDescription":"Check phone numbers and get the E.164, international and national form with country and type.","category":"developer","bundle":"developer","engineSlug":"phone-number-parser"} },
    "iban-validator": { component: EngineWorkspace, props: {"toolId":"iban-validator","toolName":"IBAN Validator","toolDescription":"Check IBANs for typing mistakes. Says whether the length, the form or the check digits are wrong.","category":"developer","bundle":"developer","engineSlug":"iban-validator"} },
    "mac-address-parser": { component: EngineWorkspace, props: {"toolId":"mac-address-parser","toolName":"MAC Address Parser","toolDescription":"Read a MAC address in any notation and see whether it is random, local, multicast or from a maker.","category":"developer","bundle":"developer","engineSlug":"mac-address-parser"} },
    "online-markdown-editor": { component: EngineWorkspace, props: {"toolId":"online-markdown-editor","toolName":"Markdown Editor","toolDescription":"Write Markdown with a live preview. Export .md, HTML code or a complete web page. GitHub tables and task lists.","category":"text","bundle":"text","engineSlug":"online-markdown-editor"} },
    "text-cleaner": { component: EngineWorkspace, props: {"toolId":"text-cleaner","toolName":"Text Cleaner","toolDescription":"Remove extra spaces, empty lines, invisible characters and curly quotes from pasted text in one pass.","category":"text","bundle":"text","engineSlug":"text-cleaner"} },
    "text-analyzer": { component: EngineWorkspace, props: {"toolId":"text-analyzer","toolName":"Text Analyzer","toolDescription":"Count words, sentences and paragraphs, see reading time, the most used words and the longest sentence.","category":"text","bundle":"text","engineSlug":"text-analyzer"} },
    "character-counter": { component: CharacterCounter, props: {} },
    "reverse-lines": { component: EngineWorkspace, props: {"toolId":"reverse-lines","toolName":"Reverse Lines","toolDescription":"Reverse the order of lines, last one first. For logs, chat exports and lists.","category":"text","bundle":"text","engineSlug":"reverse-lines"} },
    "remove-empty-lines": { component: EngineWorkspace, props: {"toolId":"remove-empty-lines","toolName":"Remove Empty Lines","toolDescription":"Delete blank lines, including lines that hold only spaces or invisible characters.","category":"text","bundle":"text","engineSlug":"remove-empty-lines"} },
    "extract-hashtags": { component: EngineWorkspace, props: {"toolId":"extract-hashtags","toolName":"Extract Hashtags","toolDescription":"Collect every hashtag from captions or posts, merged and counted.","category":"text","bundle":"text","engineSlug":"extract-hashtags"} },
    "extract-mentions": { component: EngineWorkspace, props: {"toolId":"extract-mentions","toolName":"Extract Mentions","toolDescription":"Collect every @username from comments or captions; email addresses are left out.","category":"text","bundle":"text","engineSlug":"extract-mentions"} },
    "find-replace": { component: EngineWorkspace, props: {"toolId":"find-replace","toolName":"Find and Replace Text","toolDescription":"Replace every match of a word or phrase at once, with match case, whole words or regex.","category":"text","bundle":"text","engineSlug":"find-replace"} },
    "line-numbers": { component: EngineWorkspace, props: {"toolId":"line-numbers","toolName":"Line Numbers","toolDescription":"Number the lines of a text or code, or remove old numbers. Start value, separator and alignment can be set.","category":"text","bundle":"text","engineSlug":"line-numbers"} },
    "html-to-markdown": { component: EngineWorkspace, props: {"toolId":"html-to-markdown","toolName":"HTML to Markdown","toolDescription":"Paste HTML and get Markdown with headings, lists, tables, links and code blocks. Scripts are removed.","category":"text","bundle":"text","engineSlug":"html-to-markdown"} },
    "markdown-toc": { component: EngineWorkspace, props: {"toolId":"markdown-toc","toolName":"Markdown TOC Generator","toolDescription":"Create a linked table of contents with anchors that follow GitHub's rules.","category":"text","bundle":"text","engineSlug":"markdown-toc"} },
    "markdown-link-extractor": { component: EngineWorkspace, props: {"toolId":"markdown-link-extractor","toolName":"Markdown Link Extractor","toolDescription":"List every link and image in a Markdown file as text, URLs or CSV.","category":"text","bundle":"text","engineSlug":"markdown-link-extractor"} },
    "markdown-formatter": { component: EngineWorkspace, props: {"toolId":"markdown-formatter","toolName":"Markdown Formatter","toolDescription":"Give a Markdown file one style with aligned tables, even lists and clean spacing. Uses Prettier.","category":"text","bundle":"text","engineSlug":"markdown-formatter"} },
    "duplicate-word-finder": { component: EngineWorkspace, props: {"toolId":"duplicate-word-finder","toolName":"Duplicate Word Finder","toolDescription":"Find accidental doubles like \"the the\" with line numbers, and your most used words.","category":"text","bundle":"text","engineSlug":"duplicate-word-finder"} },
    "repeated-phrase-finder": { component: EngineWorkspace, props: {"toolId":"repeated-phrase-finder","toolName":"Repeated Phrase Finder","toolDescription":"See every phrase you used more than once, with a count for each.","category":"text","bundle":"text","engineSlug":"repeated-phrase-finder"} },
    "shuffle-lines": { component: EngineWorkspace, props: {"toolId":"shuffle-lines","toolName":"Shuffle Lines","toolDescription":"Put the lines of a list in random order, every arrangement equally likely.","category":"text","bundle":"text","engineSlug":"shuffle-lines"} },
    "remove-extra-spaces": { component: EngineWorkspace, props: {"toolId":"remove-extra-spaces","toolName":"Remove Extra Spaces","toolDescription":"Turn double spaces and tabs into single spaces and trim every line.","category":"text","bundle":"text","engineSlug":"remove-extra-spaces"} },
    "strip-html-tags": { component: EngineWorkspace, props: {"toolId":"strip-html-tags","toolName":"Strip HTML Tags","toolDescription":"Remove HTML tags and keep paragraphs, lists and entities as readable text. Scripts and styles are dropped.","category":"text","bundle":"text","engineSlug":"strip-html-tags"} },
    "smart-quotes": { component: EngineWorkspace, props: {"toolId":"smart-quotes","toolName":"Smart Quotes to Straight Quotes","toolDescription":"Replace curly quotes and apostrophes with straight ones for code, JSON and CSV. Dashes and spaces on request.","category":"text","bundle":"text","engineSlug":"smart-quotes"} },
    "extract-numbers": { component: EngineWorkspace, props: {"toolId":"extract-numbers","toolName":"Extract Numbers","toolDescription":"Pull every number out of a text, one per line, with count and sum. Skips dates and times.","category":"text","bundle":"text","engineSlug":"extract-numbers"} },
    "sentence-counter": { component: EngineWorkspace, props: {"toolId":"sentence-counter","toolName":"Sentence Counter","toolDescription":"Count sentences, see how many words each one has, and find the ones that are too long.","category":"text","bundle":"text","engineSlug":"sentence-counter"} },
    "line-counter": { component: EngineWorkspace, props: {"toolId":"line-counter","toolName":"Line Counter","toolDescription":"Count all lines, lines with text and different lines, and see the longest one and the line endings.","category":"text","bundle":"text","engineSlug":"line-counter"} },
    "markdown-diff": { component: EngineWorkspace, props: {"toolId":"markdown-diff","toolName":"Markdown Diff","toolDescription":"Compare two versions of a Markdown file and get a patch with the added and removed lines.","category":"text","bundle":"text","engineSlug":"markdown-diff"} },
    "bold-text-generator": { component: UnicodeStyleTool, props: { family: "bold" } },
    "italic-text-generator": { component: UnicodeStyleTool, props: { family: "italic" } },
    "cursive-text-generator": { component: UnicodeStyleTool, props: { family: "cursive" } },
    "strikethrough-text": { component: EngineWorkspace, props: {"toolId":"strikethrough-text","toolName":"Strikethrough Text","toolDescription":"Cross out, slash or underline text with Unicode characters, ready to paste into a bio or post.","category":"text","bundle":"text","engineSlug":"strikethrough-text"} },
    "upside-down-text": { component: EngineWorkspace, props: {"toolId":"upside-down-text","toolName":"Upside Down Text","toolDescription":"Turn letters, digits and punctuation upside down with Unicode signs you can copy and paste.","category":"text","bundle":"text","engineSlug":"upside-down-text"} },
    "small-caps-text": { component: UnicodeStyleTool, props: { family: "small-caps" } },
    "bubble-text": { component: UnicodeStyleTool, props: { family: "bubble" } },
    "fancy-to-plain-text": { component: FancyToPlainText, props: {} },
    "encrypt-text": { component: EngineWorkspace, props: {"toolId":"encrypt-text","toolName":"Encrypt Text","toolDescription":"Turn a message into password-protected Base64","category":"security","bundle":"filesSecurity","engineSlug":"encrypt-text"} },
    "decrypt-text": { component: EngineWorkspace, props: {"toolId":"decrypt-text","toolName":"Decrypt Text","toolDescription":"Read a message encrypted with Encrypt Text","category":"security","bundle":"filesSecurity","engineSlug":"decrypt-text"} },
    "subtitle-time-shifter": { component: EngineWorkspace, props: {"toolId":"subtitle-time-shifter","toolName":"Subtitle Time Shifter","toolDescription":"Move all subtitles of an SRT or VTT file by some seconds, so the text fits the voice again.","category":"text","bundle":"text","engineSlug":"subtitle-time-shifter"} },
    "subtitle-to-text": { component: EngineWorkspace, props: {"toolId":"subtitle-to-text","toolName":"Subtitles to Text","toolDescription":"Get the plain text out of SRT or VTT subtitles, without times, numbers and formatting.","category":"text","bundle":"text","engineSlug":"subtitle-to-text"} },
    "subtitle-fps-retime": { component: EngineWorkspace, props: {"toolId":"subtitle-fps-retime","toolName":"Subtitle Frame Rate Retime","toolDescription":"Fix subtitles that drift during the film by converting their times between two frame rates.","category":"text","bundle":"text","engineSlug":"subtitle-fps-retime"} },
    "readability-score": { component: ReadabilityChecker, props: {} },
    "svg-viewer": { component: EngineWorkspace, props: {"toolId":"svg-viewer","toolName":"SVG Viewer","toolDescription":"Preview and inspect SVG safely","category":"design","bundle":"visual","engineSlug":"svg-tools"} },
    "type-scale": { component: EngineWorkspace, props: {"toolId":"type-scale","toolName":"Type Scale Generator","toolDescription":"Build font sizes from a base and a ratio and copy them as CSS variables.","category":"design","bundle":"design","engineSlug":"type-scale"} },
    "font-pairing": { component: EngineWorkspace, props: {"toolId":"font-pairing","toolName":"Font Pairing","toolDescription":"Try heading and body font combinations","category":"design","bundle":"visual","engineSlug":"font-pairing"} },
    "font-inspector": { component: EngineWorkspace, props: {"toolId":"font-inspector","toolName":"Font Preview","toolDescription":"Preview local font files and type specimens","category":"design","bundle":"visual","engineSlug":"font-inspector"} },
    "svg-optimizer": { component: EngineWorkspace, props: {"toolId":"svg-optimizer","toolName":"SVG Optimizer","toolDescription":"Make SVG files smaller while the viewBox, ids in use and animations stay intact.","category":"design","bundle":"visual","engineSlug":"svg-optimizer"} },
    "svg-inspector": { component: EngineWorkspace, props: {"toolId":"svg-inspector","toolName":"SVG Inspector","toolDescription":"viewBox, dimensions, elements and safety report","category":"design","bundle":"visual","engineSlug":"svg-inspector"} },
    "spacing-calculator": { component: EngineWorkspace, props: {"toolId":"spacing-calculator","toolName":"Spacing Calculator","toolDescription":"px ⇄ rem and spacing scales as CSS tokens","category":"design","bundle":"design","engineSlug":"spacing-calculator"} },
    "text-shadow-generator": { component: EngineWorkspace, props: {"toolId":"text-shadow-generator","toolName":"Text Shadow Generator","toolDescription":"Layered, 3D and neo-brutal text shadows","category":"design","bundle":"design","engineSlug":"text-shadow-generator"} },
    "neumorphism-generator": { component: EngineWorkspace, props: {"toolId":"neumorphism-generator","toolName":"Neumorphism Generator","toolDescription":"Soft UI surfaces: flat, concave, convex, pressed","category":"design","bundle":"design","engineSlug":"neumorphism-generator"} },
    "neo-brutalism-generator": { component: EngineWorkspace, props: {"toolId":"neo-brutalism-generator","toolName":"Neo-Brutalism Generator","toolDescription":"Thick borders, hard shadows and tactile states","category":"design","bundle":"design","engineSlug":"neo-brutalism-generator"} },
    "css-button-generator": { component: EngineWorkspace, props: {"toolId":"css-button-generator","toolName":"CSS Button Generator","toolDescription":"Solid, outline, soft and neo-brutal buttons with hover states","category":"design","bundle":"design","engineSlug":"css-button-generator"} },
    "css-blob-generator": { component: EngineWorkspace, props: {"toolId":"css-blob-generator","toolName":"CSS Blob Generator","toolDescription":"Organic blob shapes with pure border-radius","category":"design","bundle":"design","engineSlug":"css-blob-generator"} },
    "css-noise-generator": { component: EngineWorkspace, props: {"toolId":"css-noise-generator","toolName":"CSS Noise Generator","toolDescription":"Grain texture as a tiny inline SVG","category":"design","bundle":"visual","engineSlug":"css-noise-generator"} },
    "responsive-font-calculator": { component: EngineWorkspace, props: {"toolId":"responsive-font-calculator","toolName":"Responsive Font Calculator","toolDescription":"Get a clamp() font size for phones to desktops, with a size table and a zoom check.","category":"design","bundle":"design","engineSlug":"responsive-font-calculator"} },
    "aspect-ratio": { component: AspectRatioCalculator, props: {} },
    "dpi-calculator": { component: PrintSizeCalculator, props: {} },
    "css-filter-generator": { component: EngineWorkspace, props: {"toolId":"css-filter-generator","toolName":"CSS Filter Generator","toolDescription":"Preview CSS color and blur filters and download the generated stylesheet","category":"design","bundle":"design","engineSlug":"css-filter-generator"} },
    "css-gradient-text-generator": { component: EngineWorkspace, props: {"toolId":"css-gradient-text-generator","toolName":"CSS Gradient Text Generator","toolDescription":"Preview gradient text and export CSS with a solid-color fallback","category":"design","bundle":"design","engineSlug":"css-gradient-text-generator"} },
    "3d-model-viewer": { component: ModelWorkspace, props: {} },
    "mermaid-diagram-editor": { component: EngineWorkspace, props: {"toolId":"mermaid-diagram-editor","toolName":"Mermaid Diagram Editor","toolDescription":"Render Mermaid flowcharts and other supported diagrams and export SVG or PNG","category":"design","bundle":"design","engineSlug":"mermaid-diagram-editor"} },
    "sequence-diagram-generator": { component: EngineWorkspace, props: {"toolId":"sequence-diagram-generator","toolName":"Sequence Diagram Maker","toolDescription":"Write messages in Mermaid syntax and download the sequence diagram as SVG or PNG.","category":"design","bundle":"design","engineSlug":"sequence-diagram-generator"} },
    "flexbox-generator": { component: EngineWorkspace, props: {"toolId":"flexbox-generator","toolName":"CSS Flexbox Generator","toolDescription":"Preview and generate CSS for a flex layout","category":"design","bundle":"design","engineSlug":"flexbox-generator"} },
    "css-grid-generator": { component: EngineWorkspace, props: {"toolId":"css-grid-generator","toolName":"CSS Grid Generator","toolDescription":"Preview and generate CSS for a grid layout","category":"design","bundle":"design","engineSlug":"css-grid-generator"} },
    "css-clip-path-generator": { component: CssClipPathTool, props: {}, shell: true },
    "file-inspector": { component: JellyFileInspectorTool, props: {} },
    "zip-studio": { component: JellyZipStudioTool, props: {} },
    "zip-create": { component: EngineWorkspace, props: {"toolId":"zip-create","toolName":"ZIP Creator","toolDescription":"Bundle files and folders into a ZIP","category":"files","bundle":"filesSecurity","engineSlug":"zip-create"} },
    "file-type-detector": { component: EngineWorkspace, props: {"toolId":"file-type-detector","toolName":"File Type Detector","toolDescription":"Identify a file by its contents, not its name","category":"files","bundle":"filesSecurity","engineSlug":"file-type-detector"} },
    "file-size-analyzer": { component: EngineWorkspace, props: {"toolId":"file-size-analyzer","toolName":"File Size Analyzer","toolDescription":"See what takes up space in a folder","category":"files","bundle":"filesSecurity","engineSlug":"file-size-analyzer"} },
    "batch-rename": { component: EngineWorkspace, props: {"toolId":"batch-rename","toolName":"Batch Rename","toolDescription":"Rename many files with patterns, then download as ZIP","category":"files","bundle":"filesSecurity","engineSlug":"batch-rename"} },
    "duplicate-files": { component: EngineWorkspace, props: {"toolId":"duplicate-files","toolName":"Duplicate File Finder","toolDescription":"Find identical files by content hash","category":"files","bundle":"filesSecurity","engineSlug":"duplicate-files"} },
    "file-compare": { component: EngineWorkspace, props: {"toolId":"file-compare","toolName":"File Compare","toolDescription":"Check whether two files are byte-for-byte identical","category":"files","bundle":"filesSecurity","engineSlug":"file-compare"} },
    "folder-inspector": { component: FolderOverview, props: {} },
    "encrypt-file": { component: EngineWorkspace, props: {"toolId":"encrypt-file","toolName":"Encrypt File","toolDescription":"Lock any file with a password (AES-256-GCM)","category":"security","bundle":"filesSecurity","engineSlug":"encrypt-file"} },
    "decrypt-file": { component: EngineWorkspace, props: {"toolId":"decrypt-file","toolName":"Decrypt File","toolDescription":"Open a .enc file encrypted with Encrypt File","category":"security","bundle":"filesSecurity","engineSlug":"decrypt-file"} },
    "unit-converter": { component: EngineWorkspace, props: {"toolId":"unit-converter","toolName":"Unit Converter","toolDescription":"Length, mass, temperature, data, speed and more","category":"utilities","bundle":"calculators","engineSlug":"unit-converter"} },
    "percentage-change": { component: EngineWorkspace, props: {"toolId":"percentage-change","toolName":"Percentage Change Calculator","toolDescription":"Find the percentage increase or decrease between two values, with the working.","category":"calculators","bundle":"calculators","engineSlug":"percentage-change"} },
    "ratio-calculator": { component: EngineWorkspace, props: {"toolId":"ratio-calculator","toolName":"Ratio Calculator","toolDescription":"Simplify ratios and solve a : b = c : x","category":"calculators","bundle":"calculators","engineSlug":"ratio-calculator"} },
    "time-calculator": { component: dynamic(() => import("@/components/tools/calculators/TimeCalculator"), { ssr: false }), props: {} },
    "resolution-calculator": { component: ResolutionCalculator, props: {} },
    "scientific-calculator": { component: ScientificCalculator, props: {} },
    "simple-interest": { component: SimpleInterestCalculator, props: {} },
    "rule-of-72": { component: RuleOf72Calculator, props: {} },
    "unit-price": { component: UnitPriceCalculator, props: {} },
    "vat-calculator": { component: VatCalculator, props: {} },
    "weighted-average": { component: EngineWorkspace, props: {"toolId":"weighted-average","toolName":"Weighted Average","toolDescription":"Average where each value has a weight","category":"calculators","bundle":"calculators","engineSlug":"weighted-average"} },
    "prime-checker": { component: EngineWorkspace, props: {"toolId":"prime-checker","toolName":"Prime Number Checker","toolDescription":"Check whether a number of up to 20 digits is prime and see its factors and divisors.","category":"calculators","bundle":"calculators","engineSlug":"prime-checker"} },
    "gcd-lcm": { component: EngineWorkspace, props: {"toolId":"gcd-lcm","toolName":"LCM and GCD Calculator","toolDescription":"Find the least common multiple and greatest common divisor of two or more whole numbers.","category":"calculators","bundle":"calculators","engineSlug":"gcd-lcm"} },
    "factorial-calculator": { component: EngineWorkspace, props: {"toolId":"factorial-calculator","toolName":"Factorial Calculator","toolDescription":"Get all digits of n! for n up to 10,000, with the digit count and the zeros at the end.","category":"calculators","bundle":"calculators","engineSlug":"factorial-calculator"} },
    "exponent-calculator": { component: EngineWorkspace, props: {"toolId":"exponent-calculator","toolName":"Exponent & Root Calculator","toolDescription":"Raise a number to any power or take its nth root, with exact digits and fraction exponents.","category":"calculators","bundle":"calculators","engineSlug":"exponent-calculator"} },
    "logarithm-calculator": { component: EngineWorkspace, props: {"toolId":"logarithm-calculator","toolName":"Logarithm Calculator","toolDescription":"Find a logarithm to any base, with ln, log base 10, log base 2 and the change of base step.","category":"calculators","bundle":"calculators","engineSlug":"logarithm-calculator"} },
    "modulo-calculator": { component: EngineWorkspace, props: {"toolId":"modulo-calculator","toolName":"Modulo Calculator","toolDescription":"Work out a mod b with the floored, truncated and Euclidean results and the languages that use them.","category":"calculators","bundle":"calculators","engineSlug":"modulo-calculator"} },
    "quadratic-solver": { component: EngineWorkspace, props: {"toolId":"quadratic-solver","toolName":"Quadratic Equation Solver","toolDescription":"Solve ax² + bx + c = 0 with exact roots, the discriminant, the vertex and the factored form.","category":"calculators","bundle":"calculators","engineSlug":"quadratic-solver"} },
    "fraction-calculator": { component: EngineWorkspace, props: {"toolId":"fraction-calculator","toolName":"Fraction Calculator","toolDescription":"Add, subtract, multiply and divide fractions, mixed numbers and decimals, with the working shown.","category":"calculators","bundle":"calculators","engineSlug":"fraction-calculator"} },
    "world-clock": { component: EngineWorkspace, props: {"toolId":"world-clock","toolName":"World Clock","toolDescription":"Current time across cities and time zones","category":"utilities","bundle":"calculators","engineSlug":"world-clock"} },
    "wifi-qr": { component: EngineWorkspace, props: {"toolId":"wifi-qr","toolName":"Wi-Fi QR Code","toolDescription":"Let guests join your Wi-Fi by scanning","category":"utilities","bundle":"calculators","engineSlug":"wifi-qr"} },
    "vcard-qr": { component: EngineWorkspace, props: {"toolId":"vcard-qr","toolName":"Contact QR Code (vCard)","toolDescription":"A scannable business card","category":"utilities","bundle":"calculators","engineSlug":"vcard-qr"} },
    "barcode-generator": { component: EngineWorkspace, props: {"toolId":"barcode-generator","toolName":"Barcode Generator","toolDescription":"Make EAN-13, EAN-8, UPC-A, Code 128 and Code 39 barcodes as SVG or PNG, with the check digit worked out or verified.","category":"utilities","bundle":"calculators","engineSlug":"barcode-generator"} },
    "upc-barcode": { component: EngineWorkspace, props: {"toolId":"upc-barcode","toolName":"UPC-A Barcode","toolDescription":"Create UPC-A US/Canada retail barcodes locally as crisp SVG or PNG files.","category":"utilities","bundle":"calculators","engineSlug":"upc-barcode"} },
    "week-number": { component: EngineWorkspace, props: {"toolId":"week-number","toolName":"Week Number","toolDescription":"ISO week number, day of year and week date ranges","category":"calculators","bundle":"calculators","engineSlug":"week-number"} },
    "iso-8601-formatter": { component: dynamic(() => import("@/components/tools/utilities/IsoDateFormatter"), { ssr: false }), props: {} },
    "relative-time": { component: dynamic(() => import("@/components/tools/utilities/RelativeTimeCalculator"), { ssr: false }), props: {} },
    "countdown-timer": { component: dynamic(() => import("@/components/tools/utilities/CountdownToDate"), { ssr: false }), props: {} },
    "duration-calculator": { component: dynamic(() => import("@/components/tools/calculators/DurationCalculator"), { ssr: false }), props: {} },
    "add-days": { component: dynamic(() => import("@/components/tools/calculators/AddDaysCalculator"), { ssr: false }), props: {} },
    "random-number": { component: dynamic(() => import("@/components/tools/generators/NumberGeneratorTool"), { ssr: false }), props: {} },
    "random-color": { component: dynamic(() => import("@/components/tools/generators/RandomColorTool"), { ssr: false }), props: {} },
    "random-picker": { component: EngineWorkspace, props: {"toolId":"random-picker","toolName":"Random Picker","toolDescription":"Pick winners or shuffle a list fairly","category":"utilities","bundle":"calculators","engineSlug":"random-picker"} },
    "dice-roller": { component: dynamic(() => import("@/components/tools/utilities/DiceRoller"), { ssr: false }), props: {} },
    "stopwatch": { component: EngineWorkspace, props: {"toolId":"stopwatch","toolName":"Stopwatch","toolDescription":"Precise stopwatch with lap times","category":"utilities","bundle":"calculators","engineSlug":"stopwatch"} },
    "timer": { component: EngineWorkspace, props: {"toolId":"timer","toolName":"Countdown Timer","toolDescription":"Minutes-and-seconds timer with an alarm","category":"utilities","bundle":"calculators","engineSlug":"timer"} },
    "electricity-cost-calculator": { component: EngineWorkspace, props: {"toolId":"electricity-cost-calculator","toolName":"Electricity Cost Calculator","toolDescription":"See what a device costs to run per day, month and year from its watts, hours and your price.","category":"calculators","bundle":"calculators","engineSlug":"electricity-cost-calculator"} },
    "pace-calculator": { component: EngineWorkspace, props: {"toolId":"pace-calculator","toolName":"Running Pace Calculator","toolDescription":"Find running pace, finish time or distance, in km and miles.","category":"calculators","bundle":"calculators","engineSlug":"pace-calculator"} },
    "tone-generator": { component: EngineWorkspace, props: {"toolId":"tone-generator","toolName":"Tone Generator","toolDescription":"Play a pure tone at any frequency, change it while it sounds, and save it as a WAV file.","category":"audio","bundle":"visual","engineSlug":"tone-generator"} },
    "noise-generator": { component: NoiseGeneratorTool, props: {} },
    "metronome": { component: MetronomeTool, props: {} },
    "time-unit-converter": { component: EngineWorkspace, props: {"toolId":"time-unit-converter","toolName":"Time Unit Converter","toolDescription":"Convert nanoseconds through centuries using Gregorian averages for calendar units","category":"utilities","bundle":"calculators","engineSlug":"time-unit-converter"} },
    "fuel-economy-converter": { component: EngineWorkspace, props: {"toolId":"fuel-economy-converter","toolName":"Fuel Economy Converter","toolDescription":"Convert US MPG, UK MPG, L/100 km and km per litre in one step, with all units shown together.","category":"utilities","bundle":"calculators","engineSlug":"fuel-economy-converter"} },
    "grade-calculator": { component: WeightedGradeCalculator, props: {} },
    "random-team-maker": { component: dynamic(() => import("@/components/tools/utilities/RandomTeamMaker"), { ssr: false }), props: {} },
    "receipt-generator": { component: BusinessDocumentTool, props: { kind: "receipt", toolId: "receipt-generator" } },
    "expense-report": { component: BusinessDocumentTool, props: { kind: "expense-report", toolId: "expense-report" } },
    "packing-slip": { component: BusinessDocumentTool, props: { kind: "packing-slip", toolId: "packing-slip" } },
    "markup-calculator": { component: MetricCalculator, props: { metric: "markup", toolId: "markup-calculator" } },
    "revenue-calculator": { component: MetricCalculator, props: { metric: "revenue", toolId: "revenue-calculator" } },
    "commission-calculator": { component: MetricCalculator, props: { metric: "commission", toolId: "commission-calculator" } },
    "roas-calculator": { component: MetricCalculator, props: { metric: "roas", toolId: "roas-calculator" } },
    "conversion-rate": { component: MetricCalculator, props: { metric: "conversion-rate", toolId: "conversion-rate" } },
    "ctr-calculator": { component: MetricCalculator, props: { metric: "ctr", toolId: "ctr-calculator" } },
    "cpc-calculator": { component: MetricCalculator, props: { metric: "cpc", toolId: "cpc-calculator" } },
    "invoice-hours": { component: BusinessDocumentTool, props: { kind: "invoice-hours", toolId: "invoice-hours" } },
    "purchase-order": { component: BusinessDocumentTool, props: { kind: "purchase-order", toolId: "purchase-order" } },
    "proforma-invoice": { component: BusinessDocumentTool, props: { kind: "proforma-invoice", toolId: "proforma-invoice" } },
    "credit-note": { component: BusinessDocumentTool, props: { kind: "credit-note", toolId: "credit-note" } },
    "meeting-cost-calculator": { component: EngineWorkspace, props: {"toolId":"meeting-cost-calculator","toolName":"Meeting Cost Calculator","toolDescription":"Work out what a meeting costs from people, minutes and an hourly rate, for one time and per year.","category":"business","bundle":"calculators","engineSlug":"meeting-cost-calculator"} },
    "social-image-maker": { component: EngineWorkspace, props: {"toolId":"social-image-maker","toolName":"Social Image Maker","toolDescription":"Post images for every platform, photo, background, headline","category":"social","bundle":"visual","engineSlug":"social-image-maker"} },
    "social-character-counter": { component: EngineWorkspace, props: {"toolId":"social-character-counter","toolName":"Social Character Counter","toolDescription":"Live limits for X, Instagram, LinkedIn, TikTok, YouTube, SEO and SMS","category":"social","bundle":"text","engineSlug":"social-character-counter"} },
    "caption-formatter": { component: EngineWorkspace, props: {"toolId":"caption-formatter","toolName":"Caption Formatter","toolDescription":"Instagram-safe line breaks and tidy hashtags","category":"social","bundle":"text","engineSlug":"caption-formatter"} },
    "social-image-resizer": { component: EngineWorkspace, props: {"toolId":"social-image-resizer","toolName":"Social Image Resizer","toolDescription":"Fit a photo to any platform size with safe areas","category":"social","bundle":"visual","engineSlug":"social-image-resizer"} },
    "instagram-post-image": { component: EngineWorkspace, props: {"toolId":"instagram-post-image","toolName":"Instagram Post (1080×1080)","toolDescription":"Square posts","category":"social","bundle":"visual","engineSlug":"instagram-post-image"} },
    "instagram-story-image": { component: EngineWorkspace, props: {"toolId":"instagram-story-image","toolName":"Instagram Story (1080×1920)","toolDescription":"Stories and Reels covers with safe areas","category":"social","bundle":"visual","engineSlug":"instagram-story-image"} },
    "x-post-image": { component: EngineWorkspace, props: {"toolId":"x-post-image","toolName":"X / Twitter Post Image (1600×900)","toolDescription":"In-feed images that don’t get cropped","category":"social","bundle":"visual","engineSlug":"x-post-image"} },
    "x-header-image": { component: EngineWorkspace, props: {"toolId":"x-header-image","toolName":"X / Twitter Header (1500×500)","toolDescription":"Profile header with avatar overlap guide","category":"social","bundle":"visual","engineSlug":"x-header-image"} },
    "linkedin-post-image": { component: EngineWorkspace, props: {"toolId":"linkedin-post-image","toolName":"LinkedIn Post (1200×627)","toolDescription":"Feed images and article covers","category":"social","bundle":"visual","engineSlug":"linkedin-post-image"} },
    "linkedin-banner-image": { component: EngineWorkspace, props: {"toolId":"linkedin-banner-image","toolName":"LinkedIn Banner (1584×396)","toolDescription":"Profile background banner","category":"social","bundle":"visual","engineSlug":"linkedin-banner-image"} },
    "youtube-thumbnail-image": { component: EngineWorkspace, props: {"toolId":"youtube-thumbnail-image","toolName":"YouTube Thumbnail (1280×720)","toolDescription":"Bold thumbnails with big readable text","category":"social","bundle":"visual","engineSlug":"youtube-thumbnail-image"} },
    "youtube-banner-image": { component: EngineWorkspace, props: {"toolId":"youtube-banner-image","toolName":"YouTube Banner (2560×1440)","toolDescription":"Channel art with the TV/desktop/mobile safe area","category":"social","bundle":"visual","engineSlug":"youtube-banner-image"} },
    "profile-picture-maker": { component: EngineWorkspace, props: {"toolId":"profile-picture-maker","toolName":"Profile Picture Maker","toolDescription":"Square or round avatars from any photo","category":"social","bundle":"visual","engineSlug":"profile-picture-maker"} },
    "line-break-formatter": { component: EngineWorkspace, props: {"toolId":"line-break-formatter","toolName":"Line Break Formatter","toolDescription":"Keep blank lines in Instagram and LinkedIn posts","category":"social","bundle":"text","engineSlug":"line-break-formatter"} },
    "hashtag-formatter": { component: EngineWorkspace, props: {"toolId":"hashtag-formatter","toolName":"Hashtag Formatter","toolDescription":"Turn words into clean, unique #CamelCase hashtags","category":"social","bundle":"text","engineSlug":"hashtag-formatter"} },
    "thread-splitter": { component: EngineWorkspace, props: {"toolId":"thread-splitter","toolName":"Thread Splitter","toolDescription":"Split long text into numbered posts for X, Threads, Bluesky or Mastodon","category":"social","bundle":"text","engineSlug":"thread-splitter"} },
    "passphrase-generator": { component: EngineWorkspace, props: {"toolId":"passphrase-generator","toolName":"Passphrase Generator","toolDescription":"Memorable multi-word passphrases","category":"security","bundle":"filesSecurity","engineSlug":"passphrase-generator"} },
    "random-hex": { component: EngineWorkspace, props: {"toolId":"random-hex","toolName":"Random Hex Generator","toolDescription":"Secure random hexadecimal strings","category":"security","bundle":"filesSecurity","engineSlug":"random-hex"} },
    "random-base64": { component: EngineWorkspace, props: {"toolId":"random-base64","toolName":"Random Base64 / Key Generator","toolDescription":"Secure random bytes as hex, Base64 and Base64URL","category":"security","bundle":"filesSecurity","engineSlug":"random-base64"} },
    "pin-generator": { component: EngineWorkspace, props: {"toolId":"pin-generator","toolName":"PIN Generator","toolDescription":"Random numeric PINs","category":"security","bundle":"filesSecurity","engineSlug":"pin-generator"} },
    "audio-inspector": { component: EngineWorkspace, props: {"toolId":"audio-inspector","toolName":"Audio Inspector","toolDescription":"Check the codec, sample rate, bit rate, channels, loudness and peak of an audio or video file.","category":"audio","bundle":"visual","engineSlug":"audio-inspector"} },
    "audio-trimmer": { component: EngineWorkspace, props: {"toolId":"audio-trimmer","toolName":"Audio Trimmer","toolDescription":"Drag two handles over the waveform to keep part of a sound or cut a piece out, then save MP3 or WAV.","category":"audio","bundle":"visual","engineSlug":"audio-trimmer"} },
    "video-frames": { component: EngineWorkspace, props: {"toolId":"video-frames","toolName":"Video Frame Extractor","toolDescription":"Save frames of a video in full resolution, at one moment or every few seconds.","category":"video","bundle":"visual","engineSlug":"video-frames"} },
    "video-trim": { component: EngineWorkspace, props: {"toolId":"video-trim","toolName":"Trim Video","toolDescription":"Cut one part out of a video by start and end time, exact to the frame.","category":"video","bundle":"visual","engineSlug":"video-trim"} },
    "audio-waveform": { component: EngineWorkspace, props: {"toolId":"audio-waveform","toolName":"Audio Waveform Viewer","toolDescription":"Draw the waveform of a song, recording or video in your colours and size, and save it as a PNG.","category":"audio","bundle":"visual","engineSlug":"audio-waveform"} },
    "video-inspector": { component: EngineWorkspace, props: {"toolId":"video-inspector","toolName":"Video Metadata","toolDescription":"See the codec, resolution, frame rate, bit rate, sound format and rotation of a video file.","category":"video","bundle":"visual","engineSlug":"video-inspector"} },
    "video-thumbnails": { component: EngineWorkspace, props: {"toolId":"video-thumbnails","toolName":"Video Thumbnails","toolDescription":"Make one PNG with small pictures from all over a video, each marked with its time.","category":"video","bundle":"visual","engineSlug":"video-thumbnails"} },
    "video-to-gif": { component: VideoToGifTool, props: {} },
    "audio-spectrogram": { component: EngineWorkspace, props: {"toolId":"audio-spectrogram","toolName":"Audio Spectrogram","toolDescription":"Draw a labelled spectrogram of a sound file and read its strongest frequency in hertz.","category":"audio","bundle":"visual","engineSlug":"audio-spectrogram"} },
    "extract-audio": { component: EngineWorkspace, props: {"toolId":"extract-audio","toolName":"Extract Audio from Video","toolDescription":"Save the sound of a video as WAV, or copy its AAC track without re-encoding. Cut out a part and add fades.","category":"audio","bundle":"visual","engineSlug":"extract-audio"} },
    "audio-volume": { component: EngineWorkspace, props: {"toolId":"audio-volume","toolName":"Change Audio Volume","toolDescription":"Make a sound file louder or quieter by an exact number of decibels, and see its peak before and after.","category":"audio","bundle":"visual","engineSlug":"audio-volume"} },
    "audio-fade": { component: EngineWorkspace, props: {"toolId":"audio-fade","toolName":"Audio Fade In and Fade Out","toolDescription":"Add a fade in and a fade out of any length to a song, voice recording or the sound of a video.","category":"audio","bundle":"visual","engineSlug":"audio-fade"} },
    "video-crop": { component: EngineWorkspace, props: {"toolId":"video-crop","toolName":"Crop Video","toolDescription":"Crop a video to 9:16, 1:1, 4:5, 16:9 and more, and choose which part of the picture stays.","category":"video","bundle":"visual","engineSlug":"video-crop"} },
    "video-compress": { component: EngineWorkspace, props: {"toolId":"video-compress","toolName":"Compress Video","toolDescription":"Make a video smaller by setting its picture size and bit rate. Runs at playing speed.","category":"video","bundle":"visual","engineSlug":"video-compress"} },
    "video-resize": { component: EngineWorkspace, props: {"toolId":"video-resize","toolName":"Resize Video","toolDescription":"Scale a video down to 1080p, 720p or your own limits without distorting it.","category":"video","bundle":"visual","engineSlug":"video-resize"} },
    "mute-video": { component: EngineWorkspace, props: {"toolId":"mute-video","toolName":"Remove Audio from Video","toolDescription":"Save a copy of a video that has no sound track at all.","category":"video","bundle":"visual","engineSlug":"mute-video"} },
    "screen-recorder": { component: EngineWorkspace, props: {"toolId":"screen-recorder","toolName":"Screen Recorder","toolDescription":"Record a tab, a window or the whole screen, with computer sound and your microphone.","category":"video","bundle":"visual","engineSlug":"screen-recorder"} },
    "webcam-recorder": { component: EngineWorkspace, props: {"toolId":"webcam-recorder","toolName":"Webcam Recorder","toolDescription":"Record yourself with a webcam or phone camera, with sound, pause and several takes.","category":"video","bundle":"visual","engineSlug":"webcam-recorder"} },
    "voice-recorder": { component: VoiceRecorderTool, props: {}, shell: true },
    "audio-speed": { component: EngineWorkspace, props: {"toolId":"audio-speed","toolName":"Change Audio Speed","toolDescription":"Speed up or slow down a sound like a tape, with the pitch following. Shows the shift in semitones.","category":"audio","bundle":"visual","engineSlug":"audio-speed"} },
    "audio-tempo": { component: EngineWorkspace, props: {"toolId":"audio-tempo","toolName":"Change Audio Speed Without Changing Pitch","toolDescription":"Play a lecture, song or voice note faster or slower while the pitch stays the same. Speeds from 0.25 to 4.","category":"audio","bundle":"visual","engineSlug":"audio-tempo"} },
    "audio-pitch": { component: EngineWorkspace, props: {"toolId":"audio-pitch","toolName":"Pitch Shifter","toolDescription":"Move a song or voice up or down by semitones, or by hundredths of one, without changing its length.","category":"audio","bundle":"visual","engineSlug":"audio-pitch"} },
    "reverse-audio": { component: EngineWorkspace, props: {"toolId":"reverse-audio","toolName":"Reverse Audio","toolDescription":"Turn a song, voice memo or sound effect around so that it plays from the end to the start.","category":"audio","bundle":"visual","engineSlug":"reverse-audio"} },
    "normalize-audio": { component: EngineWorkspace, props: {"toolId":"normalize-audio","toolName":"Normalize Audio","toolDescription":"Bring a podcast, song or voice file to a loudness such as −14 or −16 LUFS, or to a peak level.","category":"audio","bundle":"visual","engineSlug":"normalize-audio"} },
    "remove-silence": { component: EngineWorkspace, props: {"toolId":"remove-silence","toolName":"Remove Silence from Audio","toolDescription":"Shorten the pauses in a lecture, interview or voice note. Set what counts as silence and how much pause stays.","category":"audio","bundle":"visual","engineSlug":"remove-silence"} },
    "stereo-to-mono": { component: EngineWorkspace, props: {"toolId":"stereo-to-mono","toolName":"Stereo to Mono Converter","toolDescription":"Mix stereo to mono, keep the left or right side, swap sides, or copy mono to two channels.","category":"audio","bundle":"visual","engineSlug":"stereo-to-mono"} },
    "audio-converter": { component: EngineWorkspace, props: {"toolId":"audio-converter","toolName":"Audio to WAV Converter","toolDescription":"Convert MP3, M4A, OGG, Opus, FLAC or video sound to WAV with the sample rate, bit depth and channels you need.","category":"audio","bundle":"visual","engineSlug":"audio-converter"} },
    "frequency-sweep": { component: EngineWorkspace, props: {"toolId":"frequency-sweep","toolName":"Frequency Sweep Generator","toolDescription":"Make a tone that glides between two frequencies, with a table of the pitch at each moment.","category":"audio","bundle":"visual","engineSlug":"frequency-sweep"} },
    "binaural-beats": { component: BinauralBeatsTool, props: {} },
    "dtmf-generator": { component: EngineWorkspace, props: {"toolId":"dtmf-generator","toolName":"DTMF Tone Generator","toolDescription":"Turn a number into telephone keypad tones, with both frequencies of every key.","category":"audio","bundle":"visual","engineSlug":"dtmf-generator"} },
    "video-rotate": { component: EngineWorkspace, props: {"toolId":"video-rotate","toolName":"Rotate / Flip Video","toolDescription":"Turn a sideways or upside-down video, or mirror it, so that every player shows it upright.","category":"video","bundle":"visual","engineSlug":"video-rotate"} },
    "video-speed": { component: EngineWorkspace, props: {"toolId":"video-speed","toolName":"Change Video Speed","toolDescription":"Speed a video up or slow it down from 0.25x to 4x while voices keep their pitch.","category":"video","bundle":"visual","engineSlug":"video-speed"} },
    "audio-to-mp3": { component: AudioToMp3Tool, props: {}, shell: true },
    "audio-bpm-detector": { component: EngineWorkspace, props: {"toolId":"audio-bpm-detector","toolName":"Audio BPM Detector","toolDescription":"Find the BPM, the first beat and the beat length of a song from an audio file.","category":"audio","bundle":"visual","engineSlug":"audio-bpm-detector"} },
    "audio-noise-gate": { component: EngineWorkspace, props: {"toolId":"audio-noise-gate","toolName":"Audio Noise Gate","toolDescription":"Turn down hiss and room noise in the pauses of a recording, with threshold, reduction, attack and release.","category":"audio","bundle":"visual","engineSlug":"audio-noise-gate"} },
    "video-burn-subtitles": { component: EngineWorkspace, props: {"toolId":"video-burn-subtitles","toolName":"Burn Subtitles into Video","toolDescription":"Write SRT or VTT subtitles into the picture, so that they show in every player and app.","category":"video","bundle":"visual","engineSlug":"video-burn-subtitles"} },
    "video-replace-audio": { component: EngineWorkspace, props: {"toolId":"video-replace-audio","toolName":"Replace Video Audio","toolDescription":"Swap the sound of a video for music or a voice-over, and repeat short tracks to the end.","category":"video","bundle":"visual","engineSlug":"video-replace-audio"} },
    "video-joiner": { component: EngineWorkspace, props: {"toolId":"video-joiner","toolName":"Video Joiner","toolDescription":"Merge up to 20 clips of different sizes and formats into one video, in your order.","category":"video","bundle":"visual","engineSlug":"video-joiner"} },
    "aes-encrypt": { component: JellyAesEncryptTool, props: {} },
    "signature-generator": { component: SignatureGenerator, props: {} },
    "caesar-cipher": { component: CaesarCipher, props: {} },
    "nato-phonetic-alphabet": { component: NatoPhoneticAlphabet, props: {} },
    "heic-to-pdf": { component: HeicToPdf, props: {} },
    "epub-to-pdf": { component: EpubToPdf, props: {} },
    "terabox-downloader": { component: SimpleTeraboxPlayer, props: {} },
    "mic-test": { component: MicTest, props: {} },
    "speaker-test": { component: SpeakerTest, props: {} },
    "webcam-test": { component: WebcamTest, props: {} },
    "gamepad-tester": { component: GamepadTester, props: {} },
    "cps-test": { component: CpsTest, props: {} },
    "mouse-test": { component: MouseTest, props: {} },
    "reaction-time-test": { component: ReactionTimeTest, props: {} },
    "refresh-rate-test": { component: RefreshRateTest, props: {} },
    "dead-pixel-test": { component: DeadPixelTest, props: {} },
    "online-notepad": { component: OnlineNotepad, props: {} },
    "teleprompter": { component: Teleprompter, props: {} },
    "coin-flip": { component: CoinFlip, props: {} },
    "hindi-typing-test": { component: HindiTypingTest, props: {} },
    "meta-tag-checker": { component: MetaTagChecker, props: {} },
    "swp-calculator": { component: SwpCalculator, props: {} },
    "lumpsum-calculator": { component: LumpsumCalculator, props: {} },
    "final-grade-calculator": { component: FinalGradeCalculator, props: {} },
    "concrete-calculator": { component: ConcreteCalculator, props: {} },
};

interface IntentToolDispatcherProps {
    toolId: string;
}

export default function IntentToolDispatcher({ toolId }: IntentToolDispatcherProps) {
    const entry = INTENT_TOOL_REGISTRY[toolId];
    if (!entry) return <p className="p-4 text-center text-red-500">Tool component not found.</p>;

    const Component = entry.component;
    // All registry components use next/dynamic({ ssr: false }), which throws
    // BAILOUT_TO_CLIENT_SIDE_RENDERING while prerendering. A local Suspense
    // keeps that bailout contained here instead of emptying the whole page.
    return (
        <Suspense fallback={<div className="min-h-[400px] w-full animate-pulse rounded-2xl bg-muted/30" />}>
            {entry.shell ? (
                <ToolShell>
                    <Component {...entry.props} />
                </ToolShell>
            ) : (
                <Component {...entry.props} />
            )}
        </Suspense>
    );
}
