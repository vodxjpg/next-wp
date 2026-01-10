import type { Metadata } from "next";
import Providers from "@/src/providers/ReactQueryProvider";

export const metadata: Metadata = {
  title: "Pharmacy Frontend",
  description: "Next.js + WPGraphQL + ACF",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
