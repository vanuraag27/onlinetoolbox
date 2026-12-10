import { ComponentType } from "react";
import CaseConverter from "./CaseConverter";
import ColorConverter from "./ColorConverter";
import UnitsConverter from "./UnitsConverter";
import CurrencyConverter from "./CurrencyConverter";
import UnixTimestamp from "./UnixTimestamp";
import * as P from "./Pairs";
import * as F from "./Finance";
import * as M from "./Misc";
import Scientific from "./Scientific";
import * as T from "./TextTools";
import * as G from "./Generators";
import { TextEditor, WordPad } from "./Editors";
import { Translator, TextToPdf } from "./TranslatorPdf";
import { TextToSpeech, SpeechToText } from "./Speech";
import * as I from "./ImageTools";
import PhotoEditor from "./PhotoEditor";
import Signature from "./Signature";
import ColorScheme from "./ColorScheme";
import * as I2 from "./ImageTools2";
import ChartMaker from "./ChartMaker";
import BusinessCard from "./BusinessCard";
import ResumeBuilder from "./ResumeBuilder";
import JsonViewer from "./JsonViewer";
import * as D from "./DevTools";
import * as N from "./NetTools";
import * as G2 from "./DevGen";
import SeoAudit from "./SeoAudit";
import ResponsiveTester from "./ResponsiveTester";
import { Countdown, Stopwatch, TossCoin } from "./Timers";
import { SystemInfo, SystemMonitor, MicTest } from "./SystemTools";
import CountryFinder from "./CountryFinder";
import { ScreenRecorder, AudioRecorder } from "./Recorders";
import VideoToAudio from "./VideoToAudio";
import SpeedTest from "./SpeedTest";
import { QrGenerator, QrDecoder } from "./QrTools";
import { UrlShortener, Ifsc } from "./WebServices";
import Dictaphone from "./Dictaphone";
import Teleprompter from "./Teleprompter";
// Map tool id -> component. Later phases add entries; tools missing from the map show a "not built yet" notice.
export const toolComponents: Record<string, ComponentType> = {
  "converters:units-converter": UnitsConverter,
  "converters:currency-converter": CurrencyConverter,
  "converters:color-converter": ColorConverter,
  "converters:case-converter": CaseConverter,
  "converters:number-to-roman-converter": P.NumberRoman,
  "converters:unix-timestamp-converter": UnixTimestamp,
  "converters:text-to-binary": P.TextBinary,
  "converters:text-to-ascii": P.TextAscii,
  "converters:text-to-decimal": P.TextDecimal,
  "converters:ascii-to-binary": P.AsciiBinary,
  "converters:hex-to-binary": P.HexBinary,
  "converters:hex-to-decimal": P.HexDecimal,
  "converters:decimal-to-binary": P.DecimalBinary,
  "converters:octal-to-binary": P.OctalBinary,
  "converters:octal-to-decimal": P.OctalDecimal,
  "calculators:loan-calculator": F.Loan,
  "calculators:mortgage-calculator": F.Mortgage,
  "calculators:gst-calculator": F.Gst,
  "calculators:sales-tax-calculator": F.SalesTax,
  "calculators:margin-calculator": F.Margin,
  "calculators:paypal-fee-calculator": F.PayPal,
  "calculators:cagr-calculator": F.Cagr,
  "calculators:dividend-calculator": F.Dividend,
  "calculators:equity-calculator": F.Equity,
  "calculators:discounted-cash-flow-calculator": F.Dcf,
  "calculators:adsense-revenue-calculator": F.AdSense,
  "calculators:calculator": Scientific,
  "calculators:age-calculator": M.Age,
  "calculators:time-calculator": M.TimeCalc,
  "calculators:reading-time-calculator": M.ReadingTime,
  "calculators:bitwise-calculator": M.Bitwise,
  "text:text-editor": TextEditor,
  "text:word-pad": WordPad,
  "text:word-and-character-counter": T.Counter,
  "text:duplicate-word-checker": T.Duplicates,
  "text:reverse-text-generator": T.Reverse,
  "text:sort-text-lines": T.SortLines,
  "text:remove-lines-containing": T.RemoveLines,
  "text:break-line-removal": T.BreakLines,
  "text:text-to-slug": T.Slug,
  "text:lorem-text-generator": G.Lorem,
  "text:random-word-generator": G.RandomWords,
  "text:fancy-font-generator": T.Fancy,
  "text:text-to-ascii-art": T.AsciiArt,
  "text:disclaimer-generator": G.Disclaimer,
  "text:terms-and-conditions-generator": G.Terms,
  "text:privacy-policy-generator": G.Privacy,
  "text:language-translator": Translator,
  "text:text-to-pdf": TextToPdf,
  "text:text-to-speech": TextToSpeech,
  "text:speech-to-text": SpeechToText,
  "image:image-compressor": I.Compressor,
  "image:image-resizer-enlarger": I.Resizer,
  "image:image-format-converter": I.FormatConverter,
  "image:online-photo-editor": PhotoEditor,
  "image:digital-signature-tool": Signature,
  "image:color-scheme-generator": ColorScheme,
  "image:youtube-thumbnail-downloader": I.YouTubeThumbs,
  "image:image-to-text-ocr": I2.Ocr,
  "image:url-to-image": I2.UrlToImage,
  "image:chart-maker": ChartMaker,
  "image:business-card-maker": BusinessCard,
  "image:resume-builder": ResumeBuilder,
  "dev:json-viewer": JsonViewer,
  "dev:json-to-text": D.JsonText,
  "dev:json-to-csv": D.JsonCsv,
  "dev:csv-to-json": D.CsvJson,
  "dev:xml-to-json": D.XmlJson,
  "dev:opml-to-json": D.OpmlJson,
  "dev:html-beautifier": D.HtmlBeautifier,
  "dev:css-beautifier": D.CssBeautifier,
  "dev:javascript-beautifier": D.JsBeautifier,
  "dev:html-minifier": D.HtmlMinifier,
  "dev:css-minifier": D.CssMinifier,
  "dev:javascript-minifier": D.JsMinifier,
  "dev:responsive-website-tester": ResponsiveTester,
  "dev:seo-audit-tool": SeoAudit,
  "dev:nameserver-lookup": N.Nameserver,
  "dev:ip-domain-ip-lookup": N.IpLookup,
  "dev:domain-age-checker": N.DomainAge,
  "dev:dummy-placeholder-generator": G2.Placeholder,
  "dev:fake-unique-name-generator": G2.FakeNames,
  "dev:fake-address-generator": G2.FakeAddresses,
  "dev:strong-password-generator": G2.Password,
  "media:countdown-timer": Countdown,
  "media:stopwatch": Stopwatch,
  "media:toss-coin-game": TossCoin,
  "media:system-information-tool": SystemInfo,
  "media:system-monitor": SystemMonitor,
  "media:microphone-test": MicTest,
  "media:country-code-finder": CountryFinder,
  "media:screen-recorder": ScreenRecorder,
  "media:audio-recorder": AudioRecorder,
  "media:video-to-audio-converter": VideoToAudio,
  "media:speedtest-checker": SpeedTest,
  "media:qr-code-generator": QrGenerator,
  "media:qr-code-decoder": QrDecoder,
  "media:url-shortener": UrlShortener,
  "media:bank-ifsc-code-checker": Ifsc,
  "media:dictaphone": Dictaphone,
  "media:teleprompter": Teleprompter,
};
