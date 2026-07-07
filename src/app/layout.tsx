import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "InternHub — Smart Internship Portal (MERN Stack)",
  description: "A LinkedIn/Naukri-style internship portal built with MongoDB, Express, React and Node.js, with AI-powered ATS resume scoring.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
