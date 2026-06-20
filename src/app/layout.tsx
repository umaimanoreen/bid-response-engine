import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TEKROWE BRE | Enterprise Bid Response Engine",
  description: "AI-Powered Enterprise SaaS Platform for Automated Proposal Engineering and Go/No-Go Decisioning.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
