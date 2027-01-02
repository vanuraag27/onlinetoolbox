"use client";
import PairConverter from "../PairConverter";
import * as c from "@/lib/convert";

type B = 2 | 8 | 10 | 16;
const base = (left: string, right: string, a: B, b: B, s: [string, string]) =>
  function Base() { return <PairConverter left={left} right={right} toRight={(x) => c.baseConv(x, a, b)} toLeft={(x) => c.baseConv(x, b, a)} sample={s} file={`${right.toLowerCase()}.txt`} />; };

export const TextBinary = () => <PairConverter left="Text" right="Binary" toRight={c.textToBinary} toLeft={c.binaryToText} sample={["Hello, world!", "01001000 01101001"]} file="binary.txt" />;
export const TextAscii = () => <PairConverter left="Text" right="ASCII codes" toRight={c.textToCodes} toLeft={c.codesToText} sample={["Hello", "72 101 108 108 111"]} file="ascii.txt" />;
export const TextDecimal = () => <PairConverter left="Text" right="Decimal bytes" toRight={c.textToArray} toLeft={c.codesToText} sample={["Hello", "[72, 101, 108, 108, 111]"]} file="decimal.txt" />;
export const AsciiBinary = () => <PairConverter left="ASCII codes" right="Binary" toRight={c.asciiToBinary} toLeft={c.binaryToAscii} sample={["72 105", "01001000 01101001"]} file="binary.txt" />;
export const HexBinary = base("Hexadecimal", "Binary", 16, 2, ["FF\n1A3F", "11111111\n1101000111111"]);
export const HexDecimal = base("Hexadecimal", "Decimal", 16, 10, ["FF\nDEADBEEF", "255\n3735928559"]);
export const DecimalBinary = base("Decimal", "Binary", 10, 2, ["255\n123456789012345678901234567890", "11111111"]);
export const OctalBinary = base("Octal", "Binary", 8, 2, ["755\n17", "111101101"]);
export const OctalDecimal = base("Octal", "Decimal", 8, 10, ["755\n17", "493\n15"]);
export const NumberRoman = () => <PairConverter left="Number" right="Roman numeral" toRight={c.numberToRomanLines} toLeft={c.romanToNumberLines} sample={["1994\n2026\n3999", "MCMXCIV\nMMXXVI"]} file="roman.txt" />;
