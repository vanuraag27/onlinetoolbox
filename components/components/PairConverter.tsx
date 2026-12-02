"use client";
import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import TextTool from "./TextTool";

type Props = { left: string; right: string; toRight: (s: string) => string; toLeft: (s: string) => string; sample: [string, string]; file: string };
// Two-way converter built on TextTool. Swapping direction resets the panels.
export default function PairConverter({ left, right, toRight, toLeft, sample, file }: Props) {
  const [fwd, setFwd] = useState(true);
  return (
    <TextTool
      key={String(fwd)}
      inputLabel={fwd ? left : right} outputLabel={fwd ? right : left}
      sample={fwd ? sample[0] : sample[1]} transform={fwd ? toRight : toLeft} downloadName={file}
      controls={<button className="btn" onClick={() => setFwd((f) => !f)}><ArrowLeftRight className="h-4 w-4" />{fwd ? `${left} to ${right}` : `${right} to ${left}`} (swap)</button>}
    />
  );
}
