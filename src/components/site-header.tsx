"use client";

import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { Anchor, Button, Flex, Grid, Layout, Typography } from "antd";
import Image from "next/image";
import { useThemeMode } from "@/components/providers";

export const HEADER_HEIGHT = 72;

const sections = [
    { key: "matches", href: "#matches", title: "Матчи" },
    { key: "form", href: "#form", title: "Форма" },
    { key: "scorers", href: "#scorers", title: "Бомбардиры" },
];

export const SiteHeader = () => {
    const { mode, toggle } = useThemeMode();
    // На телефоне меню разделов скрыто — остаётся только переключатель темы
    const mobile = Grid.useBreakpoint().md === false;
    return (
    <Layout.Header style={{ borderBottom: "1px solid var(--lfc-border)", position: "sticky", top: 0, zIndex: 20, height: HEADER_HEIGHT, lineHeight: "normal", background: "var(--lfc-surface)" }}>
        {/* Отступы задаёт обёртка: у antd Flex свои стили перебивают padding класса */}
        <div className="lfc-container" style={{ height: "100%" }}>
        <Flex align="center" justify="space-between" gap={16} style={{ height: "100%" }}>
            <a href="#top" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", flexShrink: 0 }}>
                <Image src="/lfc-crest.png" alt="" width={36} height={40} priority style={{ height: 40, width: "auto" }} />
                <Flex vertical style={{ lineHeight: 1.25 }}>
                    <Typography.Text strong className="lfc-hide-mobile" style={{ fontSize: 16 }}>
                        L.F.C.
                    </Typography.Text>
                    <Typography.Text type="secondary" className="lfc-hide-mobile" style={{ fontSize: 12 }}>
                        Футзал и мини-футбол · с 2011 года
                    </Typography.Text>
                </Flex>
            </a>
            <Flex align="center" gap={16} style={{ minWidth: 0 }}>
                {!mobile && <Anchor direction="horizontal" targetOffset={HEADER_HEIGHT + 16} items={sections} style={{ flex: "0 1 auto", minWidth: 0 }} />}
                <Button
                    variant="outlined"
                    shape="circle"
                    style={{ flexShrink: 0 }}
                    onClick={toggle}
                    icon={mode === "dark" ? <SunOutlined /> : <MoonOutlined />}
                    aria-label={mode === "dark" ? "Светлая тема" : "Тёмная тема"}
                    title={mode === "dark" ? "Светлая тема" : "Тёмная тема"}
                />
            </Flex>
        </Flex>
        </div>
    </Layout.Header>
    );
};
