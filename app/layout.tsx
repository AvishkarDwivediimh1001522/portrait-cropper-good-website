import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import { PhotosProvider } from "@/lib/usePhotos";
import Header from "./components/Header";
import Footer from "./components/Footer";

export const metadata: Metadata = {
  title: { default: "Portrait Cropper", template: "%s | Portrait Cropper" },
  description: "Crop any photo to a 4:6 portrait under 2 MB, entirely in your browser.",
};

export const viewport: Viewport = { themeColor: "#D0A61C" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        <PhotosProvider>
          <Header />
          <main className="shell flex-1 py-10 sm:py-16">{children}</main>
          <Footer />
        </PhotosProvider>
      </body>
    </html>
  );
}
