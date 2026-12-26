import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NusaOps — Platform Manajemen Infrastruktur IT & IoT Terpadu",
  description:
    "Satu peta hidup realtime menghubungkan IoT, kabel QR, perangkat keras, server, database, perangkat lunak, helpdesk, perawatan, dan FinOps.",
  manifest: "/manifest.json",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8FAFC" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1120" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=localStorage.getItem("nusaops-theme");var m=document.querySelector('meta[name="color-scheme"]');if(s==="dark"||s==="light"){if(m)m.content=s;document.documentElement.setAttribute("data-theme",s);}else{var d=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",d);}}catch(e){}`,
          }}
        />
      </head>
      <body className="font-sans antialiased bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
