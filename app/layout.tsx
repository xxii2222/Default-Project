import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Northgate Student Support",
    template: "%s · Northgate Student Support",
  },
  description:
    "Submit a support request, follow its progress and stay in touch with the Northgate student support team.",
};

export const viewport: Viewport = {
  themeColor: "#0a3c36",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
