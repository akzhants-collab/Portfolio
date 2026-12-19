import type { Metadata } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const bebas = Bebas_Neue({ variable: "--font-bebas", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Wayfare — Tours Around the World",
    template: "%s · Wayfare Travel",
  },
  description:
    "Hand-picked tours to Italy, Vietnam, Bali, Turkey, Dubai, the Maldives, Thailand and Egypt. Flights, hotels and excursions in one booking.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${bebas.variable} h-full`}>
      <body className="min-h-full font-sans">
        <Header />
        <main>{children}</main>
      </body>
    </html>
  );
}
