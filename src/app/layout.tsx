import type { Metadata } from "next";
import "./globals.css";

const basePath = process.env.GITHUB_PAGES === "true" ? "/mm-egg-shop" : "";

export const metadata: Metadata = {
  title: "MM Egg Shop | Shop Desk",
  description: "Internal sales, stock, udhar and shop management for MM Egg Shop.",
  applicationName: "MM Egg Shop",
  manifest: `${basePath}/manifest.json`,
  appleWebApp: { capable: true, title: "MM Egg Shop", statusBarStyle: "black-translucent" },
  icons: { icon: `${basePath}/icon.svg`, apple: `${basePath}/icon.svg` },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
