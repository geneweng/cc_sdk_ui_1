import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "GitHub Repository Visualizer",
  description: "Generate interactive architecture diagrams from any public GitHub repository. Analyze code structure, dependencies, and relationships automatically.",
  keywords: ["github", "repository", "architecture", "diagram", "visualization", "mermaid", "code analysis"],
  authors: [{ name: "Claude Code SDK" }],
  creator: "Claude Code SDK",
  publisher: "Claude Code SDK",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "GitHub Repository Visualizer",
    description: "Generate interactive architecture diagrams from any public GitHub repository",
    siteName: "GitHub Repository Visualizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "GitHub Repository Visualizer",
    description: "Generate interactive architecture diagrams from any public GitHub repository",
  },
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="dark light" />
      </head>
      <body className={`${inter.className} antialiased`}>
        <div className="relative flex min-h-screen flex-col">
          {children}
        </div>
      </body>
    </html>
  )
}