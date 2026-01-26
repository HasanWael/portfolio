import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Playfair_Display } from "next/font/google"; // Temporary comment out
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
  metadataBase: new URL("https://your-portfolio-domain.com"), // TODO: Update with actual domain
  title: {
    default: "Hasan | Flutter Developer & UI/UX Engineer",
    template: "%s | Hasan",
  },
  description:
    "Portfolio of Hasan, a Flutter Developer and UI/UX Engineer specializing in high-performance mobile apps and intuitive design systems.",
  keywords: [
    "Flutter Developer",
    "UI/UX Engineer",
    "Mobile App Development",
    "React Native",
    "Web Design",
    "Portfolio",
    "Hasan",
  ],
  authors: [{ name: "Hasan" }],
  creator: "Hasan",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://your-portfolio-domain.com",
    title: "Hasan | Flutter Developer & UI/UX Engineer",
    description:
      "Crafting high-performance mobile experiences and pixel-perfect interfaces.",
    siteName: "Hasan Portfolio",
    images: [
      {
        url: "/og-image.png", // Ensure this exists in public/
        width: 1200,
        height: 630,
        alt: "Hasan Portfolio Showcase",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hasan | Flutter Developer & UI/UX Engineer",
    description:
      "Specializing in Flutter development and UI/UX design. Check out my latest projects.",
    images: ["/og-image.png"],
    creator: "@yourhandle", // Update if available
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  appleWebApp: {
    title: "Portfolio",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const theme = localStorage.getItem('theme');
                  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  const shouldBeDark = theme === 'dark' || (!theme && prefersDark);
                  
                  if (shouldBeDark) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className={`${inter.variable} ${jetbrainsMono.variable} ${playfairDisplay.variable} antialiased font-sans transition-colors duration-300`}
      >
        <main>{children}</main>
      </body>
    </html>
  );
}
