import type { Metadata } from "next";
import { Montserrat, Ultra } from "next/font/google";
import "mapbox-gl/dist/mapbox-gl.css";
import "./globals.css";

const ultra = Ultra({ weight: "400", subsets: ["latin"], variable: "--font-ultra", display: "swap" });
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" });

export const metadata: Metadata = {
  title: "RateLens · See the real price of living in Chiang Mai",
  description:
    "Compare identical everyday products across Tops, Lotus's and Big C in Chiang Mai, with inflation context.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${ultra.variable} ${montserrat.variable}`}>
      <body className="rl-grid min-h-screen font-body text-ink antialiased">{children}</body>
    </html>
  );
}
