import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "quantGPT - AI Assistant by Malatom",
  description: "Personal AI assistant powered by OpenAI with multi-model support and file processing",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#0A0A0B]">{children}</body>
    </html>
  );
}

