import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { NavigationTransitionProvider } from "@/components/navigation-transition-provider";
import { ThemeProvider } from "@/components/theme.provider";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.eden3d.cl"),
  title: {
    default: "Eden 3D",
    template: "%s | Eden 3D",
  },
  description: "Figuras, soportes y accesorios impresos en 3D. Envíos a todo Chile.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Eden 3D",
    description: "Figuras, soportes y accesorios impresos en 3D. Envíos a todo Chile.",
    url: "/",
    siteName: "Eden 3D",
    locale: "es_CL",
    type: "website",
  },
  icons: {
    icon: [
      {
        url: "/eden-icon-32.png",
        type: "image/png",
        sizes: "32x32",
      },
      {
        url: "/eden-icon-192.png",
        type: "image/png",
        sizes: "192x192",
      },
    ],
    shortcut: "/eden-icon-32.png",
    apple: "/eden-apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${inter.className} flex min-h-screen flex-col`}>
        <ThemeProvider>
          <NavigationTransitionProvider>
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </NavigationTransitionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
