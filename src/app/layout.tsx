import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Dela_Gothic_One, Familjen_Grotesk, Courier_Prime, Caveat } from "next/font/google";
import "./globals.css";

const dela = Dela_Gothic_One({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-dela",
  display: "swap",
});

const familjen = Familjen_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-familjen",
  display: "swap",
});

const courier = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-courier",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LaunchDesk — Made once, paid monthly",
  description:
    "Inês sells presets, templates and loops from Porto. LaunchDesk is the subscription desk that prints her $341.92 every month — renewals, retries and receipts handled. Free demo, no card required.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${dela.variable} ${familjen.variable} ${courier.variable} ${caveat.variable}`}>
      <body>{children}</body>
    </html>
  );
}
