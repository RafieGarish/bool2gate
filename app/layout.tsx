import type { Metadata } from "next";
import { AppearanceProvider } from "@/components/ui/appearance";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: { default: "Logic Gates Maker", template: "%s | Logic Gates Maker" },
  description: "Buat diagram gerbang logika dan tabel kebenaran dari ekspresi Boolean.",
  applicationName: "Logic Gates Maker",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="antialiased"><AppearanceProvider>{children}</AppearanceProvider></body>
    </html>
  );
}
