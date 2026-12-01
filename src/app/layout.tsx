import type { Metadata } from "next";
import { Nunito, Fredoka } from "next/font/google";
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

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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


