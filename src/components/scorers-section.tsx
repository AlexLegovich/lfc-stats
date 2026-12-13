"use client";

import { Alert, Button, Card, Col, Drawer, Flex, Row, Statistic, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useMemo, useState } from "react";
import { LoadMore, MatchesTable, SeasonSelect, SectionTitle, useIsMobile, useLoadMore } from "@/components/ui";
import { appearances, getPlayer, matches, parseSeasonKey, playerMatches, topScorers } from "@/lib/lfc/stats";

const STEP = 15;
type SortKey = "goals" | "assists" | "games" | "gpg";
type ScorerRow = ReturnType<typeof topScorers>[number] & { rank: number; id: string };

const PlayerDrawer = ({ playerId, onClose }: { playerId: string | null; onClose: () => void }) => {
    const mobile = useIsMobile();
    const player = playerId ? getPlayer(playerId) : undefined;
    const games = playerId ? playerMatches(playerId) : [];
    const goals = games.reduce((n, g) => n + g.goals, 0);
    const assists = games.reduce((n, g) => n + g.assists, 0);
    const played = games.filter((g) => g.match.result);
    const wins = played.filter((g) => g.match.result === "W").length;
    // Только матчи с голом или передачей
    const rows = games
        .filter((g) => g.goals > 0 || g.assists > 0)
        .map((g) => g.match)
        .sort((a, b) => b.date.localeCompare(a.date));
    const goalsOf = new Map(games.map((g) => [g.matchId, g]));

    return (
        <Drawer open={!!player} onClose={onClose} size={mobile ? "100%" : 760} title={player?.name} destroyOnHidden>
            {player && (
                <Flex vertical gap={16}>
                    {player.aliases.length > 0 && <Typography.Text type="secondary">В протоколах также: {player.aliases.join(", ")}</Typography.Text>}
                    <Row gutter={[12, 12]}>
                        <Col xs={12} md={6}>
                            <Card size="small">
                                <Statistic title="Голы" value={goals} styles={{ content: { fontWeight: 600 } }} />
                            </Card>
                        </Col>
                        <Col xs={12} md={6}>
                            <Card size="small">
                                <Statistic title="Передачи" value={assists} styles={{ content: { fontWeight: 600 } }} />
                            </Card>
                        </Col>
                        <Col xs={12} md={6}>
                            <Card size="small">
                                <Statistic title="Игры" value={games.length} styles={{ content: { fontWeight: 600 } }} />
                            </Card>
                        </Col>
                        <Col xs={12} md={6}>
                            <Card size="small">
                                <Statistic
                                    title="Победы в его играх"
                                    value={played.length ? Math.round((wins / played.length) * 100) : 0}
                                    suffix="%"
                                    styles={{ content: { fontWeight: 600 } }}
                                />
                            </Card>
                        </Col>
                    </Row>
                    <Typography.Text strong>Матчи с голами и передачами · {rows.length}</Typography.Text>
                    <MatchesTable
                        rows={rows}
                        step={15}
                        extraColumn={{
                            title: "Г/П",
                            render: (m) => {
                                const g = goalsOf.get(m.id);
                                return g ? `${g.goals || "—"}/${g.assists || "—"}` : "—";
                            },
                        }}
                    />
                </Flex>
            )}
        </Drawer>
    );
};

export const ScorersSection = () => {
    const [season, setSeason] = useState("");
    const [playerId, setPlayerId] = useState<string | null>(null);
    const [sort, setSort] = useState<{ key: SortKey; order: "descend" | "ascend" }>({ key: "goals", order: "descend" });
    const mobile = useIsMobile();
    const filter = parseSeasonKey(season);

    const rows: ScorerRow[] = useMemo(() => {
        const base = topScorers(parseSeasonKey(season), 1000)
            .filter((r) => r.goals > 0 || r.assists > 0)
            .map((r, i) => ({ ...r, rank: i + 1, id: r.player.id }));
        const val = (r: ScorerRow) => (sort.key === "gpg" ? r.goals / Math.max(1, r.games) : r[sort.key]);
        return base.sort((a, b) => (sort.order === "descend" ? val(b) - val(a) : val(a) - val(b)) || a.rank - b.rank);
    }, [season, sort]);
    const { shown, more } = useLoadMore(rows.length, STEP, season);
    const sortOrder = (key: SortKey) => (sort.key === key ? sort.order : null);

    const pool = matches.filter((m) => m.result && (!filter.sport || m.sport === filter.sport) && (!filter.season || m.season === filter.season));
    const withData = new Set(appearances.map((a) => a.matchId));
    const covered = pool.filter((m) => withData.has(m.id)).length;

    const num = (key: SortKey, title: string, short: string, width: number) => ({
        title: mobile ? short : title,
        key,
        width: mobile ? 44 : width,
        align: "right" as const,
        sorter: true,
        sortOrder: sortOrder(key),
        sortDirections: ["descend" as const, "ascend" as const, "descend" as const],
    });
    const columns: ColumnsType<ScorerRow> = [
        { title: "#", dataIndex: "rank", width: mobile ? 40 : 56, render: (v: number) => <Typography.Text type="secondary">{v}</Typography.Text> },
        {
            title: "Игрок",
            key: "name",
            render: (_, r) => (
                <Button
                    type="link"
                    onClick={() => setPlayerId(r.id)}
                    style={{ padding: 0, height: "auto", fontWeight: 600, whiteSpace: "normal", textAlign: "left", fontSize: 14 }}
                >
                    {r.player.name}
                </Button>
            ),
        },
        { ...num("goals", "Голы", "Г", 90), render: (_, r) => <Typography.Text strong style={{ fontSize: mobile ? 14 : 16 }}>{r.goals}</Typography.Text> },
        { ...num("assists", "Передачи", "П", 110), render: (_, r) => r.assists },
        { ...num("games", "Игры", "И", 90), render: (_, r) => r.games },
        ...(mobile ? [] : [{ ...num("gpg", "Голов за игру", "", 140), render: (_: unknown, r: ScorerRow) => (r.games ? (r.goals / r.games).toFixed(2) : "—") }]),
    ];

    return (
        <Flex vertical gap={16}>
            <SectionTitle id="scorers" title="Бомбардиры" extra={<SeasonSelect value={season} onChange={setSeason} />} />
            <Alert
                type="info"
                showIcon
                title={`Авторы голов известны в ${covered} из ${pool.length} матчей`}
                description={`В остальных матчах авторы голов не указаны, поэтому рейтинг неполный. Нажмите на игрока, чтобы увидеть его матчи.${mobile ? " Г — голы, П — передачи, И — игры." : ""}`}
            />
            <Card styles={{ body: { padding: 0 } }}>
                <Table<ScorerRow>
                    rowKey="id"
                    size="middle"
                    columns={columns}
                    dataSource={rows.slice(0, shown)}
                    pagination={false}
                    tableLayout={mobile ? "fixed" : "auto"}
                    showSorterTooltip={false}
                    onChange={(_p, _f, sorter) => {
                        const one = Array.isArray(sorter) ? sorter[0] : sorter;
                        const key = (one?.columnKey as SortKey) ?? "goals";
                        setSort({ key, order: one?.order === "ascend" ? "ascend" : "descend" });
                    }}
                    locale={{ emptyText: "По этому сезону нет протоколов с авторами голов" }}
                />
                <LoadMore shown={shown} total={rows.length} step={STEP} onMore={more} />
            </Card>
            <PlayerDrawer playerId={playerId} onClose={() => setPlayerId(null)} />
        </Flex>
    );
};
