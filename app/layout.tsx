import type { Metadata } from "next";
import "./globals.css";
import { SessionProvider } from "@/components/providers/SessionProvider";

export const metadata: Metadata = {
  title: "Fox Center — LMS & ERP Офлайн-Центра",
  description: "Система автоматизации расписания, начисления зарплат, учета посещаемости и геймификации офлайн-центра обучения.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0" />
      </head>
      <body className="antialiased bg-surface-bg text-slate-900 selection:bg-primary-light selection:text-primary">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
