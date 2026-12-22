import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yogyata",
  description: "Apply for a reviewer role — modern port of the legacy Yogyata application",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto max-w-3xl flex gap-6 px-6 py-4 text-sm font-medium">
            <span className="text-slate-900 font-semibold mr-4">Yogyata</span>
            <Link href="/register" className="text-slate-600 hover:text-slate-900">
              Apply
            </Link>
            <Link href="/feedback" className="text-slate-600 hover:text-slate-900">
              Feedback
            </Link>
            <Link href="/admin" className="text-slate-600 hover:text-slate-900">
              Admin
            </Link>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
