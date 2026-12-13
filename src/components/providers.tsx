"use client";

import { App, ConfigProvider, theme } from "antd";
import ruRU from "antd/locale/ru_RU";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";

/** Цвета герба: синий #5A7AFA, белый, чёрный. Для кнопок и ссылок в светлой теме — чуть темнее, чтобы хватало контраста. */
export const LFC_BLUE = "#5a7afa";
export const LFC_BLUE_DARK = "#3f5ef0";

export type ThemeMode = "light" | "dark";

/** Цвета для мест, где нужен JS (графики, теги). Остальное — CSS-переменные в globals.css. */
export const PALETTE = {
    light: {
        text: "#111111",
        text2: "#4b5563",
        grid: "#e5e7eb",
        win: "#15803d",
        draw: "#b45309",
        loss: "#b91c1c",
        tooltipBg: "#ffffff",
        futsalTag: { color: "#1d39c4", background: "#f0f5ff", borderColor: "#adc6ff" },
        tags: {
            W: { color: "#14532d", background: "#dcfce7", borderColor: "#bbf7d0" },
            D: { color: "#78350f", background: "#fef3c7", borderColor: "#fde68a" },
            L: { color: "#7f1d1d", background: "#fee2e2", borderColor: "#fecaca" },
        },
    },
    dark: {
        text: "#f3f4f6",
        text2: "#aab2bf",
        grid: "#2a3140",
        win: "#4ade80",
        draw: "#fbbf24",
        loss: "#f87171",
        tooltipBg: "#1c212c",
        futsalTag: { color: "#b4c2ff", background: "rgba(90,122,250,0.16)", borderColor: "rgba(90,122,250,0.45)" },
        tags: {
            W: { color: "#86efac", background: "rgba(34,197,94,0.14)", borderColor: "rgba(34,197,94,0.35)" },
            D: { color: "#fcd34d", background: "rgba(245,158,11,0.14)", borderColor: "rgba(245,158,11,0.35)" },
            L: { color: "#fca5a5", background: "rgba(239,68,68,0.14)", borderColor: "rgba(239,68,68,0.35)" },
        },
    },
} as const;

const ThemeCtx = createContext<{ mode: ThemeMode; toggle: () => void }>({ mode: "light", toggle: () => {} });
export const useThemeMode = () => useContext(ThemeCtx);
export const usePalette = () => PALETTE[useContext(ThemeCtx).mode];

const tokens = (mode: ThemeMode) =>
    mode === "dark"
        ? {
              colorPrimary: LFC_BLUE,
              colorInfo: LFC_BLUE,
              colorLink: "#8ea4ff",
              colorBgLayout: "#0c0f15",
              colorBgContainer: "#161a23",
              colorBgElevated: "#1c212c",
              colorBorder: "#2f3747",
              colorBorderSecondary: "#232937",
              colorTextBase: "#f3f4f6",
              colorTextSecondary: "#aab2bf",
              colorTextTertiary: "#aab2bf",
              colorTextDescription: "#aab2bf",
              colorTextQuaternary: "#8b93a1",
              colorTextPlaceholder: "#8b93a1",
              colorTextHeading: "#f3f4f6",
          }
        : {
              colorPrimary: LFC_BLUE_DARK,
              colorInfo: LFC_BLUE_DARK,
              colorLink: LFC_BLUE_DARK,
              colorBgLayout: "#eef0f4",
              colorTextBase: "#111111",
              // Вторичный текст сплошным цветом, без прозрачности, контраст 7:1 на белом и 6:1 на сером
              colorTextSecondary: "#4b5563",
              colorTextTertiary: "#4b5563",
              colorTextDescription: "#4b5563",
              colorTextQuaternary: "#6b7280",
              colorTextPlaceholder: "#6b7280",
              colorTextHeading: "#111111",
          };

export const Providers = ({ children }: { children: ReactNode }) => {
    // По умолчанию тёмная тема
    const [mode, setMode] = useState<ThemeMode>("dark");

    // Тема ставится до отрисовки скриптом в layout.tsx (data-theme на <html>); здесь её подхватываем
    useEffect(() => {
        if (document.documentElement.dataset.theme === "light") setMode("light");
    }, []);

    const toggle = useCallback(() => {
        setMode((m) => {
            const next = m === "dark" ? "light" : "dark";
            document.documentElement.dataset.theme = next;
            try {
                localStorage.setItem("lfc-theme", next);
            } catch {}
            return next;
        });
    }, []);

    const dark = mode === "dark";
    return (
        <ThemeCtx.Provider value={{ mode, toggle }}>
            <ConfigProvider
                locale={ruRU}
                theme={{
                    algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
                    token: {
                        ...tokens(mode),
                        fontWeightStrong: 600,
                        // Максимальный размер шрифта — 16px
                        fontSizeHeading1: 16,
                        fontSizeHeading2: 16,
                        fontSizeHeading3: 16,
                        fontSizeHeading4: 16,
                        fontSizeHeading5: 16,
                        fontSizeXL: 16,
                        fontSizeLG: 16,
                        fontFamily: "var(--font-inter), -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
                        borderRadius: 10,
                    },
                    components: {
                        Layout: { headerBg: dark ? "#161a23" : "#ffffff", headerPadding: 0, headerHeight: 72 },
                        Collapse: { headerBg: dark ? "#161a23" : "#ffffff", contentBg: dark ? "#12161e" : "#fafbfc" },
                        Statistic: { contentFontSize: 16, titleFontSize: 14 },
                        // Таблицы стоят внутри карточек и аккордеона — скругление шапки там лишнее
                        Table: { headerBg: dark ? "#1c212c" : "#f7f8fa", headerBorderRadius: 0 },
                    },
                }}
            >
                <App>{children}</App>
            </ConfigProvider>
        </ThemeCtx.Provider>
    );
};
