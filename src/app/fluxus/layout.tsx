import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fluxus - Personal Wellness Tracker",
  description: "Track your mood, habits, exercise, and tasks in one place",
};

export default function FluxusLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}