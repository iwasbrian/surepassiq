import type { Metadata } from "next";
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from "@vercel/analytics/next";
import { ClerkProvider } from "@clerk/nextjs";
import { LearnerProvider } from "@/components/learning/learner-provider";
import { getAllCourses } from "@/lib/admin-courses";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Surepass IQ - Online Courses and Learning",
  description:
    "Build practical skills with guided courses, assessments, certificates, and learner tools on Surepass IQ.",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const courses = await getAllCourses();

  return (
    <ClerkProvider>
      <html lang="en" className={`bg-background ${geist.variable} ${geistMono.variable}`}>
        <body className="font-sans antialiased">
          <LearnerProvider courses={courses}>{children}</LearnerProvider>
          {process.env.NODE_ENV === "production" && <Analytics />}
        </body>
      </html>
    </ClerkProvider>
  );
}
