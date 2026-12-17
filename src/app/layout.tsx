import type { Metadata } from "next";
import { JetBrains_Mono, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { CatalogProvider } from "@/context/CatalogContext";
import { EditorialShell } from "@/components/layout/EditorialShell";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SCREENVAULT · Netflix Content Analysis Dashboard",
  description:
    "Cinematic editorial intelligence dashboard analyzing 8,803 unique Netflix movies and TV shows across genres, global production territories, ratings, and release timelines.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-screen bg-[#171421] font-sans text-[#F3EFE8] antialiased">
        <CatalogProvider>
          <EditorialShell>{children}</EditorialShell>
        </CatalogProvider>
      </body>
    </html>
  );
}
