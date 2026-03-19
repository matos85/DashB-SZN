import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import ThemeProvider from "@/contexts/ThemeContext";
import { AuthProvider } from "@/contexts/AuthContext";
import RequirePasswordChange from "@/components/RequirePasswordChange";

export const metadata: Metadata = {
  title: "IT Заявки",
  description: "Регистрация и анализ IT проблем в организации",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="min-h-screen bg-white text-slate-900 antialiased dark:bg-slate-900 dark:text-slate-100">
        <ThemeProvider>
          <AuthProvider>
            <RequirePasswordChange>
              <Nav />
              <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
            </RequirePasswordChange>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
