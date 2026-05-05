import type { Metadata, Viewport } from "next"
import { Inter, Cinzel } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
})

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["500", "600", "700"],
})

export const metadata: Metadata = {
  title: "Built-diff — LoL Build Recommender",
  description:
    "Explora campeones, objetos y obtén recomendaciones de build para League of Legends.",
  generator: "v0.app",
}

export const viewport: Viewport = {
  themeColor: "#1a1f2e",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`dark bg-background ${inter.variable} ${cinzel.variable}`}>
      <body className="font-sans antialiased min-h-dvh">
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
