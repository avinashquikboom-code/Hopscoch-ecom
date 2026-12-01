import type { Metadata } from "next";
import localFont from "next/font/local";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./globals.css";

config.autoAddCss = false;
import { ReactQueryProvider } from "@/lib/react-query";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ToastProvider } from "@/components/ui/toast";
import { LoginModal, ThemeProvider } from "@/components/common";

// Fonts are self-hosted (src/app/fonts) so builds never depend on fetching
// from Google Fonts at build time. Both files are latin variable fonts.
const nunito = localFont({
  src: "./fonts/nunito-latin.woff2",
  weight: "200 1000",
  variable: "--font-sans",
  display: "swap",
});

const fredoka = localFont({
  src: "./fonts/fredoka-latin.woff2",
  weight: "300 700",
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FCI Seller - Premium Lifestyle & Fashion",
  description: "Discover a curated selection of essentials that blend architectural precision with contemporary ease. Experience the new standard of premium living.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${nunito.variable} ${fredoka.variable} light`} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-background text-foreground font-sans pb-0">
        <ReactQueryProvider>
          <ToastProvider>
            <ThemeProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
              <LoginModal />
            </ThemeProvider>
          </ToastProvider>
        </ReactQueryProvider>
      </body>
    </html>
  );
}


