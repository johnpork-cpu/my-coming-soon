import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mala Tomas │ Portfolio",
  description: "Portfolio of Mala Tomas - AI and Python Projects",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen`}
      >
        <div className="flex-1 flex flex-col">{children}</div>
        <footer className="w-full py-6 flex justify-center items-center bg-black mt-auto">
          <nav className="flex gap-8 text-gray-500 text-base">
            <a href="/about" className="transition-colors hover:text-gray-300">[ about ]</a>
            <a href="mailto:work@malatom.com" className="transition-colors hover:text-gray-300">[ email ]</a>
          </nav>
        </footer>
      </body>
    </html>
  );
}
