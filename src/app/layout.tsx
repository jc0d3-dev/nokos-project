
import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import AppSessionProvider from "./SessionProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Nokos - WhatsApp Automation",
  description: "Rent out your WhatsApp account for automated messaging",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AppSessionProvider>{children}</AppSessionProvider>
      </body>
    </html>
  );
}
