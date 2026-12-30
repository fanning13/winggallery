import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Instrument_Sans, Nanum_Pen_Script, DM_Mono, Bricolage_Grotesque } from "next/font/google";
import { I18nProvider } from "@/lib/i18n";
import "./globals.css";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--f-serif" });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--f-sans" });
const pen = Nanum_Pen_Script({ subsets: ["latin"], weight: "400", variable: "--f-pen" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono" });
const grotesk = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--f-grotesk" });

export const metadata: Metadata = {
  title: "Wing Gallery",
  description: "Five pieces per museum. Only the ones you couldn’t walk away from.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#FCFCFB" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${pen.variable} ${mono.variable} ${grotesk.variable}`}>
      <body>
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
