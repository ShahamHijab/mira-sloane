import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { profile } from "@/data/profile";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const sans = localFont({
  src: "./fonts/DMSans-Variable.ttf",
  weight: "100 1000",
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${profile.firstName} ${profile.lastName}, ${profile.role.toLowerCase()}`,
  description: profile.intro,
  openGraph: {
    title: `${profile.firstName} ${profile.lastName}`,
    description: profile.intro,
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
