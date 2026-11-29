import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: { default: "Online Toolbox: 99 free online tools", template: "%s | Online Toolbox" },
  description: "Free converters, calculators, text, image and developer tools that run in your browser.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{if(JSON.parse(localStorage.getItem("th:theme"))==="dark")document.documentElement.classList.add("dark")}catch(e){}` }} />
      </head>
      <body><Providers><Header />{children}</Providers></body>
    </html>
  );
}
