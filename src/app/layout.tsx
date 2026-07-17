import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "./providers";
import { StoreHeader } from "@/components/store/StoreHeader";
import { getProductCategories } from "@/lib/products";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Next-WP Store",
  description: "Headless WooCommerce storefront",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const store = await cookies();
  const initialToken = store.get("wp_jwt")?.value ?? null;
  let categories: Awaited<ReturnType<typeof getProductCategories>> = [];
  try {
    categories = await getProductCategories();
  } catch {
    categories = [];
  }

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers initialToken={initialToken}>
          <StoreHeader categories={categories} />
          {children}
        </Providers>
      </body>
    </html>
  );
}
