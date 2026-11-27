import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hotel Booking Cancellation & Revenue Analysis",
  description:
    "Dasbor analisis pembatalan reservasi, realisasi pendapatan, dan dinamika ADR perhotelan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${jakarta.variable} ${jetbrains.variable} dark`}>
      <body className="min-h-screen bg-[#070b14] text-slate-100 antialiased font-[family-name:var(--font-sans)]">
        {children}
      </body>
    </html>
  );
}
