import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { THEME_COOKIE, parseThemeCookie } from "@/lib/theme";

export const metadata: Metadata = {
  title: {
    default: "RuangTugas",
    template: "%s · RuangTugas",
  },
  description:
    "Ruang kerja pribadi untuk menata proyek, tugas, prioritas, dan tenggat.",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f1e8" },
    { media: "(prefers-color-scheme: dark)", color: "#14130f" },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const cookieStore = await cookies();
  const theme = parseThemeCookie(cookieStore.get(THEME_COOKIE)?.value);

  return (
    <html lang="id" data-theme={theme} className="h-full antialiased">
      <body className="min-h-full">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
