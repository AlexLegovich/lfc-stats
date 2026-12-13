"use client";

import { Card, Collapse, Flex, Tag, Typography } from "antd";
import { useMemo, useState } from "react";
import { usePalette } from "@/components/providers";
import { MatchesTable, SeasonSelect, SectionTitle, WdlBar } from "@/components/ui";
import { matches, parseSeasonKey, seasonKey, seasons, sportLabel, summary } from "@/lib/lfc/stats";
import type { Match } from "@/lib/lfc/types";

/** «Игр 22 · Побед 11 · Ничьих 3 · Поражений 8 · Мячи 65:110» */
const SeasonStats = ({ s }: { s: ReturnType<typeof summary> }) => (
    <Typography.Text type="secondary" style={{ fontSize: 14, fontWeight: 400 }}>
        Игр <b>{s.played}</b> · Побед <b>{s.W}</b> · Ничьих <b>{s.D}</b> · Поражений <b>{s.L}</b> · Мячи <b>{s.goalsFor}:{s.goalsAgainst}</b>
    </Typography.Text>
);

const byDateDesc = (a: Match, b: Match) => b.date.localeCompare(a.date);

export const MatchesSection = () => {
    const [season, setSeason] = useState("");
    const p = usePalette();
    // Один сезон выбран — показываем его матчи списком
    const filter = parseSeasonKey(season);
    const seasonRows = useMemo(
        () => matches.filter((m) => m.sport === filter.sport && m.season === filter.season).sort(byDateDesc),
        [filter.sport, filter.season],
    );

    const s = summary(filter);
    const seasonList = seasons().slice().reverse();

    const items = seasonList
        .map((x) => {
            const rows = matches.filter((m) => m.sport === x.sport && m.season === x.season).sort(byDateDesc);
            const st = summary({ sport: x.sport, season: x.season });
            return {
                key: seasonKey(x),
                label: (
                    <Flex vertical gap={2}>
                        <Flex align="center" gap={10} wrap>
                            <Typography.Text strong style={{ fontSize: 16 }}>
                                {x.season}
                            </Typography.Text>
                            <Tag style={{ marginInlineEnd: 0, ...(x.sport === "futsal" ? p.futsalTag : {}) }}>
                                {sportLabel(x.sport)}
                            </Tag>
                        </Flex>
                        <SeasonStats s={st} />
                    </Flex>
                ),
                extra: (
                    <div className="lfc-hide-mobile" style={{ width: 160 }}>
                        <WdlBar W={st.W} D={st.D} L={st.L} />
                    </div>
                ),
                children: <MatchesTable rows={rows} showSeason={false} step={false} />,
            };
        });

    return (
        <Flex vertical gap={16}>
            <SectionTitle
                id="matches"
                title="Матчи"
                extra={<SeasonSelect value={season} onChange={setSeason} />}
            />

            {season ? (
                <Card
                    title={
                        <Flex vertical gap={4}>
                            <span>
                                {filter.season} · {sportLabel(filter.sport!)}
                            </span>
                            <SeasonStats s={s} />
                        </Flex>
                    }
                    styles={{
                        header: { paddingBlock: 12 },
                        title: { whiteSpace: "normal", overflow: "visible" },
                        body: { padding: 0 },
                    }}
                    style={{ overflow: "hidden" }}
                >
                    <MatchesTable rows={seasonRows} showSeason={false} step={false} />
                </Card>
            ) : (
                <Collapse accordion items={items} expandIconPlacement="start" size="large" style={{ background: "var(--lfc-surface)" }} />
            )}
        </Flex>
    );
};
