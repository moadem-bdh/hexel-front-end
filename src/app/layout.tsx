import type { Metadata } from "next";
import "./globals.css";
import ErosionTrail from "@/components/landing-page/background";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "Hexel | Training School",
  description: "Hexel training school: courses, live sessions and learning resources.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <main className="flex-1 flex flex-col">
          {/* Topographic contour background — full page */}
          <div className="fixed inset-0 z-0 pointer-events-none">
            <ErosionTrail
              className="h-full"
              minorColor="rgba(0,0,0,0.06)"
              majorColor="rgba(0,0,0,0.14)"
              driftSpeed={Math.PI * 2 / 40}
              showReadout={false}
            />
          </div>
          <Providers>{children}</Providers>
        </main>
      </body>
    </html>
  );
}
