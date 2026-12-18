import type { Metadata } from "next";
import {
  Caveat,
  Dancing_Script,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { NieveFondo } from "@/components/NieveFondo";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-manuscrita",
  display: "swap",
});

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-firma",
  display: "swap",
});

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Buzón del Polo Norte",
  description:
    "Envía tu carta al Polo Norte y recibe una cálida postal de respuesta directamente del taller de Santa Claus.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${playfair.variable} ${jakarta.variable} ${caveat.variable} ${dancingScript.variable}`}
    >
      <body className="fondo-papel-antiguo relative min-h-screen antialiased selection:bg-[#6e1118]/20 selection:text-[#510b11]">
        <NieveFondo />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
