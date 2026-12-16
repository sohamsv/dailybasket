import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { Header, HeaderBar } from "@/components/store/header";
import { THEME_SCRIPT } from "@/components/store/theme-toggle";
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
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jakarta.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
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
        <footer className="mt-6 border-t bg-card">
          <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground md:px-6">
            <p>
              <span className="font-heading text-base font-extrabold text-foreground">
                Daily<span className="text-primary">Basket</span>
              </span>{" "}
              · Fresh groceries, at the time you choose.
            </p>
            <a href="https://github.com/sohamsv/dailybasket/blob/main/docs/image-credits.md" className="underline">
              Photo credits
            </a>
          </div>
        </footer>
        <Toaster />
      </body>
    </html>
  );
}
