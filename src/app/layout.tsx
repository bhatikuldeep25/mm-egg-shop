import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MM Egg Shop | Shop Desk",
  description: "Internal sales, stock, udhar and shop management for MM Egg Shop.",
  applicationName: "MM Egg Shop",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "MM Egg Shop", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
