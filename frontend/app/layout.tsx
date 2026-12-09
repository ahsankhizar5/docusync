import type { Metadata } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DocuSync | Keep Notion docs in sync with every merged PR",
  description:
    "Signed GitHub merge webhooks map changed file paths to the right Notion page and draft an editable Gemini Markdown patch for one-click human approval.",
  openGraph: {
    title: "DocuSync | Keep Notion docs in sync with every merged PR",
    description:
      "Human-in-the-loop GitHub to Notion documentation sync powered by FastAPI, Gemini, and Supabase PostgreSQL.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-paper text-ink font-sans antialiased selection:bg-moss-soft selection:text-moss">
        {children}
      </body>
    </html>
  );
}
