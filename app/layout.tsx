import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Portfolio | Flutter Developer & UI/UX Engineer",
  description:
    "Personal portfolio showcasing Flutter development, UI/UX design thinking, and engineering taste. Built for clarity, performance, and impact.",
  keywords: [
    "Flutter Developer",
    "UI/UX Engineer",
    "Mobile Development",
    "Web Development",
    "Portfolio",
  ],
  authors: [{ name: "Portfolio Owner" }],
  openGraph: {
    title: "Portfolio | Flutter Developer & UI/UX Engineer",
    description:
      "Personal portfolio showcasing Flutter development, UI/UX design thinking, and engineering taste.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} ${playfairDisplay.variable} antialiased font-sans`}
      >
        <main>{children}</main>
      </body>
    </html>
  );
}
