import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "CivicTrack — Your City. Your Voice. A Better Tomorrow.",
  viewport: "width=device-width, initial-scale=1",
  description: "Report civic issues, track their progress and help build cleaner, safer and better communities.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main className="min-h-[70vh]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
