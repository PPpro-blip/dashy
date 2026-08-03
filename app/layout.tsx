import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { PwaRegistration } from "@/components/pwa-registration";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "DashyCore AI — Your AI Operating System",
  description:
    "One workspace for AI chat, thinking, knowledge, memory, agents, voice, and projects.",
  applicationName: "DashyCore AI",
  keywords: [
    "AI workspace",
    "AI chat",
    "AI agents",
    "memory",
    "knowledge",
    "voice",
    "DashyCore",
  ],
  icons: {
    icon: [
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-144.png", sizes: "144x144", type: "image/png" },
      { url: "/icon-196.png", sizes: "196x196", type: "image/png" },
    ],
    apple: [{ url: "/icon-144.png", sizes: "144x144", type: "image/png" }],
    shortcut: ["/icon-48.png"],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <PwaRegistration />
        {children}
      </body>
    </html>
  );
}
