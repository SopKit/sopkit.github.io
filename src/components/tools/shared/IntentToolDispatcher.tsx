"use client";

import dynamic from "next/dynamic";
import React, { Suspense } from "react";

const AIImageGeneratorTool = dynamic(() => import("@/components/tools/generators/AIImageGeneratorTool"), { ssr: false });
const AIVoiceGeneratorTool = dynamic(() => import("@/components/tools/generators/AIVoiceGeneratorTool"), { ssr: false });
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
const ConstructionCalculator = dynamic(() => import("@/components/tools/calculators/ConstructionCalculator"), { ssr: false });
const CreditCardGeneratorTool = dynamic(() => import("@/components/tools/security/CreditCardGeneratorTool"), { ssr: false });
const CreditCardValidatorTool = dynamic(() => import("@/components/tools/security/CreditCardValidatorTool"), { ssr: false });
const DnsLookupTool = dynamic(() => import("@/components/tools/built-ins/DnsLookupTool"), { ssr: false });
const DomainToIPTool = dynamic(() => import("@/components/tools/built-ins/DomainToIPTool"), { ssr: false });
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
const InvoiceGenerator = dynamic(() => import("@/components/tools/generators/InvoiceGenerator"), { ssr: false });
const JSONFormatterTool = dynamic(() => import("@/components/tools/developer/JSONFormatterTool"), { ssr: false });
const JSONMinifierTool = dynamic(() => import("@/components/tools/developer/JSONMinifierTool"), { ssr: false });
const JSONToSchemaTool = dynamic(() => import("@/components/tools/developer/JSONToSchemaTool"), { ssr: false });
const JpgToPdfExam = dynamic(() => import("@/components/tools/exam/JpgToPdfExam"), { ssr: false });
const JavaScriptNotebookTool = dynamic(() => import("@/components/tools/developer/JavaScriptNotebookTool"), { ssr: false });
const SeoToolsSuite = dynamic(() => import("@/components/tools/implementations/SeoToolsSuite"), { ssr: false });
const KrutiDevConverter = dynamic(() => import("@/components/tools/text/KrutiDevConverter"), { ssr: false });
const LeaveLetterGenerator = dynamic(() => import("@/components/tools/generators/LeaveLetterGenerator"), { ssr: false });
const LegalTemplateGenerator = dynamic(() => import("@/components/tools/built-ins/LegalTemplateGenerator"), { ssr: false });
const LineSorterTool = dynamic(() => import("@/components/tools/text/LineSorterTool"), { ssr: false });
const LogoGeneratorTool = dynamic(() => import("@/components/tools/image/LogoGeneratorTool"), { ssr: false });
const GeminiWatermarkRemover = dynamic(() => import("@/components/tools/image/GeminiWatermarkRemover"), { ssr: false });
const LoremIpsumGeneratorTool = dynamic(() => import("@/components/tools/generators/LoremIpsumGeneratorTool"), { ssr: false });
const MarkdownToText = dynamic(() => import("@/components/tools/text/MarkdownToText"), { ssr: false });
const MetaTagGenerator = dynamic(() => import("@/components/tools/built-ins/MetaTagGenerator"), { ssr: false });
const NumberGeneratorTool = dynamic(() => import("@/components/tools/generators/NumberGeneratorTool"), { ssr: false });
const NumberToWordTool = dynamic(() => import("@/components/tools/text/NumberToWordTool"), { ssr: false });
const OpenGraphGenerator = dynamic(() => import("@/components/tools/built-ins/OpenGraphGenerator"), { ssr: false });
const PDFEditor = dynamic(() => import("@/components/tools/pdf/PDFEditor"), { ssr: false });
const PDFGrayscale = dynamic(() => import("@/components/tools/pdf/PDFGrayscale"), { ssr: false });
const PDFPillar = dynamic(() => import("@/components/pillars/PDFPillar"), { ssr: false });
const PDFProtect = dynamic(() => import("@/components/tools/pdf/PDFProtect"), { ssr: false });
const PDFRepair = dynamic(() => import("@/components/tools/pdf/PDFRepair"), { ssr: false });
const PDFToImage = dynamic(() => import("@/components/tools/pdf/PDFToImage"), { ssr: false });
const PDFToWord = dynamic(() => import("@/components/tools/pdf/PDFToWord"), { ssr: false });
const PDFUnlock = dynamic(() => import("@/components/tools/pdf/PDFUnlock"), { ssr: false });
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
const SeoToolkit = dynamic(() => import("@/components/tools/seo/SeoToolkit"), { ssr: false });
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
const WebsiteRankingCheckerTool = dynamic(() => import("@/components/tools/seo/WebsiteRankingCheckerTool"), { ssr: false });
const WordCounterTool = dynamic(() => import("@/components/tools/text/WordCounterTool"), { ssr: false });
const WordToNumberTool = dynamic(() => import("@/components/tools/text/WordToNumberTool"), { ssr: false });
const WordToPDF = dynamic(() => import("@/components/tools/pdf/WordToPDF"), { ssr: false });
const YoutubeThumbnailDownloader = dynamic(() => import("@/components/tools/youtube/YoutubeThumbnailDownloader"), { ssr: false });
const MidjourneyPromptBuilder = dynamic(() => import("@/components/tools/ai/MidjourneyPromptBuilder"), { ssr: false });
const AiPersonaPromptGenerator = dynamic(() => import("@/components/tools/ai/AiPersonaPromptGenerator"), { ssr: false });
const AiPromptImprover = dynamic(() => import("@/components/tools/ai/AiPromptImprover"), { ssr: false });
const AiTokenCounter = dynamic(() => import("@/components/tools/ai/AiTokenCounter"), { ssr: false });
const PromptTemplateGenerator = dynamic(() => import("@/components/tools/ai/PromptTemplateGenerator"), { ssr: false });
const NegativePromptGenerator = dynamic(() => import("@/components/tools/ai/NegativePromptGenerator"), { ssr: false });
const ImagePromptExtender = dynamic(() => import("@/components/tools/ai/ImagePromptExtender"), { ssr: false });
const LlmOutputCleaner = dynamic(() => import("@/components/tools/ai/LlmOutputCleaner"), { ssr: false });
const TextChunkSplitter = dynamic(() => import("@/components/tools/ai/TextChunkSplitter"), { ssr: false });
const FewShotFormatter = dynamic(() => import("@/components/tools/ai/FewShotFormatter"), { ssr: false });
const PromptAbComparator = dynamic(() => import("@/components/tools/ai/PromptAbComparator"), { ssr: false });
const XmlPromptFormatter = dynamic(() => import("@/components/tools/ai/XmlPromptFormatter"), { ssr: false });

// Registry of tool ID to dynamic component and preset props

const FoodCostCalculatorTool = dynamic(() => import("@/components/tools/calculators/FoodCostCalculatorTool"), { ssr: false });
const RentAffordabilityCalculatorTool = dynamic(() => import("@/components/tools/calculators/RentAffordabilityCalculatorTool"), { ssr: false });
const HomeLoanEligibilityCalculatorTool = dynamic(() => import("@/components/tools/calculators/HomeLoanEligibilityCalculatorTool"), { ssr: false });
const PropertyRoiCalculatorTool = dynamic(() => import("@/components/tools/calculators/PropertyRoiCalculatorTool"), { ssr: false });
const CalorieDeficitCalculatorTool = dynamic(() => import("@/components/tools/calculators/CalorieDeficitCalculatorTool"), { ssr: false });
const ProteinIntakeCalculatorTool = dynamic(() => import("@/components/tools/calculators/ProteinIntakeCalculatorTool"), { ssr: false });
const BmiIdealWeightCalculatorTool = dynamic(() => import("@/components/tools/calculators/BmiIdealWeightCalculatorTool"), { ssr: false });
const WaterIntakeCalculatorTool = dynamic(() => import("@/components/tools/calculators/WaterIntakeCalculatorTool"), { ssr: false });
const ProfitMarginCalculatorTool = dynamic(() => import("@/components/tools/calculators/ProfitMarginCalculatorTool"), { ssr: false });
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
const QrCodeGeneratorBusinessTool = dynamic(() => import("@/components/tools/generators/QrCodeGeneratorBusinessTool"), { ssr: false });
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

// New Premium Standalone Components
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
const HtmlEntityCodecTool = dynamic(() => import("@/components/tools/developer/HtmlEntityCodecTool"), { ssr: false });
const HtmlMinifierTool = dynamic(() => import("@/components/tools/developer/HtmlMinifierTool"), { ssr: false });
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
const TextToBinaryHexOctalTool = dynamic(() => import("@/components/tools/text/TextToBinaryHexOctalTool"), { ssr: false });
const SlugToTextTool = dynamic(() => import("@/components/tools/text/SlugToTextTool"), { ssr: false });
const WordFrequencyCounterTool = dynamic(() => import("@/components/tools/text/WordFrequencyCounterTool"), { ssr: false });
const JWTDecoderTool = dynamic(() => import("@/components/tools/developer/JWTDecoderTool"), { ssr: false });
const CaseConverter = dynamic(() => import("@/components/tools/text/CaseConverter"), { ssr: false });
const ApiKeyTester = dynamic(() => import("@/components/tools/developer/ApiKeyTester"), { ssr: false });

const URLExtractorTool = dynamic(() => import("@/components/tools/text/URLExtractorTool"), { ssr: false });
const EntityExtractorTool = dynamic(() => import("@/components/tools/text/EntityExtractorTool"), { ssr: false });
const HtmlExtractorTool = dynamic(() => import("@/components/tools/text/HtmlExtractorTool"), { ssr: false });
const JsonPathExtractorTool = dynamic(() => import("@/components/tools/developer/JsonPathExtractorTool"), { ssr: false });
const RegexExtractorTool = dynamic(() => import("@/components/tools/developer/RegexExtractorTool"), { ssr: false });
const CsvColumnExtractorTool = dynamic(() => import("@/components/tools/developer/CsvColumnExtractorTool"), { ssr: false });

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

