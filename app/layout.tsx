import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/roboto-slab/600.css";
import "@fontsource/roboto-slab/700.css";
import "./globals.css";
import "./v2-overrides.css";

export const metadata: Metadata = {
  title: "Cowboy Simulator V2 · Rancho La Frontera",
  description:
    "Diorama isométrico 3D para administrar ganado, recursos, personal y finanzas.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
