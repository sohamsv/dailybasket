import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { Header, HeaderBar } from "@/components/store/header";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "DailyBasket", template: "%s | DailyBasket" },
  description: "Fresh groceries, at the time you choose.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="sr-only rounded-md bg-background p-3 focus:not-sr-only focus:absolute focus:top-2 focus:left-2">
          Skip to content
        </a>
        <Suspense fallback={<HeaderBar />}>
          <Header />
        </Suspense>
        <main id="main" tabIndex={-1} className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col px-4 py-6 md:px-6">
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