export const INTENT_TOOL_REGISTRY: Record<string, { component: React.ComponentType<any>; props: any }> = {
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
    "seo-title-meta-description-generator": { component: WebTools, props: { defaultTab: "seo" } },
    // Health & Fitness
    "bmr-calculator": { component: BmrCalculatorTool, props: {} },
    "tdee-calculator": { component: TdeeCalculatorTool, props: {} },
    "macro-calculator": { component: MacroCalculatorTool, props: {} },
    "ideal-body-weight-calculator": { component: BmiIdealWeightCalculatorTool, props: {} },
    "body-fat-calculator": { component: BodyFatCalculatorTool, props: {} },
    // Developer & Data
    "uuid-generator": { component: UuidGeneratorTool, props: {} },
    "slug-generator": { component: SlugTool, props: {} },
    "html-entity-encoder": { component: HtmlEntityCodecTool, props: {} },
    "json-to-typescript": { component: JsonToTypeScriptTool, props: {} },
    "crontab-generator": { component: CrontabGeneratorTool, props: {} },
    "xml-formatter": { component: XmlFormatterTool, props: {} },
    "sql-formatter": { component: SQLFormatterTool, props: {} },
    "jwt-decoder": { component: EngineWorkspace, props: { toolId: "jwt-decoder", toolName: "JWT Decoder", bundle: "filesSecurity", engineSlug: "jwt-decoder" } },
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
    "text-to-binary-hex-octal": { component: TextToBinaryHexOctalTool, props: {} },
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
    "tip-calculator": { component: BuiltInCalculators, props: { kind: "tip-calculator" } },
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
    "ai-token-counter": { component: EngineWorkspace, props: { toolId: "ai-token-counter", toolName: "Token Counter", bundle: "developer", engineSlug: "token-counter" } },
    "ai-voice-generator": { component: AIVoiceGeneratorTool, props: {} },
    "angle-converter": { component: UniversalUnitConverter, props: {"preset": "angle"} },
    "apparent-power-converter": { component: UniversalUnitConverter, props: {"preset": "apparentPower"} },
    "area-converter": { component: UniversalUnitConverter, props: {"preset": "area"} },
    "ascii-art-generator": { component: AsciiArtGeneratorTool, props: {} },
    "ascii-to-binary-converter": { component: BaseConverter, props: {"converterKind": "ascii-to-binary"} },
    "ascii-to-text-converter": { component: BaseConverter, props: {"converterKind": "ascii-to-text"} },
    "average-calculator": { component: BuiltInCalculators, props: {"kind": "average-calculator"} },
    "background-remover": { component: EngineWorkspace, props: { toolId: "background-remover", toolName: "Background Remover", bundle: "visual", engineSlug: "person-background-remover" } },
    "base64-decode": { component: Base64Tool, props: {"initialMode": "decode"} },
    "base64-to-image-converter": { component: Base64ToImageTool, props: {} },
    "base64-tool": { component: Base64Tool, props: {} },
    "binary-to-ascii-converter": { component: BaseConverter, props: {"converterKind": "binary-to-ascii"} },
    "binary-to-decimal-converter": { component: BaseConverter, props: {"converterKind": "binary-to-decimal"} },
    "binary-to-hex-converter": { component: BaseConverter, props: {"converterKind": "binary-to-hex"} },
    "binary-to-octal-converter": { component: BaseConverter, props: {"converterKind": "binary-to-octal"} },
    "binary-to-text-converter": { component: BaseConverter, props: {"converterKind": "binary-to-text"} },
    "bio-data-maker": { component: BioDataMaker, props: {} },
    "bio-generator": { component: TextGeneratorTool, props: {} },
    "brick-calculator": { component: ConstructionCalculator, props: {"defaultTab": "brick"} },
    "business-name-generator": { component: TextGeneratorTool, props: { toolId: "business-name-generator" } },
    "cgpa-calculator": { component: AcademicGradesCalculator, props: {"defaultTab": "cgpa"} },
    "cgpa-to-percentage-calculator": { component: AcademicGradesCalculator, props: {"defaultTab": "cgpa-pct"} },
    "charge-converter": { component: UniversalUnitConverter, props: {"preset": "charge"} },
    "code-formatter": { component: CodeFormatterTool, props: {} },
    "comma-separator": { component: CommaSeparatorTool, props: {} },
    "compress-image-to-100kb": { component: ExamPhotoResizer, props: {"examName": "100KB Limit", "disclaimer": "Compress your images to exactly under 100KB for online form portals."} },
    "compress-image-to-10kb": { component: ExamPhotoResizer, props: {"examName": "10KB Limit", "disclaimer": "Compress your images to exactly under 10KB for online form portals."} },
    "compress-image-to-200kb": { component: ExamPhotoResizer, props: {"examName": "200KB Limit", "disclaimer": "Compress your images to exactly under 200KB for online form portals."} },
    "compress-image-to-20kb": { component: ExamPhotoResizer, props: {"examName": "20KB Limit", "disclaimer": "Compress your images to exactly under 20KB for online form portals."} },
    "compress-image-to-30kb": { component: ExamPhotoResizer, props: {"examName": "30KB Limit", "disclaimer": "Compress your images to exactly under 30KB for online form portals."} },
    "confidence-interval-calculator": { component: BuiltInCalculators, props: {"kind": "confidence-interval-calculator"} },
    "convert-srt-to-vtt": { component: SrtToVttTool, props: {} },
    "convert-vtt-to-srt": { component: VttToSrtTool, props: {} },
    "cpm-calculator": { component: BuiltInCalculators, props: {"kind": "cpm-calculator"} },
    "credit-card-generator": { component: CreditCardGeneratorTool, props: {} },
    "credit-card-validator": { component: CreditCardValidatorTool, props: {} },
    "css-beautifier": { component: EngineWorkspace, props: { toolId: "css-beautifier", toolName: "CSS Formatter", bundle: "developer", engineSlug: "css-formatter" } },
    "css-glassmorphism-generator": { component: CssGlassmorphismGenerator, props: {} },
    "css-gradient-generator": { component: CSSGradientTool, props: {} },
    "css-minifier": { component: EngineWorkspace, props: { toolId: "css-minifier", toolName: "CSS Minifier", bundle: "developer", engineSlug: "css-minifier" } },
    "css-shadow-generator": { component: CSSShadowTool, props: {} },
    "csv-to-json-converter": { component: BuiltInSerialization, props: {"toolId": "csv-to-json-converter"} },
    "cuet-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "CUET"} },
    "currency-converter": { component: BuiltInCalculators, props: {"kind": "currency-converter"} },
    "current-converter": { component: UniversalUnitConverter, props: {"preset": "current"} },
    "decimal-to-binary-converter": { component: BaseConverter, props: {"converterKind": "decimal-to-binary"} },
    "decimal-to-hex-converter": { component: BaseConverter, props: {"converterKind": "decimal-to-hex"} },
    "decimal-to-octal-converter": { component: BaseConverter, props: {"converterKind": "decimal-to-octal"} },
    "decimal-to-text-converter": { component: BaseConverter, props: {"converterKind": "decimal-to-text"} },
    "digital-converter": { component: UniversalUnitConverter, props: {"preset": "digital"} },
    "disclaimer-generator": { component: LegalTemplateGenerator, props: {"kind": "disclaimer"} },
    "discount-calculator": { component: BuiltInCalculators, props: {"kind": "discount-calculator"} },
    "dns-records-checker": { component: DnsLookupTool, props: {} },
    "domain-to-ip-converter": { component: DomainToIPTool, props: {} },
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
    "hex-to-octal-converter": { component: BaseConverter, props: {"converterKind": "hex-to-octal"} },
    "hex-to-rgb-converter": { component: RgbHexConverter, props: {"mode": "hex2rgb"} },
    "hex-to-text-converter": { component: BaseConverter, props: {"converterKind": "hex-to-text"} },
    "hindi-typing-tool": { component: HindiTypingTool, props: {} },
    "hinglish-to-hindi": { component: KrutiDevConverter, props: {"defaultMode": "hinglish-to-hindi"} },
    "htaccess-redirect-generator": { component: HtaccessGenerator, props: {} },
    "html-beautifier": { component: EngineWorkspace, props: { toolId: "html-beautifier", toolName: "HTML Formatter", bundle: "developer", engineSlug: "html-formatter" } },
    "html-decoder": { component: BuiltInMarkup, props: {"toolId": "html-decoder"} },
    "html-encoder": { component: BuiltInMarkup, props: {"toolId": "html-encoder"} },
    "ibps-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "IBPS"} },
    "ico-to-png-converter": { component: ImageConverterTool, props: { defaultOutputFormat: "png" } },
    "illuminance-converter": { component: UniversalUnitConverter, props: {"preset": "illuminance"} },
    "image-compressor": { component: EngineWorkspace, props: { toolId: "image-compressor", toolName: "Image Compressor", bundle: "visual", engineSlug: "image-compress" } },
    "image-converter": { component: EngineWorkspace, props: { toolId: "image-converter", toolName: "Image Converter", bundle: "visual", engineSlug: "image-convert" } },
    "image-dpi-converter": { component: ResizeImageCm, props: {"defaultUnit": "inch", "defaultDpi": "300"} },
    "image-prompt-extender": { component: ImagePromptExtender, props: {} },
    "image-resizer": { component: ImageResizerTool, props: {} },
    "image-to-pdf": { component: ImageToPDFTool, props: {} },
    "image-tools": { component: ImagePillar, props: {} },
    "income-tax-calculator": { component: TaxCalculator, props: {} },
    "internet-speed-test": { component: InternetSpeedTestTool, props: {} },
    "ip-address-lookup": { component: IPLocationFinderTool, props: {} },
    "ip-subnet-calculator": { component: IpSubnetCalculator, props: {} },
    "javascript-beautifier": { component: EngineWorkspace, props: { toolId: "javascript-beautifier", toolName: "JavaScript Formatter", bundle: "developer", engineSlug: "javascript-formatter" } },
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
    "keyword-density-checker": { component: SeoToolsSuite, props: { toolId: "keyword-density-checker" } },
    "kruti-dev-to-unicode": { component: KrutiDevConverter, props: {} },
    "leave-application-generator": { component: LeaveLetterGenerator, props: {} },
    "length-converter": { component: UniversalUnitConverter, props: {"preset": "length"} },
    "line-sorter": { component: LineSorterTool, props: {} },
    "llm-output-cleaner": { component: LlmOutputCleaner, props: {} },
    "loan-calculator": { component: BuiltInCalculators, props: {"kind": "loan-calculator"} },
    "logo-generator": { component: LogoGeneratorTool, props: {} },
    "lorem-ipsum": { component: LoremIpsumGeneratorTool, props: {} },
    "lorem-ipsum-generator": { component: LoremIpsumGeneratorTool, props: {} },
    "love-calculator": { component: LoveCalculator, props: {} },
    "color-palette-generator": { component: ColorPaletteGenerator, props: {} },
    "meme-generator": { component: MemeGenerator, props: {} },
    "story-idea-generator": { component: StoryIdeaGenerator, props: {} },
    "pixel-art-maker": { component: PixelArtMaker, props: {} },
    "avatar-generator": { component: AvatarGenerator, props: {} },
    "margin-calculator": { component: BuiltInCalculators, props: {"kind": "margin-calculator"} },
    "markdown-table-generator": { component: MarkdownTableGenerator, props: {} },
    "markdown-to-text": { component: MarkdownToText, props: {} },
    "md5-generator": { component: HashGeneratorTool, props: {} },
    "sha256-hash-generator": { component: EngineWorkspace, props: { toolId: "sha256-hash-generator", toolName: "SHA-256 & Hash Generator", bundle: "filesSecurity", engineSlug: "hash-generator" } },
    "midjourney-prompt-builder": { component: MidjourneyPromptBuilder, props: {} },
    "meta-tag-generator": { component: MetaTagGenerator, props: {} },
    "neet-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "NEET"} },
    "negative-prompt-generator": { component: NegativePromptGenerator, props: {} },
    "number-generator": { component: NumberGeneratorTool, props: {} },
    "number-to-roman-numerals": { component: RomanNumeralTool, props: {} },
    "octal-to-binary-converter": { component: BaseConverter, props: {"converterKind": "octal-to-binary"} },
    "octal-to-decimal-converter": { component: BaseConverter, props: {"converterKind": "octal-to-decimal"} },
    "octal-to-hex-converter": { component: BaseConverter, props: {"converterKind": "octal-to-hex"} },
    "octal-to-text-converter": { component: BaseConverter, props: {"converterKind": "octal-to-text"} },
    "open-graph-generator": { component: OpenGraphGenerator, props: {} },
    "pace-converter": { component: UniversalUnitConverter, props: {"preset": "pace"} },
    "paint-calculator": { component: ConstructionCalculator, props: {"defaultTab": "paint"} },
    "pan-card-photo-resizer": { component: PanCardResizer, props: {} },
    "parts-per-converter": { component: UniversalUnitConverter, props: {"preset": "dimensionless"} },
    "passport-photo-maker": { component: PassportPhotoMaker, props: {} },
    "password-generator": { component: PasswordGeneratorTool, props: {} },
    "paypal-fee-calculator": { component: BuiltInCalculators, props: {"kind": "paypal-fee-calculator"} },
    "pdf-compressor-under-200kb": { component: PdfCompressor200kb, props: {} },
    "pdf-editor": { component: PDFEditor, props: {} },
    "pdf-grayscale": { component: PDFGrayscale, props: {} },
    "pdf-protect": { component: EngineWorkspace, props: { toolId: "pdf-protect", toolName: "Protect PDF", bundle: "pdf", engineSlug: "pdf-protect" } },
    "pdf-repair": { component: EngineWorkspace, props: { toolId: "pdf-repair", toolName: "Repair PDF", bundle: "pdf", engineSlug: "pdf-repair" } },
    "pdf-to-word": { component: PDFToWord, props: {} },
    "pdf-tools": { component: PDFPillar, props: {} },
    "pdf-unlocker": { component: EngineWorkspace, props: { toolId: "pdf-unlocker", toolName: "Unlock PDF", bundle: "pdf", engineSlug: "pdf-unlock" } },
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
    "probability-calculator": { component: BuiltInCalculators, props: {"kind": "probability-calculator"} },
    "prompt-a-b-comparator": { component: PromptAbComparator, props: {} },
    "prompt-template-generator": { component: PromptTemplateGenerator, props: {} },
    "qr-code-generator": { component: QrGeneratorPremium, props: {} },
    "qr-code-reader": { component: QrReaderPremium, props: {} },
    "railway-exam-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "Railway"} },
    "rrb-group-d-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "Railway"} },
    "reactive-power-converter": { component: UniversalUnitConverter, props: {"preset": "reactivePower"} },
    "remove-line-breaks": { component: RemoveLineBreaksTool, props: {} },
    "rent-receipt-generator": { component: RentReceiptGenerator, props: {} },
    "required-marks-calculator": { component: AcademicGradesCalculator, props: {"defaultTab": "req-marks"} },
    "resignation-letter-generator": { component: ResignationLetterGenerator, props: {} },
    "resize-image-in-cm": { component: ResizeImageCm, props: {} },
    "resize-image-in-mm": { component: ResizeImageCm, props: {"defaultUnit": "mm"} },
    "resize-image-in-pixels": { component: ResizeImageCm, props: {"defaultUnit": "px"} },
    "rgb-to-hex-converter": { component: RgbHexConverter, props: {"mode": "rgb2hex"} },
    "sales-tax-calculator": { component: BuiltInCalculators, props: {"kind": "sales-tax-calculator"} },
    "seotoolkit": { component: SeoToolkit, props: {} },
    "sgpa-calculator": { component: AcademicGradesCalculator, props: {"defaultTab": "sgpa"} },
    "signature-resizer-under-20kb": { component: SignatureResizer, props: {} },
    "speed-converter": { component: UniversalUnitConverter, props: {"preset": "speed"} },
    "ssc-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "SSC"} },
    "ssc-mts-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "SSC"} },
    "temperature-converter": { component: UniversalUnitConverter, props: {"preset": "temperature"} },
    "text-chunk-splitter": { component: TextChunkSplitter, props: {} },
    "text-compare": { component: TextCompareTool, props: {} },
    "text-repeater": { component: TextRepeaterTool, props: {} },
    "text-to-ascii-converter": { component: BaseConverter, props: {"converterKind": "text-to-ascii"} },
    "text-to-binary-converter": { component: BaseConverter, props: {"converterKind": "text-to-binary"} },
    "text-to-decimal-converter": { component: BaseConverter, props: {"converterKind": "text-to-decimal"} },
    "text-to-hashtags-converter": { component: TagsFromTextTool, props: {} },
    "text-to-hex-converter": { component: BaseConverter, props: {"converterKind": "text-to-hex"} },
    "text-to-octal-converter": { component: BaseConverter, props: {"converterKind": "text-to-octal"} },
    "text-to-handwriting": { component: TextToHandwriting, props: {} },
    "text-to-speech": { component: TextToSpeechTool, props: {} },
    "speech-to-text": { component: SpeechToTextTool, props: {} },
    "text-to-tags-converter": { component: TagsFromTextTool, props: { prefix: "" } },
    "tile-calculator": { component: ConstructionCalculator, props: {"defaultTab": "tile"} },
    "time-converter": { component: UniversalUnitConverter, props: {"preset": "time"} },
    "torque-converter": { component: UniversalUnitConverter, props: {"preset": "torque"} },
    "tsv-to-json-converter": { component: BuiltInSerialization, props: {"toolId": "tsv-to-json-converter"} },
    "twitter-card-generator": { component: TwitterCardGenerator, props: {} },
    "unicode-to-kruti-dev": { component: KrutiDevConverter, props: {"defaultMode": "uni-to-kruti"} },
    "upsc-photo-resizer": { component: ExamPhotoResizer, props: {"examName": "UPSC"} },
    "url-decode": { component: UrlCodecTool, props: {"mode": "dec"} },
    "url-encode": { component: UrlCodecTool, props: {"mode": "enc"} },
    "url-opener": { component: UrlParserTool, props: {} },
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
    "svg-to-jpg-converter": { component: ImageConverterTool, props: { defaultOutputFormat: "jpeg" } },
    "svg-to-png-converter": { component: ImageConverterTool, props: { defaultOutputFormat: "png" } },
    "website-ranking-checker": { component: WebsiteRankingCheckerTool, props: {} },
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
    "sgpa-to-cgpa-calculator": { component: AcademicGradesCalculator, props: { defaultTab: "cgpa" } },
    "ssc-photo-signature-resizer": { component: ExamPhotoResizer, props: { examName: "SSC" } },
    "upsc-photo-resizer-350x350": { component: ExamPhotoResizer, props: { examName: "UPSC" } },
    "neet-photo-signature-resizer": { component: ExamPhotoResizer, props: { examName: "NEET" } },
    "qr-code-generator-business": { component: QrCodeGeneratorBusinessTool, props: {} },
    "resume-ats-score-checker": { component: ResumeATSChecker, props: {} },
    "resume-keyword-matcher": { component: ResumeATSChecker, props: {} },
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
    "contact-sheet": { component: EngineWorkspace, props: {"toolId":"contact-sheet","toolName":"Contact Sheet","toolDescription":"Lay out many images in a captioned grid","category":"image","bundle":"visual","engineSlug":"contact-sheet"} },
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
    "edge-detection": { component: EngineWorkspace, props: {"toolId":"edge-detection","toolName":"Edge Detection","toolDescription":"Sobel edges: outlines of an image","category":"image","bundle":"visual","engineSlug":"edge-detection"} },
    "photo-to-sketch": { component: EngineWorkspace, props: {"toolId":"photo-to-sketch","toolName":"Photo to Pencil Sketch","toolDescription":"Turn a photo into a pencil drawing","category":"image","bundle":"visual","engineSlug":"photo-to-sketch"} },
    "halftone-generator": { component: EngineWorkspace, props: {"toolId":"halftone-generator","toolName":"Halftone Generator","toolDescription":"Comic-style dot screens","category":"image","bundle":"visual","engineSlug":"halftone-generator"} },
    "colorize-image": { component: EngineWorkspace, props: {"toolId":"colorize-image","toolName":"Colorize Image","toolDescription":"Tint a whole image with one color","category":"image","bundle":"visual","engineSlug":"colorize-image"} },
    "vignette-effect": { component: EngineWorkspace, props: {"toolId":"vignette-effect","toolName":"Vignette","toolDescription":"Darken the edges to focus attention","category":"image","bundle":"visual","engineSlug":"vignette-effect"} },
    "film-grain": { component: EngineWorkspace, props: {"toolId":"film-grain","toolName":"Film Grain","toolDescription":"Add analog grain and noise","category":"image","bundle":"visual","engineSlug":"film-grain"} },
    "blur-image": { component: EngineWorkspace, props: {"toolId":"blur-image","toolName":"Blur Image","toolDescription":"Blur a whole image (for backgrounds)","category":"image","bundle":"visual","engineSlug":"blur-image"} },
    "sharpen-image": { component: EngineWorkspace, props: {"toolId":"sharpen-image","toolName":"Sharpen Image","toolDescription":"Crisper detail","category":"image","bundle":"visual","engineSlug":"sharpen-image"} },
    "gamma-correction": { component: EngineWorkspace, props: {"toolId":"gamma-correction","toolName":"Gamma Correction","toolDescription":"Brighten or darken midtones","category":"image","bundle":"visual","engineSlug":"gamma-correction"} },
    "hue-shift": { component: EngineWorkspace, props: {"toolId":"hue-shift","toolName":"Hue Shift","toolDescription":"Rotate every color around the color wheel","category":"image","bundle":"visual","engineSlug":"hue-shift"} },
    "solarize-image": { component: EngineWorkspace, props: {"toolId":"solarize-image","toolName":"Solarize","toolDescription":"Partially inverted, surreal tones","category":"image","bundle":"visual","engineSlug":"solarize-image"} },
    "image-color-blindness": { component: EngineWorkspace, props: {"toolId":"image-color-blindness","toolName":"Color Blindness Check (Image)","toolDescription":"Preview a screenshot or chart under four types of color blindness","category":"image","bundle":"visual","engineSlug":"image-color-blindness"} },
    "image-viewer": { component: EngineWorkspace, props: {"toolId":"image-viewer","toolName":"Image Viewer","toolDescription":"Zoom, pan and flip through images with the keyboard","category":"image","bundle":"visual","engineSlug":"image-viewer"} },
    "image-transform": { component: EngineWorkspace, props: {"toolId":"image-transform","toolName":"Rotate, Flip & Crop (Batch)","toolDescription":"Rotate, flip, crop to a ratio and frame, one image or hundreds","category":"image","bundle":"visual","engineSlug":"image-transform"} },
    "image-flip": { component: EngineWorkspace, props: {"toolId":"image-flip","toolName":"Image Flipper","toolDescription":"Mirror an image horizontally or vertically","category":"image","bundle":"visual","engineSlug":"image-flip"} },
    "batch-rotate": { component: EngineWorkspace, props: {"toolId":"batch-rotate","toolName":"Batch Rotate","toolDescription":"Rotate or flip many images at once","category":"image","bundle":"visual","engineSlug":"batch-rotate"} },
    "batch-crop": { component: EngineWorkspace, props: {"toolId":"batch-crop","toolName":"Batch Crop to Ratio","toolDescription":"Crop many images to 1:1, 4:5, 16:9 and more","category":"image","bundle":"visual","engineSlug":"batch-crop"} },
    "image-border": { component: EngineWorkspace, props: {"toolId":"image-border","toolName":"Add Border & Frame","toolDescription":"Borders, padding, shadows and a background around photos","category":"image","bundle":"visual","engineSlug":"image-border"} },
    "rounded-corners": { component: EngineWorkspace, props: {"toolId":"rounded-corners","toolName":"Rounded Corners","toolDescription":"Round the corners of any image (transparent PNG)","category":"image","bundle":"visual","engineSlug":"rounded-corners"} },
    "screenshot-stitch-vertical": { component: EngineWorkspace, props: {"toolId":"screenshot-stitch-vertical","toolName":"Stitch Screenshots (Vertical)","toolDescription":"Combine screenshots into one long image","category":"image","bundle":"visual","engineSlug":"screenshot-stitch-vertical"} },
    "screenshot-stitch-horizontal": { component: EngineWorkspace, props: {"toolId":"screenshot-stitch-horizontal","toolName":"Stitch Images (Side by Side)","toolDescription":"Join images left to right","category":"image","bundle":"visual","engineSlug":"screenshot-stitch-horizontal"} },
    "browser-mockup": { component: EngineWorkspace, props: {"toolId":"browser-mockup","toolName":"Browser Mockup","toolDescription":"Put a screenshot in a browser window","category":"image","bundle":"visual","engineSlug":"browser-mockup"} },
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
    "green-screen-remover": { component: EngineWorkspace, props: {"toolId":"green-screen-remover","toolName":"Green Screen Remover","toolDescription":"Chroma-key green or blue backgrounds with spill suppression","category":"image","bundle":"visual","engineSlug":"green-screen-remover"} },
    "add-caption": { component: EngineWorkspace, props: {"toolId":"add-caption","toolName":"Add Caption to Image","toolDescription":"A clean caption bar above or below an image","category":"image","bundle":"visual","engineSlug":"add-caption"} },
    "add-text-to-image": { component: EngineWorkspace, props: {"toolId":"add-text-to-image","toolName":"Add Text to Image","toolDescription":"Place text with outline, font and position on a photo","category":"image","bundle":"visual","engineSlug":"add-text-to-image"} },
    "sprite-sheet-generator": { component: EngineWorkspace, props: {"toolId":"sprite-sheet-generator","toolName":"Sprite Sheet Generator","toolDescription":"Pack icons or frames into one PNG with CSS and JSON","category":"image","bundle":"visual","engineSlug":"sprite-sheet-generator"} },
    "placeholder-image": { component: EngineWorkspace, props: {"toolId":"placeholder-image","toolName":"Placeholder Image Generator","toolDescription":"Dummy images of any size as PNG, JPG, WebP or SVG","category":"image","bundle":"visual","engineSlug":"placeholder-image"} },
    "batch-images": { component: EngineWorkspace, props: {"toolId":"batch-images","toolName":"Batch Image Processor","toolDescription":"Resize, convert and compress many images to a ZIP","category":"files","bundle":"visual","engineSlug":"batch-images"} },
    "pdf-images": { component: EngineWorkspace, props: {"toolId":"pdf-images","toolName":"Extract PDF Images","toolDescription":"Save the images embedded inside a PDF","category":"pdf","bundle":"pdf","engineSlug":"pdf-images"} },
    "color-blindness-simulator": { component: EngineWorkspace, props: {"toolId":"color-blindness-simulator","toolName":"Color Blindness Simulator","toolDescription":"See images and palettes as people with color vision deficiencies do","category":"design","bundle":"visual","engineSlug":"color-blindness-simulator"} },
    "background-generator": { component: EngineWorkspace, props: {"toolId":"background-generator","toolName":"Background Generator","toolDescription":"Wallpapers: mesh, gradients, noise and patterns at any size","category":"design","bundle":"visual","engineSlug":"background-generator"} },
    "mesh-gradient-generator": { component: EngineWorkspace, props: {"toolId":"mesh-gradient-generator","toolName":"Mesh Gradient Generator","toolDescription":"Soft, blended multi-color gradients","category":"design","bundle":"visual","engineSlug":"mesh-gradient-generator"} },
    "pattern-generator": { component: EngineWorkspace, props: {"toolId":"pattern-generator","toolName":"Pattern Generator","toolDescription":"Dots, grids, stripes, waves, checks and geometric patterns","category":"design","bundle":"visual","engineSlug":"pattern-generator"} },
    "noise-texture-generator": { component: EngineWorkspace, props: {"toolId":"noise-texture-generator","toolName":"Noise Texture Generator","toolDescription":"Grainy textures as PNG","category":"design","bundle":"visual","engineSlug":"noise-texture-generator"} },
    "css-pattern-generator": { component: EngineWorkspace, props: {"toolId":"css-pattern-generator","toolName":"CSS Pattern Generator","toolDescription":"Patterns you can copy as pure CSS backgrounds","category":"design","bundle":"visual","engineSlug":"css-pattern-generator"} },
    "gif-frames": { component: EngineWorkspace, props: {"toolId":"gif-frames","toolName":"GIF Frame Extractor","toolDescription":"Split an animated GIF into individual frames","category":"image","bundle":"visual","engineSlug":"gif-frames"} },
    "webcam-photo": { component: EngineWorkspace, props: {"toolId":"webcam-photo","toolName":"Webcam Photo","toolDescription":"Take photos with your camera, with a countdown","category":"image","bundle":"visual","engineSlug":"webcam-photo"} },
    "image-auto-trim": { component: EngineWorkspace, props: {"toolId":"image-auto-trim","toolName":"Trim Transparent Image Edges","toolDescription":"Crop transparent padding using an alpha threshold","category":"image","bundle":"visual","engineSlug":"image-auto-trim"} },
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
    "png-dpi-editor": { component: EngineWorkspace, props: {"toolId":"png-dpi-editor","toolName":"PNG DPI Editor","toolDescription":"Change PNG print resolution metadata without re-encoding pixels","category":"image","bundle":"visual","engineSlug":"png-dpi-editor"} },
    "image-vectorizer": { component: EngineWorkspace, props: {"toolId":"image-vectorizer","toolName":"Image Vectorizer","toolDescription":"Trace a raster image into SVG paths","category":"image","bundle":"visual","engineSlug":"image-vectorizer"} },
    "image-perspective-crop": { component: EngineWorkspace, props: {"toolId":"image-perspective-crop","toolName":"Document Perspective Crop","toolDescription":"Straighten a photo of a document using its four corner coordinates","category":"image","bundle":"visual","engineSlug":"image-perspective-crop"} },
    "document-scanner": { component: EngineWorkspace, props: {"toolId":"document-scanner","toolName":"Document Scanner","toolDescription":"Detect visible page edges in photos and export straightened PNG pages or one PDF","category":"image","bundle":"visual","engineSlug":"document-scanner"} },
    "image-color-background-remover": { component: EngineWorkspace, props: {"toolId":"image-color-background-remover","toolName":"Remove Solid Image Background","toolDescription":"Remove connected background color starting at the edges","category":"image","bundle":"visual","engineSlug":"image-color-background-remover"} },
    "image-layer-editor": { component: ImageLayerWorkspace, props: {} },
    "pdf-studio": { component: EngineWorkspace, props: {"toolId":"pdf-studio","toolName":"PDF Studio","toolDescription":"Organize, annotate, sign and watermark, all in one workspace","category":"pdf","bundle":"pdf","engineSlug":"pdf-studio"} },
    "pdf-redact": { component: EngineWorkspace, props: {"toolId":"pdf-redact","toolName":"Redact PDF (secure)","toolDescription":"Black out text so it’s truly removed, search or draw, then flatten","category":"pdf","bundle":"pdf","engineSlug":"pdf-redact"} },
    "pdf-viewer": { component: PdfReaderWorkspace, props: {} },
    "pdf-extract": { component: EngineWorkspace, props: {"toolId":"pdf-extract","toolName":"Extract Pages","toolDescription":"Pick pages and save them as a new PDF","category":"pdf","bundle":"pdf","engineSlug":"pdf-extract"} },
    "pdf-duplicate": { component: EngineWorkspace, props: {"toolId":"pdf-duplicate","toolName":"Duplicate Pages","toolDescription":"Copy pages within a document","category":"pdf","bundle":"pdf","engineSlug":"pdf-duplicate"} },
    "pdf-reverse": { component: EngineWorkspace, props: {"toolId":"pdf-reverse","toolName":"Reverse Pages","toolDescription":"Flip the page order","category":"pdf","bundle":"pdf","engineSlug":"pdf-reverse"} },
    "pdf-organizer": { component: PdfOrganizerWorkspace, props: {} },
    "pdf-annotate": { component: EngineWorkspace, props: {"toolId":"pdf-annotate","toolName":"PDF Annotator","toolDescription":"Highlight, underline, draw and comment","category":"pdf","bundle":"pdf","engineSlug":"pdf-annotate"} },
    "pdf-sign": { component: EngineWorkspace, props: {"toolId":"pdf-sign","toolName":"Sign PDF","toolDescription":"Draw or type a signature and place it","category":"pdf","bundle":"pdf","engineSlug":"pdf-sign"} },
    "pdf-to-text": { component: EngineWorkspace, props: {"toolId":"pdf-to-text","toolName":"PDF to Text","toolDescription":"Extract the text layer from every page","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-text"} },
    "pdf-size-analyzer": { component: EngineWorkspace, props: {"toolId":"pdf-size-analyzer","toolName":"PDF Size Analyzer","toolDescription":"See what makes a PDF large: images, fonts, pages","category":"pdf","bundle":"pdf","engineSlug":"pdf-size-analyzer"} },
    "pdf-screenshot": { component: EngineWorkspace, props: {"toolId":"pdf-screenshot","toolName":"PDF Screenshot","toolDescription":"Capture a region of a page as a crisp PNG","category":"pdf","bundle":"pdf","engineSlug":"pdf-screenshot"} },
    "pdf-compare": { component: EngineWorkspace, props: {"toolId":"pdf-compare","toolName":"Compare PDFs","toolDescription":"Side-by-side, overlay, blink and difference views with per-page change scores","category":"pdf","bundle":"pdf","engineSlug":"pdf-compare"} },
    "pdf-header-footer": { component: EngineWorkspace, props: {"toolId":"pdf-header-footer","toolName":"PDF Header & Footer","toolDescription":"Add file name, dates and page numbers to the top and bottom","category":"pdf","bundle":"pdf","engineSlug":"pdf-header-footer"} },
    "pdf-add-date": { component: EngineWorkspace, props: {"toolId":"pdf-add-date","toolName":"Add Date to PDF","toolDescription":"Stamp today’s (or any) date on every page","category":"pdf","bundle":"pdf","engineSlug":"pdf-add-date"} },
    "pdf-bates": { component: EngineWorkspace, props: {"toolId":"pdf-bates","toolName":"Bates Numbering","toolDescription":"Sequential legal numbering like ACME-000001","category":"pdf","bundle":"pdf","engineSlug":"pdf-bates"} },
    "pdf-flatten": { component: EngineWorkspace, props: {"toolId":"pdf-flatten","toolName":"Flatten PDF Form","toolDescription":"Turn filled-in form fields into fixed page content","category":"pdf","bundle":"pdf","engineSlug":"pdf-flatten"} },
    "pdf-structure": { component: EngineWorkspace, props: {"toolId":"pdf-structure","toolName":"PDF Structure Inspector","toolDescription":"Version, pages, fonts, attachments, color spaces and annotations","category":"pdf","bundle":"pdf","engineSlug":"pdf-structure"} },
    "pdf-page-counter": { component: EngineWorkspace, props: {"toolId":"pdf-page-counter","toolName":"PDF Page Counter","toolDescription":"How many pages: plus paper sizes and orientation","category":"pdf","bundle":"pdf","engineSlug":"pdf-page-counter"} },
    "pdf-page-dimensions": { component: EngineWorkspace, props: {"toolId":"pdf-page-dimensions","toolName":"PDF Page Size & Orientation","toolDescription":"Exact size, paper name, rotation and boxes for every page","category":"pdf","bundle":"pdf","engineSlug":"pdf-page-dimensions"} },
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
    "pdf-extract-odd-even": { component: EngineWorkspace, props: {"toolId":"pdf-extract-odd-even","toolName":"Extract Odd or Even Pages","toolDescription":"Split out odd or even pages (e.g. for duplex scans)","category":"pdf","bundle":"pdf","engineSlug":"pdf-extract-odd-even"} },
    "pdf-change-password": { component: EngineWorkspace, props: {"toolId":"pdf-change-password","toolName":"Change PDF Password","toolDescription":"Replace the password or permissions of a protected PDF","category":"pdf","bundle":"pdf","engineSlug":"pdf-change-password"} },
    "pdf-restrict": { component: EngineWorkspace, props: {"toolId":"pdf-restrict","toolName":"Restrict PDF Permissions","toolDescription":"Block copying, editing or printing without an open password","category":"pdf","bundle":"pdf","engineSlug":"pdf-restrict"} },
    "pdf-n-up": { component: EngineWorkspace, props: {"toolId":"pdf-n-up","toolName":"N-up PDF (Pages per Sheet)","toolDescription":"Put 2, 4, 6, 9 or 16 pages on each sheet to save paper","category":"pdf","bundle":"pdf","engineSlug":"pdf-n-up"} },
    "pdf-booklet": { component: EngineWorkspace, props: {"toolId":"pdf-booklet","toolName":"PDF Booklet Maker","toolDescription":"Impose pages for printing and folding into a booklet","category":"pdf","bundle":"pdf","engineSlug":"pdf-booklet"} },
    "pdf-crop": { component: EngineWorkspace, props: {"toolId":"pdf-crop","toolName":"Crop PDF","toolDescription":"Trim page margins, with automatic white-space detection","category":"pdf","bundle":"pdf","engineSlug":"pdf-crop"} },
    "pdf-resize": { component: EngineWorkspace, props: {"toolId":"pdf-resize","toolName":"Resize PDF Pages","toolDescription":"Scale pages to A4, Letter, A3, A5 or Legal","category":"pdf","bundle":"pdf","engineSlug":"pdf-resize"} },
    "pdf-margins": { component: EngineWorkspace, props: {"toolId":"pdf-margins","toolName":"Add Margins to PDF","toolDescription":"Add white space around pages for binding or notes","category":"pdf","bundle":"pdf","engineSlug":"pdf-margins"} },
    "pdf-interleave": { component: EngineWorkspace, props: {"toolId":"pdf-interleave","toolName":"Merge Front & Back Scans","toolDescription":"Interleave two PDFs: front 1, back 1, front 2…","category":"pdf","bundle":"pdf","engineSlug":"pdf-interleave"} },
    "base64-to-pdf": { component: EngineWorkspace, props: {"toolId":"base64-to-pdf","toolName":"Base64 to PDF","toolDescription":"Decode Base64 text or a PDF data URL into a downloadable PDF","category":"pdf","bundle":"pdf","engineSlug":"base64-to-pdf"} },
    "pdf-verify-signatures": { component: EngineWorkspace, props: {"toolId":"pdf-verify-signatures","toolName":"Verify PDF Digital Signatures","toolDescription":"Inspect embedded PDF PKCS#7 signatures, ByteRange byte integrity, and revision coverage locally.","category":"pdf","bundle":"pdf","engineSlug":"pdf-verify-signatures"} },
    "pdf-layers": { component: EngineWorkspace, props: {"toolId":"pdf-layers","toolName":"PDF Layers","toolDescription":"Inspect optional-content groups and save new default layer visibility","category":"pdf","bundle":"pdf","engineSlug":"pdf-layers"} },
    "pdf-linearize": { component: EngineWorkspace, props: {"toolId":"pdf-linearize","toolName":"PDF Fast Web View","toolDescription":"Linearize a PDF for progressive loading on the web","category":"pdf","bundle":"pdf","engineSlug":"pdf-linearize"} },
    "pdf-add-blank-page": { component: EngineWorkspace, props: {"toolId":"pdf-add-blank-page","toolName":"Add Blank PDF Pages","toolDescription":"Insert or append blank pages in a PDF","category":"pdf","bundle":"pdf","engineSlug":"pdf-add-blank-page"} },
    "pdf-page-labels": { component: EngineWorkspace, props: {"toolId":"pdf-page-labels","toolName":"PDF Page Labels","toolDescription":"Replace PDF navigation labels with custom numbering or prefixes","category":"pdf","bundle":"pdf","engineSlug":"pdf-page-labels"} },
    "pdf-attach-files": { component: EngineWorkspace, props: {"toolId":"pdf-attach-files","toolName":"Attach Files to PDF","toolDescription":"Embed files in a PDF as attachments","category":"pdf","bundle":"pdf","engineSlug":"pdf-attach-files"} },
    "pdf-export-annotations": { component: EngineWorkspace, props: {"toolId":"pdf-export-annotations","toolName":"Export PDF Annotations","toolDescription":"Export PDF comments and link annotations as JSON","category":"pdf","bundle":"pdf","engineSlug":"pdf-export-annotations"} },
    "pdf-to-markdown": { component: EngineWorkspace, props: {"toolId":"pdf-to-markdown","toolName":"PDF to Markdown","toolDescription":"Extract selectable text with a Markdown heading for each page","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-markdown"} },
    "pdf-ocr-to-text": { component: EngineWorkspace, props: {"toolId":"pdf-ocr-to-text","toolName":"PDF OCR to Text","toolDescription":"Recognize English text on scanned PDF pages locally without uploading your documents.","category":"pdf","bundle":"pdf","engineSlug":"pdf-ocr-to-text"} },
    "pdf-ocr-searchable": { component: EngineWorkspace, props: {"toolId":"pdf-ocr-searchable","toolName":"Make PDF Searchable with OCR","toolDescription":"Add a searchable English OCR text layer to scanned PDFs locally in your browser.","category":"pdf","bundle":"pdf","engineSlug":"pdf-ocr-searchable"} },
    "pdf-to-pptx": { component: EngineWorkspace, props: {"toolId":"pdf-to-pptx","toolName":"PDF to PowerPoint","toolDescription":"Export PDF pages as images in a PowerPoint presentation","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-pptx"} },
    "pdf-duplex-collate": { component: EngineWorkspace, props: {"toolId":"pdf-duplex-collate","toolName":"Collate Duplex PDF Scans","toolDescription":"Interleave a PDF containing front scans followed by back scans","category":"pdf","bundle":"pdf","engineSlug":"pdf-duplex-collate"} },
    "pdf-form-filler": { component: EngineWorkspace, props: {"toolId":"pdf-form-filler","toolName":"PDF Form Filler","toolDescription":"Inspect, fill or flatten AcroForm fields in a PDF","category":"pdf","bundle":"pdf","engineSlug":"pdf-form-filler"} },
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
    "pdf-color-adjust": { component: EngineWorkspace, props: {"toolId":"pdf-color-adjust","toolName":"Adjust PDF Page Colors","toolDescription":"Render PDF pages in grayscale, inverted color, or adjusted brightness and contrast","category":"pdf","bundle":"pdf","engineSlug":"pdf-color-adjust"} },
    "pdf-to-xlsx": { component: EngineWorkspace, props: {"toolId":"pdf-to-xlsx","toolName":"PDF Text Tables to Excel","toolDescription":"Extract aligned selectable PDF text to separate workbook sheets","category":"pdf","bundle":"pdf","engineSlug":"pdf-to-xlsx"} },
    "xlsx-to-pdf": { component: EngineWorkspace, props: {"toolId":"xlsx-to-pdf","toolName":"Excel Sheet to Text PDF","toolDescription":"Export cell values from one Excel sheet to a PDF","category":"pdf","bundle":"pdf","engineSlug":"xlsx-to-pdf"} },
    "csv-studio": { component: CsvStudioWorkspace, props: {} },
    "mock-data-generator": { component: EngineWorkspace, props: {"toolId":"mock-data-generator","toolName":"Mock Data Generator","toolDescription":"Synthetic users, orders and more, JSON, CSV, SQL or TypeScript","category":"developer","bundle":"developer","engineSlug":"mock-data-generator"} },
    "csv-analyzer": { component: EngineWorkspace, props: {"toolId":"csv-analyzer","toolName":"CSV Analyzer","toolDescription":"Column types, statistics, distributions and outliers","category":"data","bundle":"data","engineSlug":"csv-analyzer"} },
    "csv-cleaner": { component: EngineWorkspace, props: {"toolId":"csv-cleaner","toolName":"CSV Cleaner","toolDescription":"Trim, dedupe, rename, split and convert columns","category":"data","bundle":"data","engineSlug":"csv-cleaner"} },
    "csv-chart": { component: EngineWorkspace, props: {"toolId":"csv-chart","toolName":"CSV Charts","toolDescription":"Bar, line, histogram, scatter and pie charts","category":"data","bundle":"data","engineSlug":"csv-chart"} },
    "csv-duplicates": { component: EngineWorkspace, props: {"toolId":"csv-duplicates","toolName":"Duplicate Row Finder","toolDescription":"Count and remove exact duplicate rows","category":"data","bundle":"data","engineSlug":"csv-duplicates"} },
    "csv-missing": { component: EngineWorkspace, props: {"toolId":"csv-missing","toolName":"Missing Value Analyzer","toolDescription":"Find empty cells per column at a glance","category":"data","bundle":"data","engineSlug":"csv-missing"} },
    "csv-split-column": { component: EngineWorkspace, props: {"toolId":"csv-split-column","toolName":"Column Splitter","toolDescription":"Split one column into several by a delimiter","category":"data","bundle":"data","engineSlug":"csv-split-column"} },
    "csv-merge-columns": { component: EngineWorkspace, props: {"toolId":"csv-merge-columns","toolName":"Column Merger","toolDescription":"Join columns into one with a separator","category":"data","bundle":"data","engineSlug":"csv-merge-columns"} },
    "csv-sort-filter": { component: EngineWorkspace, props: {"toolId":"csv-sort-filter","toolName":"Sort & Filter Data","toolDescription":"Sort by any column and filter rows instantly","category":"data","bundle":"data","engineSlug":"csv-sort-filter"} },
    "json-validator": { component: EngineWorkspace, props: {"toolId":"json-validator","toolName":"JSON Validator","toolDescription":"Find syntax errors with exact line and column","category":"data","bundle":"data","engineSlug":"json-validator"} },
    "json-viewer": { component: EngineWorkspace, props: {"toolId":"json-viewer","toolName":"JSON Viewer","toolDescription":"Collapsible tree view for large documents","category":"data","bundle":"data","engineSlug":"json-viewer"} },
    "tsv-to-csv": { component: EngineWorkspace, props: {"toolId":"tsv-to-csv","toolName":"TSV to CSV","toolDescription":"Tab-separated to comma-separated, with correct quoting","category":"data","bundle":"data","engineSlug":"tsv-to-csv"} },
    "csv-to-tsv": { component: EngineWorkspace, props: {"toolId":"csv-to-tsv","toolName":"CSV to TSV","toolDescription":"Comma-separated to tab-separated","category":"data","bundle":"data","engineSlug":"csv-to-tsv"} },
    "csv-delimiter-converter": { component: EngineWorkspace, props: {"toolId":"csv-delimiter-converter","toolName":"CSV Delimiter Converter","toolDescription":"Switch between comma, semicolon, tab and pipe","category":"data","bundle":"data","engineSlug":"csv-delimiter-converter"} },
    "csv-validator": { component: EngineWorkspace, props: {"toolId":"csv-validator","toolName":"CSV Validator","toolDescription":"Find ragged rows, duplicate headers and parse errors","category":"data","bundle":"data","engineSlug":"csv-validator"} },
    "csv-formatter": { component: EngineWorkspace, props: {"toolId":"csv-formatter","toolName":"CSV Formatter","toolDescription":"Normalize quoting, trim cells and fix line endings","category":"data","bundle":"data","engineSlug":"csv-formatter"} },
    "statistics-calculator": { component: EngineWorkspace, props: {"toolId":"statistics-calculator","toolName":"Statistics Calculator","toolDescription":"Mean, median, mode, standard deviation, percentiles and outliers","category":"data","bundle":"data","engineSlug":"statistics-calculator"} },
    "standard-deviation": { component: EngineWorkspace, props: {"toolId":"standard-deviation","toolName":"Standard Deviation Calculator","toolDescription":"Sample and population standard deviation and variance","category":"data","bundle":"data","engineSlug":"standard-deviation"} },
    "percentile-calculator": { component: EngineWorkspace, props: {"toolId":"percentile-calculator","toolName":"Percentile Calculator","toolDescription":"Quartiles, IQR and P10–P99","category":"data","bundle":"data","engineSlug":"percentile-calculator"} },
    "json-sort-keys": { component: EngineWorkspace, props: {"toolId":"json-sort-keys","toolName":"JSON Sort Keys","toolDescription":"Alphabetize keys at every level","category":"developer","bundle":"data","engineSlug":"json-sort-keys"} },
    "json-flatten": { component: EngineWorkspace, props: {"toolId":"json-flatten","toolName":"JSON Flatten","toolDescription":"Flatten nested JSON into dot-path keys or JSON Pointers.","category":"developer","bundle":"data","engineSlug":"json-flatten"} },
    "json-unflatten": { component: EngineWorkspace, props: {"toolId":"json-unflatten","toolName":"JSON Unflatten","toolDescription":"Rebuild nested JSON from dot-path keys or JSON Pointers.","category":"developer","bundle":"data","engineSlug":"json-unflatten"} },
    "json-escape": { component: EngineWorkspace, props: {"toolId":"json-escape","toolName":"JSON Escape","toolDescription":"Turn text into a JSON string literal","category":"developer","bundle":"data","engineSlug":"json-escape"} },
    "json-unescape": { component: EngineWorkspace, props: {"toolId":"json-unescape","toolName":"JSON Unescape","toolDescription":"Turn a JSON string literal back into text","category":"developer","bundle":"data","engineSlug":"json-unescape"} },
    "csv-to-sql": { component: EngineWorkspace, props: {"toolId":"csv-to-sql","toolName":"CSV to SQL INSERT","toolDescription":"INSERT statements (and CREATE TABLE) from CSV","category":"developer","bundle":"developer","engineSlug":"csv-to-sql"} },
    "json-to-sql": { component: EngineWorkspace, props: {"toolId":"json-to-sql","toolName":"JSON to SQL INSERT","toolDescription":"INSERT statements from an array of JSON objects","category":"developer","bundle":"developer","engineSlug":"json-to-sql"} },
    "mock-csv": { component: EngineWorkspace, props: {"toolId":"mock-csv","toolName":"Mock CSV Generator","toolDescription":"Synthetic CSV datasets from a schema","category":"developer","bundle":"developer","engineSlug":"mock-csv"} },
    "json-to-jsonl": { component: EngineWorkspace, props: {"toolId":"json-to-jsonl","toolName":"JSON to JSON Lines","toolDescription":"Export a JSON array with one value per line","category":"data","bundle":"data","engineSlug":"json-to-jsonl"} },
    "jsonl-to-json": { component: EngineWorkspace, props: {"toolId":"jsonl-to-json","toolName":"JSON Lines to JSON","toolDescription":"Convert JSONL or NDJSON into a JSON array","category":"data","bundle":"data","engineSlug":"jsonl-to-json"} },
    "csv-to-jsonl": { component: EngineWorkspace, props: {"toolId":"csv-to-jsonl","toolName":"CSV to JSON Lines","toolDescription":"Export one JSON object per CSV record","category":"data","bundle":"data","engineSlug":"csv-to-jsonl"} },
    "jsonl-to-csv": { component: EngineWorkspace, props: {"toolId":"jsonl-to-csv","toolName":"JSON Lines to CSV","toolDescription":"Export JSON Lines objects as a CSV table","category":"data","bundle":"data","engineSlug":"jsonl-to-csv"} },
    "jsonc-to-json": { component: EngineWorkspace, props: {"toolId":"jsonc-to-json","toolName":"JSONC to JSON","toolDescription":"Remove comments and trailing commas from JSONC","category":"data","bundle":"data","engineSlug":"jsonc-to-json"} },
    "json5-to-json": { component: EngineWorkspace, props: {"toolId":"json5-to-json","toolName":"JSON5 to JSON","toolDescription":"Convert JSON5 documents to standard JSON","category":"data","bundle":"data","engineSlug":"json5-to-json"} },
    "json-repair": { component: EngineWorkspace, props: {"toolId":"json-repair","toolName":"JSON Repair","toolDescription":"Repair common JSON syntax errors and download valid JSON","category":"data","bundle":"data","engineSlug":"json-repair"} },
    "json-canonicalize": { component: EngineWorkspace, props: {"toolId":"json-canonicalize","toolName":"JSON Canonicalizer","toolDescription":"Serialize JSON to deterministic RFC 8785 bytes using IEEE 754 numbers","category":"data","bundle":"data","engineSlug":"json-canonicalize"} },
    "csv-transpose": { component: EngineWorkspace, props: {"toolId":"csv-transpose","toolName":"CSV Transpose","toolDescription":"Swap rows and columns in a CSV table","category":"data","bundle":"data","engineSlug":"csv-transpose"} },
    "csv-column-redactor": { component: EngineWorkspace, props: {"toolId":"csv-column-redactor","toolName":"CSV Column Redactor","toolDescription":"Replace selected columns with fixed text or repeatable labels","category":"data","bundle":"data","engineSlug":"csv-column-redactor"} },
    "csv-pivot": { component: EngineWorkspace, props: {"toolId":"csv-pivot","toolName":"CSV Pivot Table","toolDescription":"Group CSV rows and aggregate values into columns","category":"data","bundle":"data","engineSlug":"csv-pivot"} },
    "csv-unpivot": { component: EngineWorkspace, props: {"toolId":"csv-unpivot","toolName":"CSV Unpivot","toolDescription":"Unpivot columns into name and value rows","category":"data","bundle":"data","engineSlug":"csv-unpivot"} },
    "csv-join": { component: EngineWorkspace, props: {"toolId":"csv-join","toolName":"CSV Join","toolDescription":"Join two CSV tables by matching key columns","category":"data","bundle":"data","engineSlug":"csv-join"} },
    "csv-to-markdown": { component: EngineWorkspace, props: {"toolId":"csv-to-markdown","toolName":"CSV to Markdown","toolDescription":"Export CSV records as a Markdown table","category":"data","bundle":"data","engineSlug":"csv-to-markdown"} },
    "csv-to-html": { component: EngineWorkspace, props: {"toolId":"csv-to-html","toolName":"CSV to HTML","toolDescription":"Export CSV records as an HTML table","category":"data","bundle":"data","engineSlug":"csv-to-html"} },
    "csv-to-xml": { component: EngineWorkspace, props: {"toolId":"csv-to-xml","toolName":"CSV to XML","toolDescription":"Convert CSV records to an XML document","category":"data","bundle":"data","engineSlug":"csv-to-xml"} },
    "csv-to-yaml": { component: EngineWorkspace, props: {"toolId":"csv-to-yaml","toolName":"CSV to YAML","toolDescription":"Convert CSV records to a YAML sequence of maps","category":"data","bundle":"data","engineSlug":"csv-to-yaml"} },
    "json-pointer": { component: EngineWorkspace, props: {"toolId":"json-pointer","toolName":"JSON Pointer","toolDescription":"Select a value using an RFC 6901 JSON Pointer","category":"data","bundle":"data","engineSlug":"json-pointer"} },
    "json-patch": { component: EngineWorkspace, props: {"toolId":"json-patch","toolName":"JSON Patch","toolDescription":"Apply RFC 6902 operations to a JSON document","category":"data","bundle":"data","engineSlug":"json-patch"} },
    "json-merge-patch": { component: EngineWorkspace, props: {"toolId":"json-merge-patch","toolName":"JSON Merge Patch","toolDescription":"Apply an RFC 7396 JSON Merge Patch","category":"data","bundle":"data","engineSlug":"json-merge-patch"} },
    "json-structural-diff": { component: EngineWorkspace, props: {"toolId":"json-structural-diff","toolName":"JSON Structural Diff","toolDescription":"Compare JSON values and export changes as JSON Patch","category":"data","bundle":"data","engineSlug":"json-structural-diff"} },
    "json-stats": { component: EngineWorkspace, props: {"toolId":"json-stats","toolName":"JSON Statistics","toolDescription":"Count JSON values, types, keys and nesting depth","category":"data","bundle":"data","engineSlug":"json-stats"} },
    "json-paths-list": { component: EngineWorkspace, props: {"toolId":"json-paths-list","toolName":"JSON Path List","toolDescription":"List JSON Pointers and value types in a JSON document","category":"data","bundle":"data","engineSlug":"json-paths-list"} },
    "json-redactor": { component: EngineWorkspace, props: {"toolId":"json-redactor","toolName":"JSON Redactor","toolDescription":"Replace values by JSON Pointer or exact property name without changing other values","category":"data","bundle":"data","engineSlug":"json-redactor"} },
    "json-schema-validator": { component: EngineWorkspace, props: {"toolId":"json-schema-validator","toolName":"JSON Schema Validator","toolDescription":"Check JSON data against a supplied schema","category":"data","bundle":"data","engineSlug":"json-schema-validator"} },
    "geojson-validator": { component: EngineWorkspace, props: {"toolId":"geojson-validator","toolName":"GeoJSON Validator","toolDescription":"Validate geographic JSON syntax and geometry structure","category":"data","bundle":"data","engineSlug":"geojson-validator"} },
    "geojson-bounds": { component: EngineWorkspace, props: {"toolId":"geojson-bounds","toolName":"GeoJSON Coordinate Bounds","toolDescription":"Calculate longitude and latitude extrema for GeoJSON","category":"data","bundle":"data","engineSlug":"geojson-bounds"} },
    "geojson-precision": { component: EngineWorkspace, props: {"toolId":"geojson-precision","toolName":"GeoJSON Coordinate Precision","toolDescription":"Round coordinates to a selected number of decimal places","category":"data","bundle":"data","engineSlug":"geojson-precision"} },
    "json-to-markdown-table": { component: EngineWorkspace, props: {"toolId":"json-to-markdown-table","toolName":"JSON to Markdown Table","toolDescription":"Export an array of JSON objects as a Markdown table","category":"data","bundle":"data","engineSlug":"json-to-markdown-table"} },
    "yaml-to-csv": { component: EngineWorkspace, props: {"toolId":"yaml-to-csv","toolName":"YAML to CSV","toolDescription":"Convert a YAML sequence of maps into a CSV table","category":"data","bundle":"data","engineSlug":"yaml-to-csv"} },
    "csv-to-xlsx": { component: EngineWorkspace, props: {"toolId":"csv-to-xlsx","toolName":"CSV to Excel","toolDescription":"Convert a CSV table to an XLSX workbook","category":"data","bundle":"data","engineSlug":"csv-to-xlsx"} },
    "xlsx-to-csv": { component: EngineWorkspace, props: {"toolId":"xlsx-to-csv","toolName":"Excel to CSV","toolDescription":"Export cell values from an XLSX sheet to CSV","category":"data","bundle":"data","engineSlug":"xlsx-to-csv"} },
    "xlsx-split-sheets": { component: EngineWorkspace, props: {"toolId":"xlsx-split-sheets","toolName":"Split Excel Workbook by Sheet","toolDescription":"Export each sheet and its cell values as a separate XLSX workbook","category":"data","bundle":"data","engineSlug":"xlsx-split-sheets"} },
    "sqlite-playground": { component: EngineWorkspace, props: {"toolId":"sqlite-playground","toolName":"SQLite Playground","toolDescription":"Query or edit a local SQLite database and import CSV data","category":"data","bundle":"data","engineSlug":"sqlite-playground"} },
    "sqlite-viewer": { component: EngineWorkspace, props: {"toolId":"sqlite-viewer","toolName":"SQLite Database Viewer","toolDescription":"Inspect the tables, indexes and schema of a local SQLite database","category":"data","bundle":"data","engineSlug":"sqlite-viewer"} },
    "csv-compare-by-key": { component: EngineWorkspace, props: {"toolId":"csv-compare-by-key","toolName":"Compare CSV by Key","toolDescription":"Find added, removed and changed records by a shared key","category":"data","bundle":"data","engineSlug":"csv-compare-by-key"} },
    "csv-append-by-header": { component: EngineWorkspace, props: {"toolId":"csv-append-by-header","toolName":"Append CSV by Header","toolDescription":"Append two tables with columns aligned by their header names","category":"data","bundle":"data","engineSlug":"csv-append-by-header"} },
    "csv-split-by-value": { component: EngineWorkspace, props: {"toolId":"csv-split-by-value","toolName":"Split CSV by Column Value","toolDescription":"Export a ZIP with one CSV for each distinct column value","category":"data","bundle":"data","engineSlug":"csv-split-by-value"} },
    "csv-dedupe-by-column": { component: EngineWorkspace, props: {"toolId":"csv-dedupe-by-column","toolName":"Deduplicate CSV by Columns","toolDescription":"Keep the first or last row for each group of matching column values","category":"data","bundle":"data","engineSlug":"csv-dedupe-by-column"} },
    "csv-to-vcard": { component: EngineWorkspace, props: {"toolId":"csv-to-vcard","toolName":"CSV to vCard","toolDescription":"Build a VCF contact file from named CSV fields","category":"data","bundle":"data","engineSlug":"csv-to-vcard"} },
    "vcard-to-csv": { component: EngineWorkspace, props: {"toolId":"vcard-to-csv","toolName":"vCard to CSV","toolDescription":"Extract contact names, email, phone and notes from VCF","category":"data","bundle":"data","engineSlug":"vcard-to-csv"} },
    "vcard-merge": { component: EngineWorkspace, props: {"toolId":"vcard-merge","toolName":"Merge vCard Files","toolDescription":"Combine contact files with optional deduplication by email or phone","category":"data","bundle":"data","engineSlug":"vcard-merge"} },
    "vcard-split": { component: EngineWorkspace, props: {"toolId":"vcard-split","toolName":"Split vCard Files","toolDescription":"Save each contact as its own VCF download","category":"data","bundle":"data","engineSlug":"vcard-split"} },
    "csv-to-ics": { component: EngineWorkspace, props: {"toolId":"csv-to-ics","toolName":"CSV to iCalendar","toolDescription":"Create ICS events from CSV dates, times and recurrence rules","category":"data","bundle":"data","engineSlug":"csv-to-ics"} },
    "ics-to-csv": { component: EngineWorkspace, props: {"toolId":"ics-to-csv","toolName":"iCalendar to CSV","toolDescription":"Export calendar event definitions, timezone labels and recurrence rules","category":"data","bundle":"data","engineSlug":"ics-to-csv"} },
    "csv-to-geojson": { component: EngineWorkspace, props: {"toolId":"csv-to-geojson","toolName":"CSV to GeoJSON Points","toolDescription":"Convert latitude and longitude columns into point features","category":"data","bundle":"data","engineSlug":"csv-to-geojson"} },
    "geojson-to-csv": { component: EngineWorkspace, props: {"toolId":"geojson-to-csv","toolName":"GeoJSON Points to CSV","toolDescription":"Convert GeoJSON point features to a CSV table","category":"data","bundle":"data","engineSlug":"geojson-to-csv"} },
    "gpx-to-geojson": { component: EngineWorkspace, props: {"toolId":"gpx-to-geojson","toolName":"GPX to GeoJSON","toolDescription":"Convert GPS tracks, routes and waypoints from GPX to GeoJSON","category":"data","bundle":"data","engineSlug":"gpx-to-geojson"} },
    "kml-to-geojson": { component: EngineWorkspace, props: {"toolId":"kml-to-geojson","toolName":"KML to GeoJSON","toolDescription":"Convert supported KML placemarks and tracks to GeoJSON","category":"data","bundle":"data","engineSlug":"kml-to-geojson"} },
    "geojson-to-wkt": { component: EngineWorkspace, props: {"toolId":"geojson-to-wkt","toolName":"GeoJSON to WKT","toolDescription":"Convert WGS84 GeoJSON geometry to well-known text or CSV","category":"data","bundle":"data","engineSlug":"geojson-to-wkt"} },
    "wkt-to-geojson": { component: EngineWorkspace, props: {"toolId":"wkt-to-geojson","toolName":"WKT to GeoJSON","toolDescription":"Convert well-known text in WGS84 longitude and latitude to GeoJSON","category":"data","bundle":"data","engineSlug":"wkt-to-geojson"} },
    "benchmark-comparison": { component: EngineWorkspace, props: {"toolId":"benchmark-comparison","toolName":"Benchmark Comparison","toolDescription":"Compare medians, means and percentile timings from two sets of runs","category":"data","bundle":"data","engineSlug":"benchmark-comparison"} },
    "regex-tester": { component: JellyRegexTesterTool, props: {} },
    "timestamp-converter": { component: EngineWorkspace, props: {"toolId":"timestamp-converter","toolName":"Timestamp Converter","toolDescription":"Unix time, ISO 8601 and time zones","category":"developer","bundle":"developer","engineSlug":"timestamp-converter"} },
    "color-converter": { component: EngineWorkspace, props: {"toolId":"color-converter","toolName":"Color Picker","toolDescription":"Pick and convert HEX, RGB, HSL, HSV and OKLCH","category":"design","bundle":"design","engineSlug":"color-tools"} },
    "contrast-checker": { component: EngineWorkspace, props: {"toolId":"contrast-checker","toolName":"Contrast Checker","toolDescription":"WCAG 2 contrast ratio for text and UI","category":"design","bundle":"design","engineSlug":"contrast-checker"} },
    "url-cleaner": { component: EngineWorkspace, props: {"toolId":"url-cleaner","toolName":"URL Cleaner","toolDescription":"Strip utm_, fbclid, gclid and other tracking from links","category":"developer","bundle":"developer","engineSlug":"url-cleaner"} },
    "regex-library": { component: EngineWorkspace, props: {"toolId":"regex-library","toolName":"Regex Patterns","toolDescription":"Ready-made patterns for emails, URLs, dates and more","category":"developer","bundle":"developer","engineSlug":"regex-library"} },
    "hash-generator": { component: EngineWorkspace, props: {"toolId":"hash-generator","toolName":"Hash Generator","toolDescription":"SHA-1, SHA-256, SHA-384, SHA-512 and HMAC","category":"developer","bundle":"filesSecurity","engineSlug":"hash-generator"} },
    "nanoid-generator": { component: EngineWorkspace, props: {"toolId":"nanoid-generator","toolName":"Nano ID Generator","toolDescription":"Short, URL-safe random IDs with custom alphabets","category":"developer","bundle":"developer","engineSlug":"nanoid-generator"} },
    "sql-minifier": { component: EngineWorkspace, props: {"toolId":"sql-minifier","toolName":"SQL Minifier","toolDescription":"Collapse SQL onto a single line","category":"developer","bundle":"developer","engineSlug":"sql-minifier"} },
    "yaml-formatter": { component: EngineWorkspace, props: {"toolId":"yaml-formatter","toolName":"YAML Formatter","toolDescription":"Validate and format YAML, convert to JSON","category":"developer","bundle":"developer","engineSlug":"yaml-formatter"} },
    "xml-validator": { component: EngineWorkspace, props: {"toolId":"xml-validator","toolName":"XML Validator","toolDescription":"Check that XML is well-formed","category":"developer","bundle":"developer","engineSlug":"xml-validator"} },
    "http-status": { component: EngineWorkspace, props: {"toolId":"http-status","toolName":"HTTP Status Codes","toolDescription":"Every status code with meaning and usage","category":"developer","bundle":"developer","engineSlug":"http-status"} },
    "mime-lookup": { component: EngineWorkspace, props: {"toolId":"mime-lookup","toolName":"MIME Type Lookup","toolDescription":"Find the MIME type for an extension, or the reverse","category":"developer","bundle":"developer","engineSlug":"mime-lookup"} },
    "keyboard-tester": { component: KeyboardTesterWorkspace, props: {} },
    "unicode-converter": { component: EngineWorkspace, props: {"toolId":"unicode-converter","toolName":"Unicode Escape Converter","toolDescription":"Text ⇄ \\u escapes, code points and back","category":"developer","bundle":"developer","engineSlug":"unicode-converter"} },
    "code-point-converter": { component: EngineWorkspace, props: {"toolId":"code-point-converter","toolName":"Text ⇄ Unicode Code Points","toolDescription":"U+0041 notation for every character","category":"developer","bundle":"developer","engineSlug":"code-point-converter"} },
    "base32-encoder": { component: EngineWorkspace, props: {"toolId":"base32-encoder","toolName":"Base32 Encode / Decode","toolDescription":"RFC 4648 Base32 (used by TOTP secrets)","category":"developer","bundle":"developer","engineSlug":"base32-encoder"} },
    "rot13": { component: EngineWorkspace, props: {"toolId":"rot13","toolName":"ROT13","toolDescription":"The classic letter-rotation cipher","category":"developer","bundle":"developer","engineSlug":"rot13"} },
    "morse-code": { component: EngineWorkspace, props: {"toolId":"morse-code","toolName":"Morse Code Translator","toolDescription":"Text ⇄ Morse code","category":"developer","bundle":"developer","engineSlug":"morse-code"} },
    "unicode-inspector": { component: EngineWorkspace, props: {"toolId":"unicode-inspector","toolName":"Unicode Character Inspector","toolDescription":"Inspect code points, UTF-8 bytes, UTF-16 code units and character types.","category":"developer","bundle":"developer","engineSlug":"unicode-inspector"} },
    "query-string-builder": { component: EngineWorkspace, props: {"toolId":"query-string-builder","toolName":"Query String Builder","toolDescription":"Build properly encoded ?key=value strings","category":"developer","bundle":"developer","engineSlug":"query-string-builder"} },
    "query-string-parser": { component: EngineWorkspace, props: {"toolId":"query-string-parser","toolName":"Query String Parser","toolDescription":"See every parameter in a URL, decoded","category":"developer","bundle":"developer","engineSlug":"query-string-parser"} },
    "http-client": { component: EngineWorkspace, props: {"toolId":"http-client","toolName":"HTTP Client","toolDescription":"Build and optionally send GET, POST, PUT, PATCH, and DELETE HTTP requests directly from your browser (subject to CORS).","category":"developer","bundle":"developer","engineSlug":"http-client"} },
    "curl-converter": { component: EngineWorkspace, props: {"toolId":"curl-converter","toolName":"cURL Converter","toolDescription":"Convert cURL commands into JavaScript fetch, Axios, cURL, or HTTPie code in your browser.","category":"developer","bundle":"developer","engineSlug":"curl-converter"} },
    "curl-generator": { component: EngineWorkspace, props: {"toolId":"curl-generator","toolName":"cURL Generator","toolDescription":"Build a cURL command from a request form","category":"developer","bundle":"developer","engineSlug":"curl-generator"} },
    "fetch-generator": { component: EngineWorkspace, props: {"toolId":"fetch-generator","toolName":"fetch() Code Generator","toolDescription":"JavaScript fetch code for any request","category":"developer","bundle":"developer","engineSlug":"fetch-generator"} },
    "axios-generator": { component: EngineWorkspace, props: {"toolId":"axios-generator","toolName":"Axios Code Generator","toolDescription":"Axios request code for any request","category":"developer","bundle":"developer","engineSlug":"axios-generator"} },
    "httpie-generator": { component: EngineWorkspace, props: {"toolId":"httpie-generator","toolName":"HTTPie Command Generator","toolDescription":"HTTPie commands for any request","category":"developer","bundle":"developer","engineSlug":"httpie-generator"} },
    "http-headers-reference": { component: EngineWorkspace, props: {"toolId":"http-headers-reference","toolName":"HTTP Headers Reference","toolDescription":"What every common request and response header does","category":"developer","bundle":"developer","engineSlug":"http-headers-reference"} },
    "git-commands": { component: EngineWorkspace, props: {"toolId":"git-commands","toolName":"Git Command Reference","toolDescription":"Everyday git commands, with undo recipes","category":"developer","bundle":"developer","engineSlug":"git-commands"} },
    "ascii-table": { component: EngineWorkspace, props: {"toolId":"ascii-table","toolName":"ASCII Table","toolDescription":"All 128 ASCII characters with decimal, hex, octal and binary","category":"developer","bundle":"developer","engineSlug":"ascii-table"} },
    "gitignore-generator": { component: EngineWorkspace, props: {"toolId":"gitignore-generator","toolName":"Gitignore Generator","toolDescription":"Combine templates for Node, Python, Go, Rust, Next.js, IDEs and OSes","category":"developer","bundle":"developer","engineSlug":"gitignore-generator"} },
    "conventional-commit": { component: EngineWorkspace, props: {"toolId":"conventional-commit","toolName":"Conventional Commit Builder","toolDescription":"Well-formed commit messages with type, scope and breaking changes","category":"developer","bundle":"developer","engineSlug":"conventional-commit"} },
    "git-branch-name": { component: EngineWorkspace, props: {"toolId":"git-branch-name","toolName":"Git Branch Name Generator","toolDescription":"Clean branch names from a ticket and description","category":"developer","bundle":"developer","engineSlug":"git-branch-name"} },
    "semver-calculator": { component: EngineWorkspace, props: {"toolId":"semver-calculator","toolName":"SemVer Calculator","toolDescription":"Parse, compare and bump versions; check npm ranges","category":"developer","bundle":"developer","engineSlug":"semver-calculator"} },
    "semver-parser": { component: EngineWorkspace, props: {"toolId":"semver-parser","toolName":"SemVer Parser","toolDescription":"Major, minor, patch, pre-release and build parts","category":"developer","bundle":"developer","engineSlug":"semver-parser"} },
    "github-url-parser": { component: EngineWorkspace, props: {"toolId":"github-url-parser","toolName":"GitHub URL Parser","toolDescription":"Owner, repo, branch and path, plus raw, clone and ZIP links","category":"developer","bundle":"developer","engineSlug":"github-url-parser"} },
    "sql-in-clause": { component: EngineWorkspace, props: {"toolId":"sql-in-clause","toolName":"SQL IN Clause Generator","toolDescription":"Turn a list of values into IN (…)","category":"developer","bundle":"developer","engineSlug":"sql-in-clause"} },
    "mock-json": { component: EngineWorkspace, props: {"toolId":"mock-json","toolName":"Mock JSON Generator","toolDescription":"Synthetic JSON records from a schema","category":"developer","bundle":"developer","engineSlug":"mock-json"} },
    "html-playground": { component: EngineWorkspace, props: {"toolId":"html-playground","toolName":"HTML / CSS / JS Playground","toolDescription":"Write code and see it run in a locked-down sandbox","category":"developer","bundle":"developer","engineSlug":"html-playground"} },
    "css-playground": { component: EngineWorkspace, props: {"toolId":"css-playground","toolName":"CSS Playground","toolDescription":"Try CSS against live HTML","category":"developer","bundle":"developer","engineSlug":"css-playground"} },
    "javascript-playground": { component: EngineWorkspace, props: {"toolId":"javascript-playground","toolName":"JavaScript Playground","toolDescription":"Run JavaScript with a console, no network access","category":"developer","bundle":"developer","engineSlug":"javascript-playground"} },
    "regex-escape": { component: EngineWorkspace, props: {"toolId":"regex-escape","toolName":"Regex Escape","toolDescription":"Escape special characters so text matches literally","category":"developer","bundle":"developer","engineSlug":"regex-escape"} },
    "regex-splitter": { component: EngineWorkspace, props: {"toolId":"regex-splitter","toolName":"Regex Splitter","toolDescription":"Split text on a regular expression","category":"developer","bundle":"developer","engineSlug":"regex-splitter"} },
    "jwt-generator": { component: EngineWorkspace, props: {"toolId":"jwt-generator","toolName":"JWT Generator / Signer","toolDescription":"Create and sign JSON Web Tokens locally using HS256/384/512 or PEM/JWK RSA, ECDSA, and EdDSA keys.","category":"developer","bundle":"filesSecurity","engineSlug":"jwt-generator"} },
    "cidr-splitter": { component: EngineWorkspace, props: {"toolId":"cidr-splitter","toolName":"Subnet Splitter","toolDescription":"Divide a network into equal smaller subnets","category":"developer","bundle":"developer","engineSlug":"cidr-splitter"} },
    "ip-range-to-cidr": { component: EngineWorkspace, props: {"toolId":"ip-range-to-cidr","toolName":"IP Range to CIDR","toolDescription":"The smallest set of CIDR blocks covering a range","category":"developer","bundle":"developer","engineSlug":"ip-range-to-cidr"} },
    "ipv6-calculator": { component: EngineWorkspace, props: {"toolId":"ipv6-calculator","toolName":"IPv6 Calculator","toolDescription":"Compress, expand and analyse IPv6 addresses and prefixes","category":"developer","bundle":"developer","engineSlug":"ipv6-calculator"} },
    "ip-converter": { component: EngineWorkspace, props: {"toolId":"ip-converter","toolName":"IP Address Converter","toolDescription":"IPv4 as integer, hex, binary and IPv4-mapped IPv6","category":"developer","bundle":"developer","engineSlug":"ip-converter"} },
    "chmod-calculator": { component: EngineWorkspace, props: {"toolId":"chmod-calculator","toolName":"chmod Calculator","toolDescription":"Unix permissions: checkboxes, octal, symbolic and umask","category":"developer","bundle":"developer","engineSlug":"chmod-calculator"} },
    "code-to-image": { component: EngineWorkspace, props: {"toolId":"code-to-image","toolName":"Code to Image","toolDescription":"Beautiful highlighted code screenshots for slides and posts","category":"developer","bundle":"developer","engineSlug":"code-to-image"} },
    "camel-case": { component: EngineWorkspace, props: {"toolId":"camel-case","toolName":"camelCase","toolDescription":"Convert text to camelCase","category":"text","bundle":"text","engineSlug":"camel-case"} },
    "pascal-case": { component: EngineWorkspace, props: {"toolId":"pascal-case","toolName":"PascalCase","toolDescription":"Convert text to PascalCase","category":"text","bundle":"text","engineSlug":"pascal-case"} },
    "snake-case": { component: EngineWorkspace, props: {"toolId":"snake-case","toolName":"snake_case","toolDescription":"Convert text to snake_case","category":"text","bundle":"text","engineSlug":"snake-case"} },
    "kebab-case": { component: EngineWorkspace, props: {"toolId":"kebab-case","toolName":"kebab-case","toolDescription":"Convert text to kebab-case","category":"text","bundle":"text","engineSlug":"kebab-case"} },
    "whitespace-visualizer": { component: EngineWorkspace, props: {"toolId":"whitespace-visualizer","toolName":"Whitespace Visualizer","toolDescription":"Reveal tabs, NBSPs and invisible characters","category":"text","bundle":"text","engineSlug":"whitespace-visualizer"} },
    "constant-case": { component: EngineWorkspace, props: {"toolId":"constant-case","toolName":"CONSTANT_CASE","toolDescription":"Convert text to CONSTANT_CASE","category":"text","bundle":"text","engineSlug":"constant-case"} },
    "dot-case": { component: EngineWorkspace, props: {"toolId":"dot-case","toolName":"dot.case","toolDescription":"Convert text to dot.case","category":"text","bundle":"text","engineSlug":"dot-case"} },
    "path-case": { component: EngineWorkspace, props: {"toolId":"path-case","toolName":"path/case","toolDescription":"Convert text to path/case","category":"text","bundle":"text","engineSlug":"path-case"} },
    "title-case": { component: EngineWorkspace, props: {"toolId":"title-case","toolName":"Title Case","toolDescription":"Convert text to Title Case","category":"text","bundle":"text","engineSlug":"title-case"} },
    "sentence-case": { component: EngineWorkspace, props: {"toolId":"sentence-case","toolName":"Sentence case","toolDescription":"Convert text to Sentence case","category":"text","bundle":"text","engineSlug":"sentence-case"} },
    "clamp-generator": { component: EngineWorkspace, props: {"toolId":"clamp-generator","toolName":"CSS clamp() Generator","toolDescription":"Fluid font sizes and spacing between two viewport widths","category":"design","bundle":"design","engineSlug":"clamp-generator"} },
    "hex-viewer": { component: EngineWorkspace, props: {"toolId":"hex-viewer","toolName":"Hex Viewer","toolDescription":"Raw bytes of any file in hex and ASCII, with search and an inspector","category":"files","bundle":"filesSecurity","engineSlug":"hex-viewer"} },
    "px-to-rem": { component: EngineWorkspace, props: {"toolId":"px-to-rem","toolName":"px ⇄ rem / em Converter","toolDescription":"Pixels to rem and em (and back) for any root size","category":"design","bundle":"design","engineSlug":"px-to-rem"} },
    "viewport-calculator": { component: EngineWorkspace, props: {"toolId":"viewport-calculator","toolName":"Viewport Unit Calculator","toolDescription":"vw, vh, vmin and vmax to pixels","category":"design","bundle":"design","engineSlug":"viewport-calculator"} },
    "grid-calculator": { component: EngineWorkspace, props: {"toolId":"grid-calculator","toolName":"8px Grid Calculator","toolDescription":"Snap sizes to an 8-point (or any) grid","category":"design","bundle":"design","engineSlug":"grid-calculator"} },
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
    "cron-next-run-calculator": { component: EngineWorkspace, props: {"toolId":"cron-next-run-calculator","toolName":"Cron Next Run Calculator","toolDescription":"Calculate upcoming cron runs in a chosen time zone","category":"developer","bundle":"developer","engineSlug":"cron-next-run-calculator"} },
    "toml-validator": { component: EngineWorkspace, props: {"toolId":"toml-validator","toolName":"TOML Validator","toolDescription":"Check TOML syntax and see parser diagnostics","category":"developer","bundle":"developer","engineSlug":"toml-validator"} },
    "toml-formatter": { component: EngineWorkspace, props: {"toolId":"toml-formatter","toolName":"TOML Formatter","toolDescription":"Normalize TOML spacing while retaining comments and values","category":"developer","bundle":"developer","engineSlug":"toml-formatter"} },
    "toml-to-json": { component: EngineWorkspace, props: {"toolId":"toml-to-json","toolName":"TOML to JSON","toolDescription":"Convert TOML settings to standard JSON","category":"developer","bundle":"developer","engineSlug":"toml-to-json"} },
    "json-to-toml": { component: EngineWorkspace, props: {"toolId":"json-to-toml","toolName":"JSON to TOML","toolDescription":"Serialize a JSON object as TOML","category":"developer","bundle":"developer","engineSlug":"json-to-toml"} },
    "xpath-tester": { component: EngineWorkspace, props: {"toolId":"xpath-tester","toolName":"XPath Tester","toolDescription":"Evaluate XPath 1.0 expressions against an XML document","category":"developer","bundle":"developer","engineSlug":"xpath-tester"} },
    "sitemap-generator": { component: EngineWorkspace, props: {"toolId":"sitemap-generator","toolName":"XML Sitemap Generator","toolDescription":"Create a sitemap from page URLs and optional metadata","category":"seo","bundle":"developer","engineSlug":"sitemap-generator"} },
    "xml-sitemap-validator": { component: EngineWorkspace, props: {"toolId":"xml-sitemap-validator","toolName":"XML Sitemap Validator","toolDescription":"Check sitemap structure, URL scope and size limits","category":"seo","bundle":"developer","engineSlug":"xml-sitemap-validator"} },
    "heading-hierarchy": { component: EngineWorkspace, props: {"toolId":"heading-hierarchy","toolName":"Heading Hierarchy Checker","toolDescription":"Inspect heading levels and skipped levels in pasted HTML","category":"seo","bundle":"developer","engineSlug":"heading-hierarchy"} },
    "social-meta-validator": { component: EngineWorkspace, props: {"toolId":"social-meta-validator","toolName":"Social Metadata Validator","toolDescription":"Check Open Graph and Twitter metadata in pasted HTML","category":"seo","bundle":"developer","engineSlug":"social-meta-validator"} },
    "breadcrumb-schema-auditor": { component: EngineWorkspace, props: {"toolId":"breadcrumb-schema-auditor","toolName":"Breadcrumb Schema Auditor","toolDescription":"Check BreadcrumbList positions, names and URLs","category":"seo","bundle":"developer","engineSlug":"breadcrumb-schema-auditor"} },
    "resource-hints-generator": { component: EngineWorkspace, props: {"toolId":"resource-hints-generator","toolName":"Resource Hints Generator","toolDescription":"Generate preconnect, preload, prefetch and DNS-prefetch HTML tags","category":"seo","bundle":"developer","engineSlug":"resource-hints-generator"} },
    "llms-txt-generator": { component: EngineWorkspace, props: {"toolId":"llms-txt-generator","toolName":"llms.txt Generator","toolDescription":"Build an llms.txt file with a site summary and page links","category":"seo","bundle":"developer","engineSlug":"llms-txt-generator"} },
    "url-normalizer": { component: EngineWorkspace, props: {"toolId":"url-normalizer","toolName":"URL Normalizer","toolDescription":"Normalize absolute HTTP and HTTPS URLs with the browser URL parser","category":"developer","bundle":"developer","engineSlug":"url-normalizer"} },
    "ulid-generator": { component: EngineWorkspace, props: {"toolId":"ulid-generator","toolName":"ULID Generator","toolDescription":"Generate sortable Crockford Base32 identifiers","category":"developer","bundle":"developer","engineSlug":"ulid-generator"} },
    "robots-txt-generator": { component: EngineWorkspace, props: {"toolId":"robots-txt-generator","toolName":"robots.txt Generator","toolDescription":"Build a robots.txt file with crawler rules and sitemap URLs","category":"seo","bundle":"developer","engineSlug":"robots-txt-generator"} },
    "robots-txt-tester": { component: EngineWorkspace, props: {"toolId":"robots-txt-tester","toolName":"robots.txt Tester","toolDescription":"Test a URL and crawler against pasted robots.txt rules","category":"seo","bundle":"developer","engineSlug":"robots-txt-tester"} },
    "json-ld-builder": { component: EngineWorkspace, props: {"toolId":"json-ld-builder","toolName":"JSON-LD Builder","toolDescription":"Build a Schema.org entity from JSON properties","category":"seo","bundle":"developer","engineSlug":"json-ld-builder"} },
    "json-ld-checker": { component: EngineWorkspace, props: {"toolId":"json-ld-checker","toolName":"JSON-LD Structure Checker","toolDescription":"Inspect JSON-LD entities and common Schema.org fields without fetching contexts","category":"seo","bundle":"developer","engineSlug":"json-ld-checker"} },
    "serp-snippet-preview": { component: EngineWorkspace, props: {"toolId":"serp-snippet-preview","toolName":"Search Snippet Preview","toolDescription":"Preview a title, URL and description with approximate truncation","category":"seo","bundle":"developer","engineSlug":"serp-snippet-preview"} },
    "json-code-generator": { component: EngineWorkspace, props: {"toolId":"json-code-generator","toolName":"JSON to Code Generator","toolDescription":"Generate typed models in ten languages from sample JSON","category":"developer","bundle":"developer","engineSlug":"json-code-generator"} },
    "phone-number-parser": { component: EngineWorkspace, props: {"toolId":"phone-number-parser","toolName":"Phone Number Parser","toolDescription":"Validate and format phone numbers with offline numbering data","category":"developer","bundle":"developer","engineSlug":"phone-number-parser"} },
    "iban-validator": { component: EngineWorkspace, props: {"toolId":"iban-validator","toolName":"IBAN Validator","toolDescription":"Check the IBAN checksum and country-specific format","category":"developer","bundle":"developer","engineSlug":"iban-validator"} },
    "mac-address-parser": { component: EngineWorkspace, props: {"toolId":"mac-address-parser","toolName":"MAC Address Parser","toolDescription":"Normalize MAC addresses and inspect assignment and group flags","category":"developer","bundle":"developer","engineSlug":"mac-address-parser"} },
    "markdown-editor": { component: EngineWorkspace, props: {"toolId":"markdown-editor","toolName":"Markdown Editor","toolDescription":"Write Markdown with a live, sanitized preview","category":"text","bundle":"text","engineSlug":"markdown-editor"} },
    "text-cleaner": { component: EngineWorkspace, props: {"toolId":"text-cleaner","toolName":"Text Cleaner","toolDescription":"Trim, dedupe, sort and clean up messy text","category":"text","bundle":"text","engineSlug":"text-cleaner"} },
    "text-analyzer": { component: EngineWorkspace, props: {"toolId":"text-analyzer","toolName":"Text Analyzer","toolDescription":"Words, sentences, paragraphs, reading time","category":"text","bundle":"text","engineSlug":"text-analyzer"} },
    "character-counter": { component: EngineWorkspace, props: {"toolId":"character-counter","toolName":"Character Counter","toolDescription":"Characters with and without spaces, bytes","category":"text","bundle":"text","engineSlug":"character-counter"} },
    "reading-time": { component: EngineWorkspace, props: {"toolId":"reading-time","toolName":"Reading Time","toolDescription":"Estimate reading and speaking time","category":"text","bundle":"text","engineSlug":"reading-time"} },
    "reverse-lines": { component: EngineWorkspace, props: {"toolId":"reverse-lines","toolName":"Reverse Lines","toolDescription":"Flip the order of lines","category":"text","bundle":"text","engineSlug":"reverse-lines"} },
    "remove-empty-lines": { component: EngineWorkspace, props: {"toolId":"remove-empty-lines","toolName":"Remove Empty Lines","toolDescription":"Delete blank lines","category":"text","bundle":"text","engineSlug":"remove-empty-lines"} },
    "extract-hashtags": { component: EngineWorkspace, props: {"toolId":"extract-hashtags","toolName":"Extract Hashtags","toolDescription":"Collect #hashtags from posts","category":"text","bundle":"text","engineSlug":"extract-hashtags"} },
    "extract-mentions": { component: EngineWorkspace, props: {"toolId":"extract-mentions","toolName":"Extract Mentions","toolDescription":"Collect @mentions from posts","category":"text","bundle":"text","engineSlug":"extract-mentions"} },
    "find-replace": { component: EngineWorkspace, props: {"toolId":"find-replace","toolName":"Find & Replace","toolDescription":"Replace text with plain or regex search","category":"text","bundle":"text","engineSlug":"find-replace"} },
    "line-numbers": { component: EngineWorkspace, props: {"toolId":"line-numbers","toolName":"Line Numbers","toolDescription":"Add or remove line numbers","category":"text","bundle":"text","engineSlug":"line-numbers"} },
    "html-to-markdown": { component: EngineWorkspace, props: {"toolId":"html-to-markdown","toolName":"HTML to Markdown","toolDescription":"Convert HTML (sanitized first) into Markdown","category":"text","bundle":"text","engineSlug":"html-to-markdown"} },
    "markdown-toc": { component: EngineWorkspace, props: {"toolId":"markdown-toc","toolName":"Markdown TOC Generator","toolDescription":"Table of contents with GitHub-style anchors","category":"text","bundle":"text","engineSlug":"markdown-toc"} },
    "markdown-link-extractor": { component: EngineWorkspace, props: {"toolId":"markdown-link-extractor","toolName":"Markdown Link Extractor","toolDescription":"Every link, image and reference in a Markdown file","category":"text","bundle":"text","engineSlug":"markdown-link-extractor"} },
    "markdown-formatter": { component: EngineWorkspace, props: {"toolId":"markdown-formatter","toolName":"Markdown Formatter","toolDescription":"Consistent headings, bullets and spacing","category":"text","bundle":"text","engineSlug":"markdown-formatter"} },
    "duplicate-word-finder": { component: EngineWorkspace, props: {"toolId":"duplicate-word-finder","toolName":"Duplicate Word Finder","toolDescription":"Overused words and accidental doubles like “the the”","category":"text","bundle":"text","engineSlug":"duplicate-word-finder"} },
    "repeated-phrase-finder": { component: EngineWorkspace, props: {"toolId":"repeated-phrase-finder","toolName":"Repeated Phrase Finder","toolDescription":"Phrases you used more than once","category":"text","bundle":"text","engineSlug":"repeated-phrase-finder"} },
    "shuffle-lines": { component: EngineWorkspace, props: {"toolId":"shuffle-lines","toolName":"Shuffle Lines","toolDescription":"Randomize the order of lines","category":"text","bundle":"text","engineSlug":"shuffle-lines"} },
    "trim-whitespace": { component: EngineWorkspace, props: {"toolId":"trim-whitespace","toolName":"Trim Whitespace","toolDescription":"Remove spaces at the start and end of every line","category":"text","bundle":"text","engineSlug":"trim-whitespace"} },
    "remove-extra-spaces": { component: EngineWorkspace, props: {"toolId":"remove-extra-spaces","toolName":"Remove Extra Spaces","toolDescription":"Collapse runs of spaces into one","category":"text","bundle":"text","engineSlug":"remove-extra-spaces"} },
    "strip-html-tags": { component: EngineWorkspace, props: {"toolId":"strip-html-tags","toolName":"Strip HTML Tags","toolDescription":"Plain text from HTML markup","category":"text","bundle":"text","engineSlug":"strip-html-tags"} },
    "smart-quotes": { component: EngineWorkspace, props: {"toolId":"smart-quotes","toolName":"Smart Quotes to Straight","toolDescription":"Replace curly quotes and apostrophes with straight ones","category":"text","bundle":"text","engineSlug":"smart-quotes"} },
    "extract-numbers": { component: EngineWorkspace, props: {"toolId":"extract-numbers","toolName":"Extract Numbers","toolDescription":"Pull every number out of text","category":"text","bundle":"text","engineSlug":"extract-numbers"} },
    "sentence-counter": { component: EngineWorkspace, props: {"toolId":"sentence-counter","toolName":"Sentence Counter","toolDescription":"Sentences, average length and readability","category":"text","bundle":"text","engineSlug":"sentence-counter"} },
    "paragraph-counter": { component: EngineWorkspace, props: {"toolId":"paragraph-counter","toolName":"Paragraph Counter","toolDescription":"How many paragraphs, words per paragraph","category":"text","bundle":"text","engineSlug":"paragraph-counter"} },
    "line-counter": { component: EngineWorkspace, props: {"toolId":"line-counter","toolName":"Line Counter","toolDescription":"Lines, blank lines and the longest line","category":"text","bundle":"text","engineSlug":"line-counter"} },
    "markdown-diff": { component: EngineWorkspace, props: {"toolId":"markdown-diff","toolName":"Markdown Diff","toolDescription":"Compare two Markdown documents line by line","category":"text","bundle":"text","engineSlug":"markdown-diff"} },
    "bold-text-generator": { component: EngineWorkspace, props: {"toolId":"bold-text-generator","toolName":"Bold Text Generator","toolDescription":"𝐁𝐨𝐥𝐝 Unicode text for posts and bios","category":"text","bundle":"text","engineSlug":"bold-text-generator"} },
    "italic-text-generator": { component: EngineWorkspace, props: {"toolId":"italic-text-generator","toolName":"Italic Text Generator","toolDescription":"𝘐𝘵𝘢𝘭𝘪𝘤 Unicode text that pastes anywhere","category":"text","bundle":"text","engineSlug":"italic-text-generator"} },
    "cursive-text-generator": { component: EngineWorkspace, props: {"toolId":"cursive-text-generator","toolName":"Cursive Text Generator","toolDescription":"𝒮𝒸𝓇𝒾𝓅𝓉 and cursive Unicode letters","category":"text","bundle":"text","engineSlug":"cursive-text-generator"} },
    "strikethrough-text": { component: EngineWorkspace, props: {"toolId":"strikethrough-text","toolName":"Strikethrough Text","toolDescription":"S̶t̶r̶i̶k̶e̶ through text with combining marks","category":"text","bundle":"text","engineSlug":"strikethrough-text"} },
    "upside-down-text": { component: EngineWorkspace, props: {"toolId":"upside-down-text","toolName":"Upside Down Text","toolDescription":"Flip text upside down (ʇxǝʇ uʍop ǝpısdn)","category":"text","bundle":"text","engineSlug":"upside-down-text"} },
    "small-caps-text": { component: EngineWorkspace, props: {"toolId":"small-caps-text","toolName":"Small Caps Text","toolDescription":"sᴍᴀʟʟ ᴄᴀᴘs Unicode text","category":"text","bundle":"text","engineSlug":"small-caps-text"} },
    "bubble-text": { component: EngineWorkspace, props: {"toolId":"bubble-text","toolName":"Bubble Text","toolDescription":"Ⓒⓘⓡⓒⓛⓔⓓ and squared letters","category":"text","bundle":"text","engineSlug":"bubble-text"} },
    "fancy-to-plain-text": { component: EngineWorkspace, props: {"toolId":"fancy-to-plain-text","toolName":"Fancy Text to Plain Text","toolDescription":"Turn Unicode-styled text back into normal letters","category":"text","bundle":"text","engineSlug":"fancy-to-plain-text"} },
    "encrypt-text": { component: EngineWorkspace, props: {"toolId":"encrypt-text","toolName":"Encrypt Text","toolDescription":"Turn a message into password-protected Base64","category":"security","bundle":"filesSecurity","engineSlug":"encrypt-text"} },
    "decrypt-text": { component: EngineWorkspace, props: {"toolId":"decrypt-text","toolName":"Decrypt Text","toolDescription":"Read a message encrypted with Encrypt Text","category":"security","bundle":"filesSecurity","engineSlug":"decrypt-text"} },
    "subtitle-time-shifter": { component: EngineWorkspace, props: {"toolId":"subtitle-time-shifter","toolName":"Subtitle Time Shifter","toolDescription":"Shift SRT or WebVTT subtitle cues forward or backward","category":"text","bundle":"text","engineSlug":"subtitle-time-shifter"} },
    "subtitle-to-text": { component: EngineWorkspace, props: {"toolId":"subtitle-to-text","toolName":"Subtitles to Text","toolDescription":"Extract plain captions from SRT or WebVTT files","category":"text","bundle":"text","engineSlug":"subtitle-to-text"} },
    "subtitle-fps-retime": { component: EngineWorkspace, props: {"toolId":"subtitle-fps-retime","toolName":"Subtitle Frame Rate Retime","toolDescription":"Scale subtitle timestamps from one frame rate to another","category":"text","bundle":"text","engineSlug":"subtitle-fps-retime"} },
    "readability-score": { component: EngineWorkspace, props: {"toolId":"readability-score","toolName":"Readability Score","toolDescription":"Estimate four standard readability scores for English prose","category":"text","bundle":"text","engineSlug":"readability-score"} },
    "svg-viewer": { component: EngineWorkspace, props: {"toolId":"svg-viewer","toolName":"SVG Viewer","toolDescription":"Preview and inspect SVG safely","category":"design","bundle":"visual","engineSlug":"svg-tools"} },
    "type-scale": { component: EngineWorkspace, props: {"toolId":"type-scale","toolName":"Type Scale","toolDescription":"Modular typographic scale as CSS","category":"design","bundle":"design","engineSlug":"type-scale"} },
    "font-pairing": { component: EngineWorkspace, props: {"toolId":"font-pairing","toolName":"Font Pairing","toolDescription":"Try heading and body font combinations","category":"design","bundle":"visual","engineSlug":"font-pairing"} },
    "font-inspector": { component: EngineWorkspace, props: {"toolId":"font-inspector","toolName":"Font Preview","toolDescription":"Preview local font files and type specimens","category":"design","bundle":"visual","engineSlug":"font-inspector"} },
    "svg-optimizer": { component: EngineWorkspace, props: {"toolId":"svg-optimizer","toolName":"SVG Optimizer","toolDescription":"Minify SVG and strip editor metadata","category":"design","bundle":"visual","engineSlug":"svg-optimizer"} },
    "svg-inspector": { component: EngineWorkspace, props: {"toolId":"svg-inspector","toolName":"SVG Inspector","toolDescription":"viewBox, dimensions, elements and safety report","category":"design","bundle":"visual","engineSlug":"svg-inspector"} },
    "spacing-calculator": { component: EngineWorkspace, props: {"toolId":"spacing-calculator","toolName":"Spacing Calculator","toolDescription":"px ⇄ rem and spacing scales as CSS tokens","category":"design","bundle":"design","engineSlug":"spacing-calculator"} },
    "text-shadow-generator": { component: EngineWorkspace, props: {"toolId":"text-shadow-generator","toolName":"Text Shadow Generator","toolDescription":"Layered, 3D and neo-brutal text shadows","category":"design","bundle":"design","engineSlug":"text-shadow-generator"} },
    "neumorphism-generator": { component: EngineWorkspace, props: {"toolId":"neumorphism-generator","toolName":"Neumorphism Generator","toolDescription":"Soft UI surfaces: flat, concave, convex, pressed","category":"design","bundle":"design","engineSlug":"neumorphism-generator"} },
    "neo-brutalism-generator": { component: EngineWorkspace, props: {"toolId":"neo-brutalism-generator","toolName":"Neo-Brutalism Generator","toolDescription":"Thick borders, hard shadows and tactile states","category":"design","bundle":"design","engineSlug":"neo-brutalism-generator"} },
    "css-button-generator": { component: EngineWorkspace, props: {"toolId":"css-button-generator","toolName":"CSS Button Generator","toolDescription":"Solid, outline, soft and neo-brutal buttons with hover states","category":"design","bundle":"design","engineSlug":"css-button-generator"} },
    "css-blob-generator": { component: EngineWorkspace, props: {"toolId":"css-blob-generator","toolName":"CSS Blob Generator","toolDescription":"Organic blob shapes with pure border-radius","category":"design","bundle":"design","engineSlug":"css-blob-generator"} },
    "css-noise-generator": { component: EngineWorkspace, props: {"toolId":"css-noise-generator","toolName":"CSS Noise Generator","toolDescription":"Grain texture as a tiny inline SVG","category":"design","bundle":"visual","engineSlug":"css-noise-generator"} },
    "responsive-font-calculator": { component: EngineWorkspace, props: {"toolId":"responsive-font-calculator","toolName":"Responsive Font Calculator","toolDescription":"Font size that scales with the viewport, as clamp()","category":"design","bundle":"design","engineSlug":"responsive-font-calculator"} },
    "aspect-ratio": { component: EngineWorkspace, props: {"toolId":"aspect-ratio","toolName":"Aspect Ratio Calculator","toolDescription":"Calculate and scale dimensions by ratio","category":"utilities","bundle":"calculators","engineSlug":"aspect-ratio"} },
    "dpi-calculator": { component: EngineWorkspace, props: {"toolId":"dpi-calculator","toolName":"DPI & Print Size","toolDescription":"Pixels, inches and DPI for printing","category":"utilities","bundle":"calculators","engineSlug":"dpi-calculator"} },
    "css-filter-generator": { component: EngineWorkspace, props: {"toolId":"css-filter-generator","toolName":"CSS Filter Generator","toolDescription":"Preview CSS color and blur filters and download the generated stylesheet","category":"design","bundle":"design","engineSlug":"css-filter-generator"} },
    "css-gradient-text-generator": { component: EngineWorkspace, props: {"toolId":"css-gradient-text-generator","toolName":"CSS Gradient Text Generator","toolDescription":"Preview gradient text and export CSS with a solid-color fallback","category":"design","bundle":"design","engineSlug":"css-gradient-text-generator"} },
    "3d-model-viewer": { component: ModelWorkspace, props: {} },
    "mermaid-diagram-editor": { component: EngineWorkspace, props: {"toolId":"mermaid-diagram-editor","toolName":"Mermaid Diagram Editor","toolDescription":"Render Mermaid flowcharts and other supported diagrams and export SVG or PNG","category":"design","bundle":"design","engineSlug":"mermaid-diagram-editor"} },
    "sequence-diagram-generator": { component: EngineWorkspace, props: {"toolId":"sequence-diagram-generator","toolName":"Sequence Diagram Generator","toolDescription":"Render Mermaid sequence interactions and export SVG or PNG","category":"design","bundle":"design","engineSlug":"sequence-diagram-generator"} },
    "flexbox-generator": { component: EngineWorkspace, props: {"toolId":"flexbox-generator","toolName":"CSS Flexbox Generator","toolDescription":"Preview and generate CSS for a flex layout","category":"design","bundle":"design","engineSlug":"flexbox-generator"} },
    "css-grid-generator": { component: EngineWorkspace, props: {"toolId":"css-grid-generator","toolName":"CSS Grid Generator","toolDescription":"Preview and generate CSS for a grid layout","category":"design","bundle":"design","engineSlug":"css-grid-generator"} },
    "css-clip-path-generator": { component: EngineWorkspace, props: {"toolId":"css-clip-path-generator","toolName":"CSS Clip Path Generator","toolDescription":"Generate polygon, circle, ellipse or inset clip paths","category":"design","bundle":"design","engineSlug":"css-clip-path-generator"} },
    "file-inspector": { component: JellyFileInspectorTool, props: {} },
    "zip-studio": { component: JellyZipStudioTool, props: {} },
    "zip-create": { component: EngineWorkspace, props: {"toolId":"zip-create","toolName":"ZIP Creator","toolDescription":"Bundle files and folders into a ZIP","category":"files","bundle":"filesSecurity","engineSlug":"zip-create"} },
    "file-type-detector": { component: EngineWorkspace, props: {"toolId":"file-type-detector","toolName":"File Type Detector","toolDescription":"Identify a file by its contents, not its name","category":"files","bundle":"filesSecurity","engineSlug":"file-type-detector"} },
    "file-size-analyzer": { component: EngineWorkspace, props: {"toolId":"file-size-analyzer","toolName":"File Size Analyzer","toolDescription":"See what takes up space in a folder","category":"files","bundle":"filesSecurity","engineSlug":"file-size-analyzer"} },
    "batch-rename": { component: EngineWorkspace, props: {"toolId":"batch-rename","toolName":"Batch Rename","toolDescription":"Rename many files with patterns, then download as ZIP","category":"files","bundle":"filesSecurity","engineSlug":"batch-rename"} },
    "duplicate-files": { component: EngineWorkspace, props: {"toolId":"duplicate-files","toolName":"Duplicate File Finder","toolDescription":"Find identical files by content hash","category":"files","bundle":"filesSecurity","engineSlug":"duplicate-files"} },
    "file-compare": { component: EngineWorkspace, props: {"toolId":"file-compare","toolName":"File Compare","toolDescription":"Check whether two files are byte-for-byte identical","category":"files","bundle":"filesSecurity","engineSlug":"file-compare"} },
    "folder-inspector": { component: EngineWorkspace, props: {"toolId":"folder-inspector","toolName":"Folder Overview","toolDescription":"Count files by type across a dropped folder","category":"files","bundle":"filesSecurity","engineSlug":"folder-inspector"} },
    "encrypt-file": { component: EngineWorkspace, props: {"toolId":"encrypt-file","toolName":"Encrypt File","toolDescription":"Lock any file with a password (AES-256-GCM)","category":"security","bundle":"filesSecurity","engineSlug":"encrypt-file"} },
    "decrypt-file": { component: EngineWorkspace, props: {"toolId":"decrypt-file","toolName":"Decrypt File","toolDescription":"Open a .enc file encrypted with Encrypt File","category":"security","bundle":"filesSecurity","engineSlug":"decrypt-file"} },
    "unit-converter": { component: EngineWorkspace, props: {"toolId":"unit-converter","toolName":"Unit Converter","toolDescription":"Length, mass, temperature, data, speed and more","category":"utilities","bundle":"calculators","engineSlug":"unit-converter"} },
    "percentage-change": { component: EngineWorkspace, props: {"toolId":"percentage-change","toolName":"Percentage Change","toolDescription":"Increase or decrease between two values","category":"calculators","bundle":"calculators","engineSlug":"percentage-change"} },
    "ratio-calculator": { component: EngineWorkspace, props: {"toolId":"ratio-calculator","toolName":"Ratio Calculator","toolDescription":"Simplify ratios and solve a : b = c : x","category":"calculators","bundle":"calculators","engineSlug":"ratio-calculator"} },
    "time-calculator": { component: EngineWorkspace, props: {"toolId":"time-calculator","toolName":"Time Calculator","toolDescription":"Add and subtract hours, minutes and seconds","category":"calculators","bundle":"calculators","engineSlug":"time-calculator"} },
    "resolution-calculator": { component: EngineWorkspace, props: {"toolId":"resolution-calculator","toolName":"Resolution Calculator","toolDescription":"Megapixels, aspect ratio and pixel density","category":"utilities","bundle":"calculators","engineSlug":"resolution-calculator"} },
    "scientific-calculator": { component: EngineWorkspace, props: {"toolId":"scientific-calculator","toolName":"Scientific Calculator","toolDescription":"Trigonometry, logs, powers, factorials and history","category":"calculators","bundle":"calculators","engineSlug":"scientific-calculator"} },
    "simple-interest": { component: EngineWorkspace, props: {"toolId":"simple-interest","toolName":"Simple Interest","toolDescription":"Interest on a principal without compounding","category":"calculators","bundle":"calculators","engineSlug":"simple-interest"} },
    "rule-of-72": { component: EngineWorkspace, props: {"toolId":"rule-of-72","toolName":"Rule of 72","toolDescription":"Years for an investment to double","category":"calculators","bundle":"calculators","engineSlug":"rule-of-72"} },
    "unit-price": { component: EngineWorkspace, props: {"toolId":"unit-price","toolName":"Unit Price Comparison","toolDescription":"Which pack is better value per gram, ml or piece","category":"calculators","bundle":"calculators","engineSlug":"unit-price"} },
    "vat-calculator": { component: EngineWorkspace, props: {"toolId":"vat-calculator","toolName":"VAT / GST / Sales Tax","toolDescription":"Add or remove tax from a price","category":"calculators","bundle":"calculators","engineSlug":"vat-calculator"} },
    "weighted-average": { component: EngineWorkspace, props: {"toolId":"weighted-average","toolName":"Weighted Average","toolDescription":"Average where each value has a weight","category":"calculators","bundle":"calculators","engineSlug":"weighted-average"} },
    "prime-checker": { component: EngineWorkspace, props: {"toolId":"prime-checker","toolName":"Prime Number Checker","toolDescription":"Is it prime? Prime factorization and the next prime","category":"calculators","bundle":"calculators","engineSlug":"prime-checker"} },
    "gcd-lcm": { component: EngineWorkspace, props: {"toolId":"gcd-lcm","toolName":"GCD & LCM Calculator","toolDescription":"Greatest common divisor and least common multiple","category":"calculators","bundle":"calculators","engineSlug":"gcd-lcm"} },
    "factorial-calculator": { component: EngineWorkspace, props: {"toolId":"factorial-calculator","toolName":"Factorial Calculator","toolDescription":"Exact n! for large numbers","category":"calculators","bundle":"calculators","engineSlug":"factorial-calculator"} },
    "exponent-calculator": { component: EngineWorkspace, props: {"toolId":"exponent-calculator","toolName":"Exponent & Root Calculator","toolDescription":"Powers and nth roots","category":"calculators","bundle":"calculators","engineSlug":"exponent-calculator"} },
    "logarithm-calculator": { component: EngineWorkspace, props: {"toolId":"logarithm-calculator","toolName":"Logarithm Calculator","toolDescription":"log in any base, ln and log₂","category":"calculators","bundle":"calculators","engineSlug":"logarithm-calculator"} },
    "modulo-calculator": { component: EngineWorkspace, props: {"toolId":"modulo-calculator","toolName":"Modulo Calculator","toolDescription":"Modulo vs. remainder, and the integer quotient","category":"calculators","bundle":"calculators","engineSlug":"modulo-calculator"} },
    "quadratic-solver": { component: EngineWorkspace, props: {"toolId":"quadratic-solver","toolName":"Quadratic Equation Solver","toolDescription":"Real and complex roots of ax² + bx + c","category":"calculators","bundle":"calculators","engineSlug":"quadratic-solver"} },
    "fraction-calculator": { component: EngineWorkspace, props: {"toolId":"fraction-calculator","toolName":"Fraction Calculator","toolDescription":"Add, subtract, multiply and divide fractions","category":"calculators","bundle":"calculators","engineSlug":"fraction-calculator"} },
    "split-bill": { component: EngineWorkspace, props: {"toolId":"split-bill","toolName":"Split Bill Calculator","toolDescription":"Split a bill and tip between people","category":"calculators","bundle":"calculators","engineSlug":"split-bill"} },
    "world-clock": { component: EngineWorkspace, props: {"toolId":"world-clock","toolName":"World Clock","toolDescription":"Current time across cities and time zones","category":"utilities","bundle":"calculators","engineSlug":"world-clock"} },
    "wifi-qr": { component: EngineWorkspace, props: {"toolId":"wifi-qr","toolName":"Wi-Fi QR Code","toolDescription":"Let guests join your Wi-Fi by scanning","category":"utilities","bundle":"calculators","engineSlug":"wifi-qr"} },
    "vcard-qr": { component: EngineWorkspace, props: {"toolId":"vcard-qr","toolName":"Contact QR Code (vCard)","toolDescription":"A scannable business card","category":"utilities","bundle":"calculators","engineSlug":"vcard-qr"} },
    "barcode-generator": { component: EngineWorkspace, props: {"toolId":"barcode-generator","toolName":"Barcode Generator","toolDescription":"Generate Code 128, EAN-13, UPC-A, EAN-8, and Code 39 barcodes as downloadable SVG or PNG.","category":"utilities","bundle":"calculators","engineSlug":"barcode-generator"} },
    "ean-barcode": { component: EngineWorkspace, props: {"toolId":"ean-barcode","toolName":"EAN-13 Barcode","toolDescription":"Create EAN-13 and EAN-8 retail barcodes with automatic check digit as SVG or PNG.","category":"utilities","bundle":"calculators","engineSlug":"ean-barcode"} },
    "upc-barcode": { component: EngineWorkspace, props: {"toolId":"upc-barcode","toolName":"UPC-A Barcode","toolDescription":"Create UPC-A US/Canada retail barcodes locally as crisp SVG or PNG files.","category":"utilities","bundle":"calculators","engineSlug":"upc-barcode"} },
    "week-number": { component: EngineWorkspace, props: {"toolId":"week-number","toolName":"Week Number","toolDescription":"ISO week number, day of year and week date ranges","category":"calculators","bundle":"calculators","engineSlug":"week-number"} },
    "iso-8601-formatter": { component: EngineWorkspace, props: {"toolId":"iso-8601-formatter","toolName":"ISO 8601 Formatter","toolDescription":"A date in ISO 8601, RFC 2822, Unix and more","category":"utilities","bundle":"calculators","engineSlug":"iso-8601-formatter"} },
    "relative-time": { component: EngineWorkspace, props: {"toolId":"relative-time","toolName":"Relative Time","toolDescription":"“3 days ago” or “in 2 hours” for any date","category":"utilities","bundle":"calculators","engineSlug":"relative-time"} },
    "countdown-timer": { component: EngineWorkspace, props: {"toolId":"countdown-timer","toolName":"Countdown","toolDescription":"Live countdown to (or time since) any date","category":"utilities","bundle":"calculators","engineSlug":"countdown-timer"} },
    "duration-calculator": { component: EngineWorkspace, props: {"toolId":"duration-calculator","toolName":"Duration Calculator","toolDescription":"Add durations like 1h 30m + 2:20:00, convert to ISO 8601","category":"calculators","bundle":"calculators","engineSlug":"duration-calculator"} },
    "add-days": { component: EngineWorkspace, props: {"toolId":"add-days","toolName":"Add / Subtract Days","toolDescription":"The date N days before or after another","category":"calculators","bundle":"calculators","engineSlug":"add-days"} },
    "random-number": { component: EngineWorkspace, props: {"toolId":"random-number","toolName":"Random Number Generator","toolDescription":"Secure random numbers in any range, unique or sorted","category":"utilities","bundle":"calculators","engineSlug":"random-number"} },
    "random-color": { component: EngineWorkspace, props: {"toolId":"random-color","toolName":"Random Color Generator","toolDescription":"Random colors with HEX, RGB and HSL","category":"utilities","bundle":"calculators","engineSlug":"random-color"} },
    "random-picker": { component: EngineWorkspace, props: {"toolId":"random-picker","toolName":"Random Picker","toolDescription":"Pick winners or shuffle a list fairly","category":"utilities","bundle":"calculators","engineSlug":"random-picker"} },
    "dice-roller": { component: EngineWorkspace, props: {"toolId":"dice-roller","toolName":"Dice Roller & Coin Flip","toolDescription":"Roll any dice (d4–d100) or flip a coin","category":"utilities","bundle":"calculators","engineSlug":"dice-roller"} },
    "amount-in-words": { component: EngineWorkspace, props: {"toolId":"amount-in-words","toolName":"Amount in Words (Cheque Writer)","toolDescription":"Money amounts written out for cheques and invoices","category":"utilities","bundle":"calculators","engineSlug":"amount-in-words"} },
    "stopwatch": { component: EngineWorkspace, props: {"toolId":"stopwatch","toolName":"Stopwatch","toolDescription":"Precise stopwatch with lap times","category":"utilities","bundle":"calculators","engineSlug":"stopwatch"} },
    "timer": { component: EngineWorkspace, props: {"toolId":"timer","toolName":"Countdown Timer","toolDescription":"Minutes-and-seconds timer with an alarm","category":"utilities","bundle":"calculators","engineSlug":"timer"} },
    "electricity-cost-calculator": { component: EngineWorkspace, props: {"toolId":"electricity-cost-calculator","toolName":"Electricity Cost Calculator","toolDescription":"Running cost of a device per day, month and year","category":"calculators","bundle":"calculators","engineSlug":"electricity-cost-calculator"} },
    "pace-calculator": { component: EngineWorkspace, props: {"toolId":"pace-calculator","toolName":"Running Pace Calculator","toolDescription":"Pace, speed and race-time predictions","category":"calculators","bundle":"calculators","engineSlug":"pace-calculator"} },
    "tone-generator": { component: EngineWorkspace, props: {"toolId":"tone-generator","toolName":"Tone Generator","toolDescription":"Sine, square, saw and triangle tones at any frequency","category":"audio","bundle":"visual","engineSlug":"tone-generator"} },
    "noise-generator": { component: EngineWorkspace, props: {"toolId":"noise-generator","toolName":"White / Pink / Brown Noise","toolDescription":"Noise for focus, sleep or acoustic testing","category":"audio","bundle":"visual","engineSlug":"noise-generator"} },
    "metronome": { component: EngineWorkspace, props: {"toolId":"metronome","toolName":"Metronome","toolDescription":"Accurate clicks with accents, 30–260 BPM","category":"audio","bundle":"visual","engineSlug":"metronome"} },
    "time-unit-converter": { component: EngineWorkspace, props: {"toolId":"time-unit-converter","toolName":"Time Unit Converter","toolDescription":"Convert nanoseconds through centuries using Gregorian averages for calendar units","category":"utilities","bundle":"calculators","engineSlug":"time-unit-converter"} },
    "fuel-economy-converter": { component: EngineWorkspace, props: {"toolId":"fuel-economy-converter","toolName":"Fuel Economy Converter","toolDescription":"Convert US MPG, imperial MPG, liters per 100 km and other fuel economy units","category":"utilities","bundle":"calculators","engineSlug":"fuel-economy-converter"} },
    "grade-calculator": { component: EngineWorkspace, props: {"toolId":"grade-calculator","toolName":"Weighted Grade Calculator","toolDescription":"Calculate a grade from assignment scores and relative weights","category":"calculators","bundle":"calculators","engineSlug":"grade-calculator"} },
    "random-team-maker": { component: EngineWorkspace, props: {"toolId":"random-team-maker","toolName":"Random Team Maker","toolDescription":"Shuffle participants into teams with balanced sizes","category":"utilities","bundle":"calculators","engineSlug":"random-team-maker"} },
    "receipt-generator": { component: EngineWorkspace, props: {"toolId":"receipt-generator","toolName":"Receipt Generator","toolDescription":"Payment receipts as printable PDFs","category":"business","bundle":"calculators","engineSlug":"receipt-generator"} },
    "quote-generator": { component: EngineWorkspace, props: {"toolId":"quote-generator","toolName":"Quote / Estimate Generator","toolDescription":"Price quotes with validity dates","category":"business","bundle":"calculators","engineSlug":"quote-generator"} },
    "bill-generator": { component: EngineWorkspace, props: {"toolId":"bill-generator","toolName":"Simple Bill Generator","toolDescription":"A quick bill for a customer","category":"business","bundle":"calculators","engineSlug":"bill-generator"} },
    "expense-report": { component: EngineWorkspace, props: {"toolId":"expense-report","toolName":"Expense Report","toolDescription":"Itemized expenses for reimbursement","category":"business","bundle":"calculators","engineSlug":"expense-report"} },
    "packing-slip": { component: EngineWorkspace, props: {"toolId":"packing-slip","toolName":"Packing Slip","toolDescription":"Shipment contents without prices","category":"business","bundle":"calculators","engineSlug":"packing-slip"} },
    "markup-calculator": { component: EngineWorkspace, props: {"toolId":"markup-calculator","toolName":"Markup Calculator","toolDescription":"Selling price from cost and markup","category":"business","bundle":"calculators","engineSlug":"markup-calculator"} },
    "revenue-calculator": { component: EngineWorkspace, props: {"toolId":"revenue-calculator","toolName":"Revenue Calculator","toolDescription":"Revenue now and projected with monthly growth","category":"business","bundle":"calculators","engineSlug":"revenue-calculator"} },
    "commission-calculator": { component: EngineWorkspace, props: {"toolId":"commission-calculator","toolName":"Commission Calculator","toolDescription":"Sales commission and total earnings","category":"business","bundle":"calculators","engineSlug":"commission-calculator"} },
    "roas-calculator": { component: EngineWorkspace, props: {"toolId":"roas-calculator","toolName":"ROAS Calculator","toolDescription":"Return on ad spend","category":"business","bundle":"calculators","engineSlug":"roas-calculator"} },
    "conversion-rate": { component: EngineWorkspace, props: {"toolId":"conversion-rate","toolName":"Conversion Rate Calculator","toolDescription":"Conversions as a share of visitors","category":"business","bundle":"calculators","engineSlug":"conversion-rate"} },
    "ctr-calculator": { component: EngineWorkspace, props: {"toolId":"ctr-calculator","toolName":"CTR Calculator","toolDescription":"Click-through rate from impressions and clicks","category":"business","bundle":"calculators","engineSlug":"ctr-calculator"} },
    "cpc-calculator": { component: EngineWorkspace, props: {"toolId":"cpc-calculator","toolName":"CPC Calculator","toolDescription":"Cost per click","category":"business","bundle":"calculators","engineSlug":"cpc-calculator"} },
    "invoice-hours": { component: EngineWorkspace, props: {"toolId":"invoice-hours","toolName":"Timesheet to Invoice","toolDescription":"Turn hours × rate into an invoice","category":"business","bundle":"calculators","engineSlug":"invoice-hours"} },
    "purchase-order": { component: EngineWorkspace, props: {"toolId":"purchase-order","toolName":"Purchase Order Generator","toolDescription":"Purchase orders to send to suppliers","category":"business","bundle":"calculators","engineSlug":"purchase-order"} },
    "proforma-invoice": { component: EngineWorkspace, props: {"toolId":"proforma-invoice","toolName":"Proforma Invoice","toolDescription":"A preliminary invoice for quotes and customs","category":"business","bundle":"calculators","engineSlug":"proforma-invoice"} },
    "credit-note": { component: EngineWorkspace, props: {"toolId":"credit-note","toolName":"Credit Note","toolDescription":"Credit notes for refunds and invoice corrections","category":"business","bundle":"calculators","engineSlug":"credit-note"} },
    "meeting-cost-calculator": { component: EngineWorkspace, props: {"toolId":"meeting-cost-calculator","toolName":"Meeting Cost Calculator","toolDescription":"Estimate meeting cost from duration, rate and number of participants","category":"business","bundle":"calculators","engineSlug":"meeting-cost-calculator"} },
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
    "audio-inspector": { component: EngineWorkspace, props: {"toolId":"audio-inspector","toolName":"Audio Inspector","toolDescription":"Format, duration, sample rate, tags and waveform","category":"audio","bundle":"visual","engineSlug":"audio-inspector"} },
    "audio-trimmer": { component: EngineWorkspace, props: {"toolId":"audio-trimmer","toolName":"Audio Trimmer","toolDescription":"Cut a section of audio and save it as WAV","category":"audio","bundle":"visual","engineSlug":"audio-trimmer"} },
    "video-frames": { component: EngineWorkspace, props: {"toolId":"video-frames","toolName":"Video Frame Extractor","toolDescription":"Save frames at any time or interval as images","category":"video","bundle":"visual","engineSlug":"video-frames"} },
    "video-trim": { component: EngineWorkspace, props: {"toolId":"video-trim","toolName":"Trim Video","toolDescription":"Cut a clip out of a video and save it (re-encoded in real time)","category":"video","bundle":"visual","engineSlug":"video-trim"} },
    "audio-waveform": { component: EngineWorkspace, props: {"toolId":"audio-waveform","toolName":"Waveform Viewer","toolDescription":"Render a waveform image for any audio file","category":"audio","bundle":"visual","engineSlug":"audio-waveform"} },
    "video-inspector": { component: EngineWorkspace, props: {"toolId":"video-inspector","toolName":"Video Metadata","toolDescription":"Duration, resolution and frame preview","category":"video","bundle":"visual","engineSlug":"video-inspector"} },
    "video-thumbnails": { component: EngineWorkspace, props: {"toolId":"video-thumbnails","toolName":"Video Thumbnails","toolDescription":"A grid of evenly spaced thumbnails from a video","category":"video","bundle":"visual","engineSlug":"video-thumbnails"} },
    "video-to-gif": { component: EngineWorkspace, props: {"toolId":"video-to-gif","toolName":"Video to GIF","toolDescription":"Turn a short clip into an animated GIF","category":"video","bundle":"visual","engineSlug":"video-to-gif"} },
    "audio-spectrogram": { component: EngineWorkspace, props: {"toolId":"audio-spectrogram","toolName":"Audio Spectrogram","toolDescription":"See frequencies over time; find the dominant pitch","category":"audio","bundle":"visual","engineSlug":"audio-spectrogram"} },
    "extract-audio": { component: EngineWorkspace, props: {"toolId":"extract-audio","toolName":"Extract Audio from Video","toolDescription":"Save a video’s soundtrack as WAV (trim and fade optional)","category":"audio","bundle":"visual","engineSlug":"extract-audio"} },
    "audio-volume": { component: EngineWorkspace, props: {"toolId":"audio-volume","toolName":"Change Audio Volume","toolDescription":"Make audio louder or quieter, with fades","category":"audio","bundle":"visual","engineSlug":"audio-volume"} },
    "audio-fade": { component: EngineWorkspace, props: {"toolId":"audio-fade","toolName":"Audio Fade In / Out","toolDescription":"Add smooth fades to a clip","category":"audio","bundle":"visual","engineSlug":"audio-fade"} },
    "video-crop": { component: EngineWorkspace, props: {"toolId":"video-crop","toolName":"Crop Video","toolDescription":"Crop to 1:1, 9:16, 4:5 or 16:9","category":"video","bundle":"visual","engineSlug":"video-crop"} },
    "video-compress": { component: EngineWorkspace, props: {"toolId":"video-compress","toolName":"Compress Video","toolDescription":"Smaller video by lowering resolution and bitrate","category":"video","bundle":"visual","engineSlug":"video-compress"} },
    "video-resize": { component: EngineWorkspace, props: {"toolId":"video-resize","toolName":"Resize Video","toolDescription":"Scale a video down to any size","category":"video","bundle":"visual","engineSlug":"video-resize"} },
    "mute-video": { component: EngineWorkspace, props: {"toolId":"mute-video","toolName":"Remove Audio from Video","toolDescription":"A silent copy of your video","category":"video","bundle":"visual","engineSlug":"mute-video"} },
    "screen-recorder": { component: EngineWorkspace, props: {"toolId":"screen-recorder","toolName":"Screen Recorder","toolDescription":"Record your screen, a window or a tab, with mic and system audio","category":"video","bundle":"visual","engineSlug":"screen-recorder"} },
    "webcam-recorder": { component: EngineWorkspace, props: {"toolId":"webcam-recorder","toolName":"Webcam Recorder","toolDescription":"Record video from your camera and microphone","category":"video","bundle":"visual","engineSlug":"webcam-recorder"} },
    "voice-recorder": { component: EngineWorkspace, props: {"toolId":"voice-recorder","toolName":"Voice Recorder","toolDescription":"Record audio from your microphone, save as WebM/M4A or WAV","category":"audio","bundle":"visual","engineSlug":"voice-recorder"} },
    "audio-speed": { component: EngineWorkspace, props: {"toolId":"audio-speed","toolName":"Change Audio Speed","toolDescription":"Speed up or slow down audio (pitch follows, like a tape)","category":"audio","bundle":"visual","engineSlug":"audio-speed"} },
    "audio-tempo": { component: EngineWorkspace, props: {"toolId":"audio-tempo","toolName":"Change Tempo (Keep Pitch)","toolDescription":"Faster or slower audio without the chipmunk effect","category":"audio","bundle":"visual","engineSlug":"audio-tempo"} },
    "audio-pitch": { component: EngineWorkspace, props: {"toolId":"audio-pitch","toolName":"Pitch Shifter","toolDescription":"Shift pitch up or down in semitones, keeping the length","category":"audio","bundle":"visual","engineSlug":"audio-pitch"} },
    "reverse-audio": { component: EngineWorkspace, props: {"toolId":"reverse-audio","toolName":"Reverse Audio","toolDescription":"Play a recording backwards","category":"audio","bundle":"visual","engineSlug":"reverse-audio"} },
    "normalize-audio": { component: EngineWorkspace, props: {"toolId":"normalize-audio","toolName":"Normalize Audio","toolDescription":"Raise the level so the loudest peak hits a target","category":"audio","bundle":"visual","engineSlug":"normalize-audio"} },
    "remove-silence": { component: EngineWorkspace, props: {"toolId":"remove-silence","toolName":"Remove Silence","toolDescription":"Cut long pauses and trim silent starts and ends","category":"audio","bundle":"visual","engineSlug":"remove-silence"} },
    "stereo-to-mono": { component: EngineWorkspace, props: {"toolId":"stereo-to-mono","toolName":"Stereo ↔ Mono","toolDescription":"Mix to mono, duplicate to stereo, swap or extract channels","category":"audio","bundle":"visual","engineSlug":"stereo-to-mono"} },
    "audio-converter": { component: EngineWorkspace, props: {"toolId":"audio-converter","toolName":"Audio to WAV Converter","toolDescription":"Convert MP3, M4A, Ogg, FLAC or video audio to WAV (16/24/32-bit, any sample rate)","category":"audio","bundle":"visual","engineSlug":"audio-converter"} },
    "frequency-sweep": { component: EngineWorkspace, props: {"toolId":"frequency-sweep","toolName":"Frequency Sweep","toolDescription":"A tone gliding from low to high, test speakers and hearing","category":"audio","bundle":"visual","engineSlug":"frequency-sweep"} },
    "binaural-beats": { component: EngineWorkspace, props: {"toolId":"binaural-beats","toolName":"Binaural Beats","toolDescription":"Slightly different tones in each ear (headphones)","category":"audio","bundle":"visual","engineSlug":"binaural-beats"} },
    "dtmf-generator": { component: EngineWorkspace, props: {"toolId":"dtmf-generator","toolName":"DTMF Tone Generator","toolDescription":"Telephone keypad tones for any number","category":"audio","bundle":"visual","engineSlug":"dtmf-generator"} },
    "video-rotate": { component: EngineWorkspace, props: {"toolId":"video-rotate","toolName":"Rotate / Flip Video","toolDescription":"Turn a sideways video upright or mirror it","category":"video","bundle":"visual","engineSlug":"video-rotate"} },
    "video-speed": { component: EngineWorkspace, props: {"toolId":"video-speed","toolName":"Change Video Speed","toolDescription":"Speed up or slow down a video (audio pitch is kept)","category":"video","bundle":"visual","engineSlug":"video-speed"} },
    "audio-to-mp3": { component: EngineWorkspace, props: {"toolId":"audio-to-mp3","toolName":"Audio and Video to MP3","toolDescription":"Encode audio or a supported video soundtrack as MP3","category":"audio","bundle":"visual","engineSlug":"audio-to-mp3"} },
    "audio-bpm-detector": { component: EngineWorkspace, props: {"toolId":"audio-bpm-detector","toolName":"Audio BPM Detector","toolDescription":"Estimate tempo and the first beat from an audio recording","category":"audio","bundle":"visual","engineSlug":"audio-bpm-detector"} },
    "audio-noise-gate": { component: EngineWorkspace, props: {"toolId":"audio-noise-gate","toolName":"Audio Noise Gate","toolDescription":"Reduce audio below a threshold while preserving its length","category":"audio","bundle":"visual","engineSlug":"audio-noise-gate"} },
    "video-burn-subtitles": { component: EngineWorkspace, props: {"toolId":"video-burn-subtitles","toolName":"Burn Subtitles into Video","toolDescription":"Render captions from SRT or WebVTT directly into the video","category":"video","bundle":"visual","engineSlug":"video-burn-subtitles"} },
    "video-replace-audio": { component: EngineWorkspace, props: {"toolId":"video-replace-audio","toolName":"Replace Video Audio","toolDescription":"Swap the video soundtrack with a local audio file","category":"video","bundle":"visual","engineSlug":"video-replace-audio"} },
    "video-joiner": { component: EngineWorkspace, props: {"toolId":"video-joiner","toolName":"Video Joiner","toolDescription":"Combine video clips in order, with optional audio","category":"video","bundle":"visual","engineSlug":"video-joiner"} },
    "aes-encrypt": { component: JellyAesEncryptTool, props: {} },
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
            <Component {...entry.props} />
        </Suspense>
    );
}
