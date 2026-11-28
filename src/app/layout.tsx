import type { Metadata } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import { SolanaProviders } from "@/components/SolanaProviders";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: "Campus Sidequest — Turn Campus Events Into On-Chain Sidequests",
  description:
    "Paste a public campus events page, extract real events with Firecrawl, get one playful student sidequest, and stamp completion on Solana devnet.",
  icons: {
    icon: "/campus-sidequest-logo.png",
    shortcut: "/campus-sidequest-logo.png",
    apple: "/campus-sidequest-logo.png",
  },
  openGraph: {
    title: "Campus Sidequest — Turn Campus Events Into On-Chain Sidequests",
    description:
      "Paste a public campus events page, extract real events with Firecrawl, get one playful student sidequest, and stamp completion on Solana devnet.",
    images: [
      {
        url: "/campus-sidequest-logo.png",
        width: 1024,
        height: 1024,
        alt: "Campus Sidequest logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Campus Sidequest",
    description:
      "Turn any campus calendar into one on-chain sidequest on Solana devnet.",
    images: ["/campus-sidequest-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#4F46E5] selection:text-white">
        <SolanaProviders>{children}</SolanaProviders>
      </body>
    </html>
  );
}
