import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "let's ketchup",
  description: "Plan group meals with friend preferences and get ranked restaurant ideas.",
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
