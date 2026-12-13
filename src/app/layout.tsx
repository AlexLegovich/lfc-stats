import { AntdRegistry } from "@ant-design/nextjs-registry";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const inter = Inter({
    subsets: ["latin", "cyrillic"],
    display: "swap",
    variable: "--font-inter",
});

// Адрес сайта для превью ссылок: картинке нужен абсолютный URL.
// Свой домен — в NEXT_PUBLIC_SITE_URL; на Vercel без него берётся продакшен-адрес проекта.
const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

const description = "Все результаты, форма по сезонам и бомбардиры команды L.F.C. в футзале и мини-футболе.";

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: { default: "L.F.C. — статистика", template: "%s · L.F.C." },
    description,
    openGraph: { type: "website", locale: "ru_RU", siteName: "L.F.C.", title: "L.F.C. — статистика", description },
    twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
    themeColor: "#5a7afa",
    colorScheme: "light dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="ru" className={inter.variable} data-theme="dark" suppressHydrationWarning>
            <head>
                {/* Тема до первой отрисовки, чтобы не мигало: по умолчанию тёмная, светлая — если её выбрали раньше */}
                <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("lfc-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}` }} />
            </head>
            <body>
                <AntdRegistry>
                    <Providers>
                        <SiteHeader />
                        <main className="lfc-container" style={{ display: "flex", flexDirection: "column", gap: 24, paddingTop: 32, paddingBottom: 32 }}>
                            {children}
                        </main>
                        <footer className="lfc-container lfc-footer" style={{ paddingBottom: 40, fontSize: 14 }}>
                            Данные: minijalgpall.ee и протоколы матчей, выгрузка 12.12.2026.
                        </footer>
                    </Providers>
                </AntdRegistry>
            </body>
        </html>
    );
}
