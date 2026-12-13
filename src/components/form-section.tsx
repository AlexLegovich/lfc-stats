"use client";

import { Card, Flex, Typography } from "antd";
import { useState } from "react";
import { Bar, CartesianGrid, Cell, ComposedChart, LabelList, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { LFC_BLUE, usePalette } from "@/components/providers";
import { SeasonSelect, SectionTitle } from "@/components/ui";
import { formatDate, formBySeason, matches, parseSeasonKey, scoreText, sportLabel, summary } from "@/lib/lfc/stats";

/**
 * Форма — средний результат от 0 до 100: победа = 100, ничья = 50, поражение = 0.
 * 50 — побед и поражений поровну, выше — побед больше, ниже — поражений больше.
 */
const formScore = (W: number, D: number, played: number) => (played ? Math.round(((W + D / 2) / played) * 100) : 0);
/** «Игр 22 · Побед 11 · Ничьих 3 · Поражений 8» — как в аккордеоне матчей */
const wdlText = (played: number, W: number, D: number, L: number) => `Игр ${played} · Побед ${W} · Ничьих ${D} · Поражений ${L}`;
const RESULT_TEXT = { W: "победа", D: "ничья", L: "поражение" } as const;

/** «2018/19» → «18/19», «2026» → «26» */
const shortSeason = (season: string) => season.replace(/\b20(\d{2})/g, "$1");

/** Подпись сезона в две строки: «18/19» и под ней «ф» или «м» */
const SeasonTick = ({ x, y, payload, fill }: { x?: number | string; y?: number | string; payload?: { value?: unknown }; fill: string }) => {
    const [season, sport] = String(payload?.value ?? "").split(" ");
    return (
        <text x={x} y={y} textAnchor="middle" fill={fill} fontSize={12}>
            <tspan x={x} dy={12}>
                {season}
            </tspan>
            <tspan x={x} dy={14}>
                {sport}
            </tspan>
        </text>
    );
};

const useChartStyle = () => {
    const p = usePalette();
    return {
        p,
        axis: { fontSize: 12, fill: p.text2 },
        tooltip: { contentStyle: { background: p.tooltipBg, borderColor: p.grid, borderRadius: 8 }, labelStyle: { color: p.text }, itemStyle: { color: p.text } },
    };
};

/** Все сезоны: столбик формы на каждый сезон */
const AllSeasonsChart = () => {
    const { p, axis, tooltip } = useChartStyle();
    const data = formBySeason().map((x) => ({
        label: `${shortSeason(x.season)} ${x.sport === "futsal" ? "ф" : "м"}`,
        form: formScore(x.W, x.D, x.played),
        note: `${x.season} · ${sportLabel(x.sport)} · ${wdlText(x.played, x.W, x.D, x.L)}`,
    }));
    return (
        <ResponsiveContainer width="100%" height={320}>
            <ComposedChart data={data} margin={{ top: 22, right: 8, bottom: 8, left: 0 }}>
                <CartesianGrid vertical={false} stroke={p.grid} />
                <XAxis dataKey="label" tick={(props) => <SeasonTick {...props} fill={p.text2} />} tickLine={false} axisLine={false} height={40} interval="preserveStartEnd" minTickGap={4} />
                <YAxis domain={[0, 100]} hide />
                <Tooltip {...tooltip} cursor={{ fill: p.grid, opacity: 0.4 }} formatter={(v) => [`${v} из 100`, "Форма"]} labelFormatter={(_, pl) => pl?.[0]?.payload?.note ?? ""} />
                <ReferenceLine y={50} stroke={p.text2} strokeDasharray="4 4" label={{ value: "поровну", position: "insideTopRight", fill: p.text2, fontSize: 12 }} />
                <Bar dataKey="form" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} legendType="none" tooltipType="none">
                    {data.map((d) => (
                        <Cell key={d.label} fill={d.form > 50 ? p.win : d.form < 50 ? p.loss : p.text2} fillOpacity={0.35} />
                    ))}
                </Bar>
                {/* Та же линия, что и в отдельном сезоне: форма сезона от точки к точке */}
                <Line dataKey="form" stroke={LFC_BLUE} strokeWidth={2.5} type="linear" dot={{ r: 3, fill: LFC_BLUE }} activeDot={{ r: 5 }} isAnimationActive={false}>
                    <LabelList dataKey="form" position="top" offset={8} fill={p.text2} fontSize={11} />
                </Line>
            </ComposedChart>
        </ResponsiveContainer>
    );
};

/** Один сезон: итоговое число и как средняя форма менялась от матча к матчу */
const SeasonChart = ({ filter }: { filter: ReturnType<typeof parseSeasonKey> }) => {
    const { p, axis, tooltip } = useChartStyle();
    const s = summary(filter);
    const score = formScore(s.W, s.D, s.played);
    const played = matches.filter((m) => m.result && m.sport === filter.sport && m.season === filter.season).sort((a, b) => a.date.localeCompare(b.date));
    let w = 0;
    let d = 0;
    const data = played.map((m, i) => {
        if (m.result === "W") w++;
        if (m.result === "D") d++;
        return {
            label: formatDate(m.date).slice(0, 5),
            form: formScore(w, d, i + 1),
            note: `${formatDate(m.date)} · ${m.opponent} · ${scoreText(m)}, ${RESULT_TEXT[m.result!]}`,
        };
    });
    const color = score > 50 ? p.win : score < 50 ? p.loss : p.text2;

    return (
        <Flex vertical gap={12}>
            <Flex align="baseline" gap={8} wrap>
                <Typography.Text type="secondary">Форма сезона:</Typography.Text>
                <Typography.Text strong style={{ fontSize: 16, color }}>
                    {score} из 100
                </Typography.Text>
                <Typography.Text type="secondary">
                    · {wdlText(s.played, s.W, s.D, s.L)}
                </Typography.Text>
            </Flex>
            <ResponsiveContainer width="100%" height={280}>
                <LineChart data={data} margin={{ top: 12, right: 12, bottom: 8, left: 0 }}>
                    <CartesianGrid vertical={false} stroke={p.grid} />
                    <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <YAxis domain={[0, 100]} hide />
                    <Tooltip {...tooltip} formatter={(v) => [`${v} из 100`, "Форма после матча"]} labelFormatter={(_, pl) => pl?.[0]?.payload?.note ?? ""} />
                    <ReferenceLine y={50} stroke={p.text2} strokeDasharray="4 4" />
                    <Line dataKey="form" stroke={LFC_BLUE} strokeWidth={2.5} type="linear" dot={{ r: 3, fill: LFC_BLUE }} activeDot={{ r: 5 }} />
                </LineChart>
            </ResponsiveContainer>
        </Flex>
    );
};

export const FormSection = () => {
    const [season, setSeason] = useState("");
    const filter = parseSeasonKey(season);

    return (
        <Flex vertical gap={16}>
            <SectionTitle id="form" title="Форма" extra={<SeasonSelect value={season} onChange={setSeason} />} />
            <Card>
                <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
                    Победа 100, ничья 50, поражение 0 — среднее за сезон.{season ? "" : " ф — футзал, м — мини-футбол."}
                </Typography.Paragraph>
                {season ? <SeasonChart filter={filter} /> : <AllSeasonsChart />}
            </Card>
        </Flex>
    );
};
