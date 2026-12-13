"use client";

import { Card, Flex, Select, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useState } from "react";
import { usePalette } from "@/components/providers";
import { SectionTitle, useIsMobile } from "@/components/ui";
import { isLfcTeam, seasonKey, sportLabel, standings } from "@/lib/lfc/stats";
import type { Standing, StandingRow } from "@/lib/lfc/types";

/** Сезоны, для которых есть таблицы: от последнего к первому (standings.json уже так отсортирован) */
const seasonList = [...new Map(standings.map((s) => [seasonKey(s), s])).values()].map((s) => ({
    value: seasonKey(s),
    label: `${s.season} · ${sportLabel(s.sport)}`,
}));

const num = { align: "center" as const, width: 44 };

const columns = (t: Standing, mobile: boolean): ColumnsType<StandingRow> => {
    const head: ColumnsType<StandingRow> = [
        { title: "#", dataIndex: "pos", ...num, width: 36 },
        {
            title: "Команда",
            dataIndex: "team",
            ellipsis: true,
            render: (v: string) => (isLfcTeam(v) ? <b>{v}</b> : v),
        },
    ];
    const pts = { title: "О", dataIndex: "pts", ...num, render: (v: number) => <b>{v}</b> };

    // IAFA иногда считала таблицу по очкам за этапы, без И/В/Н/П
    const stageCount = t.rows[0]?.stages?.length ?? 0;
    if (stageCount) {
        const stages = Array.from({ length: stageCount }, (_, i) => ({
            title: `Э${i + 1}`,
            key: `s${i}`,
            ...num,
            render: (_: unknown, r: StandingRow) => r.stages?.[i] ?? "",
        }));
        return [...head, ...(mobile ? [] : stages), pts];
    }

    const goals = { title: "Мячи", key: "g", align: "center" as const, width: 72, render: (_: unknown, r: StandingRow) => `${r.gf}:${r.ga}` };
    if (mobile) {
        return [
            ...head,
            { title: "И", dataIndex: "p", ...num, width: 32 },
            { title: "В-Н-П", key: "wdl", align: "center", width: 72, render: (_, r) => `${r.w}-${r.d}-${r.l}` },
            pts,
        ];
    }
    return [
        ...head,
        { title: "И", dataIndex: "p", ...num },
        { title: "В", dataIndex: "w", ...num },
        { title: "Н", dataIndex: "d", ...num },
        { title: "П", dataIndex: "l", ...num },
        goals,
        {
            title: "+/-",
            key: "diff",
            ...num,
            width: 52,
            render: (_, r) => {
                const d = (r.gf ?? 0) - (r.ga ?? 0);
                return d > 0 ? `+${d}` : d;
            },
        },
        pts,
    ];
};

/** Медаль — только за итоговые места в лигах и кубках; квалификация — это отбор, там медалей нет */
const hasMedal = (t: Standing) => !!t.lfcPos && t.lfcPos <= 3 && !/квалиф|qualif/i.test(t.competition);

const placeText = (t: Standing) => (t.lfcPos ? `${t.lfcPos} место из ${t.rows.length}` : null);

const StandingCard = ({ t }: { t: Standing }) => {
    const mobile = useIsMobile();
    const p = usePalette();
    const medal = hasMedal(t) ? ["🥇", "🥈", "🥉"][t.lfcPos! - 1] + " " : "";
    return (
        <Card
            title={
                <Flex vertical gap={2}>
                    <Flex align="center" gap={8} wrap>
                        <span>{t.competition}</span>
                        {placeText(t) && (
                            <Tag style={{ marginInlineEnd: 0, ...(hasMedal(t) ? p.tags.W : {}) }}>
                                {medal}
                                {placeText(t)}
                            </Tag>
                        )}
                    </Flex>
                    {t.note && (
                        <Typography.Text type="secondary" style={{ fontSize: 13, fontWeight: 400 }}>
                            {t.note}
                        </Typography.Text>
                    )}
                </Flex>
            }
            styles={{ header: { paddingBlock: 12 }, title: { whiteSpace: "normal", overflow: "visible" }, body: { padding: 0 } }}
            style={{ overflow: "hidden" }}
        >
            <Table<StandingRow>
                size="small"
                rowKey={(r) => `${r.pos}-${r.team}`}
                dataSource={t.rows}
                columns={columns(t, mobile)}
                pagination={false}
                rowClassName={(r) => (isLfcTeam(r.team) ? "lfc-standing-me" : "")}
                tableLayout="fixed"
            />
            <div style={{ padding: "8px 16px", borderTop: "1px solid var(--lfc-border)", fontSize: 12 }}>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    Источник:{" "}
                    {t.url ? (
                        <a href={t.url} target="_blank" rel="noreferrer">
                            {t.source}
                        </a>
                    ) : (
                        t.source
                    )}
                </Typography.Text>
            </div>
        </Card>
    );
};

export const StandingsSection = () => {
    const [season, setSeason] = useState(seasonList[0]?.value ?? "");
    const tables = standings.filter((s) => seasonKey(s) === season);
    return (
        <Flex vertical gap={16}>
            <SectionTitle
                id="standings"
                title="Турнирные таблицы"
                extra={
                    <Select
                        aria-label="Сезон"
                        value={season}
                        onChange={setSeason}
                        options={seasonList}
                        style={{ minWidth: 200 }}
                        popupMatchSelectWidth={false}
                    />
                }
            />
            {tables.map((t) => (
                <StandingCard key={t.id} t={t} />
            ))}
        </Flex>
    );
};
