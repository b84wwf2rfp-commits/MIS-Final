import type { Metadata, Viewport } from "next";
import { Fredoka, Inter } from "next/font/google";
import { GameProvider } from "./game-provider";
import "./globals.css";

const display = Fredoka({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Fly Fishing Quest",
  description: "Explore Washington's rivers, log your catches and level up.",
};

export const viewport: Viewport = {
  themeColor: "#0A1C22",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <GameProvider>{children}</GameProvider>
      </body>
    </html>
  );
}
