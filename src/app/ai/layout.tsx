import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mateo AI",
  description: "AI Assistant powered by GPT-4o Mini",
};

export default function AILayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
} 