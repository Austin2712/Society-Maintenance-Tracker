import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { ToasterProvider } from "@/components/common/ToasterProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CivicSync — Smart Community & Maintenance Management Platform",
  description: "Modern facility management, maintenance issue tracking, and community notice board for residential societies.",
  icons: {
    icon: "/civicsync-logo.jpg",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <body className={`${inter.variable} ${jetbrainsMono.variable} min-h-screen bg-canvas text-paper-black300 antialiased flex flex-col font-sans selection:bg-brand-soft/40 selection:text-brand-army`}>
        <AppShell user={user}>
          {children}
        </AppShell>
        <ToasterProvider />
      </body>
    </html>
  );
}
