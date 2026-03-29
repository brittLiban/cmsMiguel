import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Book Platform",
  description: "Self-hosted book commerce platform",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

