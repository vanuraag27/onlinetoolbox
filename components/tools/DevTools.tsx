"use client";
import { useState } from "react";
import TextTool from "../TextTool";
import PairConverter from "../PairConverter";
import * as d from "@/lib/data";
import * as c from "@/lib/code";

const Seg = ({ value, set, options, label }: { value: string; set: (s: string) => void; options: string[]; label: string }) => (
  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>{options.map((o) => <button key={o} role="radio" aria-checked={value === o} className={`btn ${value === o ? "btn-primary" : ""}`} onClick={() => set(o)}>{o}</button>)}</div>
);
const Check = ({ label, on, set }: { label: string; on: boolean; set: (b: boolean) => void }) => <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />{label}</label>;
const J = '[{"id":1,"name":"Asha Verma","city":{"name":"Patna","state":"Bihar"},"tags":["dev","design"]},{"id":2,"name":"Ravi, Kumar","active":true}]';

export const JsonText = () => <PairConverter left="JSON" right="Readable text" toRight={d.jsonToText} toLeft={d.textToJson} sample={[J, "name: Asha\nage: 30\ntags:\n  - dev\n  - design\naddress:\n  city: Patna\n  state: Bihar"]} file="converted.txt" />;
export const XmlJson = () => <PairConverter left="XML" right="JSON" toRight={d.xmlToJson} toLeft={d.jsonToXml} sample={['<library name="City">\n  <book id="1"><title>A &amp; B</title></book>\n  <book id="2"><title>C</title></book>\n</library>', '{"library":{"@name":"City","book":[{"@id":"1","title":"A & B"},{"@id":"2","title":"C"}]}}']} file="converted.txt" />;
export function JsonCsv() {
  const [dl, setDl] = useState("Comma");
  return <TextTool sample={J} inputLabel="JSON" outputLabel="CSV" transform={(s) => (s.trim() ? d.jsonToCsv(s, d.DELIMS[dl]) : "")} downloadName="data.csv" controls={<Seg label="Delimiter" value={dl} set={setDl} options={Object.keys(d.DELIMS)} />} />;
}
export function CsvJson() {
  const [dl, setDl] = useState("Comma"), [h, setH] = useState(true), [cv, setCv] = useState(true);
  return <TextTool sample={'id,name,city,active\n1,"Verma, Asha",Patna,true\n2,Ravi Kumar,Delhi,false'} inputLabel="CSV" outputLabel="JSON" transform={(s) => (s.trim() ? d.csvToJson(s, d.DELIMS[dl], h, cv) : "")} downloadName="data.json"
    controls={<div className="space-y-2"><Seg label="Delimiter" value={dl} set={setDl} options={Object.keys(d.DELIMS)} /><div className="flex gap-4"><Check label="First row is the header" on={h} set={setH} /><Check label="Convert numbers and true/false" on={cv} set={setCv} /></div></div>} />;
}
export const OpmlJson = () => <TextTool sample={'<?xml version="1.0"?>\n<opml version="2.0">\n  <head><title>My feeds</title></head>\n  <body>\n    <outline text="Tech">\n      <outline type="rss" text="Blog" xmlUrl="https://example.com/feed.xml"/>\n    </outline>\n  </body>\n</opml>'} inputLabel="OPML" outputLabel="JSON" transform={d.opmlToJson} downloadName="opml.json" />;

const INDENTS: Record<string, string> = { "2 spaces": "  ", "4 spaces": "    ", Tab: "\t" };
const bytes = (s: string) => new TextEncoder().encode(s).length;
const saved = (a: string, b: string) => `Original ${bytes(a)} bytes, result ${bytes(b)} bytes (${bytes(a) ? Math.round((1 - bytes(b) / bytes(a)) * 100) : 0}% smaller).`;
const beautifier = (sample: string, fn: (s: string, i: string) => string, file: string) => function B() {
  const [ind, setInd] = useState("2 spaces");
  return <TextTool sample={sample} transform={(s) => (s.trim() ? fn(s, INDENTS[ind]) : "")} downloadName={file} controls={<Seg label="Indentation" value={ind} set={setInd} options={Object.keys(INDENTS)} />} />;
};
const minifier = (sample: string, fn: (s: string) => string, file: string) => function M() { return <TextTool sample={sample} transform={(s) => (s.trim() ? fn(s) : "")} downloadName={file} stats={saved} />; };

const HTML = '<!DOCTYPE html><html><head><title>Demo</title><style>body{margin:0;font-family:Arial,sans-serif}</style></head><body><div class="card"><h1>Hello</h1><p>Some <b>bold</b> text.</p><ul><li>One</li><li><a href="#">Two</a></li></ul></div><script>function hi(){alert("hi")}</script></body></html>';
const CSS = "body{margin:0;padding:0}.card,.box>p{color:#333;background:url(a.png) no-repeat;font-family:\"Open Sans\",sans-serif}@media (max-width:600px){.card{display:none}}";
const JS = "function greet(name){if(!name){return 'Hello'}const list=[1,2,3].map(n=>n*2);for(let i=0;i<list.length;i++){console.log(name+i)}return `Hi ${name}`}";
export const HtmlBeautifier = beautifier(HTML, c.htmlBeautify, "beautified.html");
export const CssBeautifier = beautifier(CSS, c.cssBeautify, "beautified.css");
export const JsBeautifier = beautifier(JS, c.jsBeautify, "beautified.js");
export const HtmlMinifier = minifier("<!DOCTYPE html>\n<html>\n  <head>\n    <title>Demo</title>\n    <!-- comment -->\n    <style>\n      body { margin: 0; }\n    </style>\n  </head>\n  <body>\n    <div class=\"card\">\n      <h1>Hello</h1>\n      <p>Some   <b>bold</b> text.</p>\n    </div>\n  </body>\n</html>", c.htmlMinify, "minified.html");
export const CssMinifier = minifier("/* card */\n.card {\n  color: #333;\n  margin: 0 auto;\n}\n\n.card > p,\n.box {\n  font-family: \"Open Sans\", sans-serif;\n}\n", c.cssMinify, "minified.css");
export const JsMinifier = minifier("// add numbers\nfunction add(a, b) {\n  /* sum */\n  return a + b;\n}\nconsole.log(add(1, 2));\n", c.jsMinify, "minified.js");
