import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Toaster } from "sonner"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "AEON by SNRG Labs - AI Orchestration Platform",
  description:
    "Cloud-native AI orchestration platform for designing, deploying, and operating intelligent systems. A product by SNRG Labs (Systems Network Research Group).",
    generator: 'v0.app'
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#000000",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark bg-black">
      <body className={`${inter.className} bg-black text-white antialiased`}>
        {children}
        <Toaster theme="dark" position="top-center" />
      </body>
    </html>
  )
}
