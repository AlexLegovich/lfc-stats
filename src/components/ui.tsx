"use client";

import { Button, Grid, Select, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { type ReactNode, useMemo, useState } from "react";
import { usePalette } from "@/components/providers";
import { formatDate, scoreText, seasonOptions, sportLabel } from "@/lib/lfc/stats";
import type { Match } from "@/lib/lfc/types";


/** Метка итога: контраст текста не ниже 4.5:1 в обеих темах */
const ResultTagBox = ({ result, children, compact }: { result: "W" | "D" | "L"; children: ReactNode; compact?: boolean }) => {
    const p = usePalette();
    return (
        <Tag style={{ ...p.tags[result], ...(compact ? { marginInlineEnd: 0, minWidth: 24, textAlign: "center", fontWeight: 600 } : {}) }}>{children}</Tag>
    );
};

export const ResultTag = ({ match }: { match: Match }) => {
    if (match.status === "scheduled") return <Tag>Скоро</Tag>;
    if (!match.result) return <Tag>Нет счёта</Tag>;
    const text = { W: "Победа", D: "Ничья", L: "Поражение" }[match.result];
    return <ResultTagBox result={match.result}>{text}</ResultTagBox>;
};

/** Полоска В/Н/П */
export const WdlBar = ({ W, D, L }: { W: number; D: number; L: number }) => {
    const n = Math.max(1, W + D + L);
    return (
        <div className="lfc-wdl" role="img" aria-label={`${W} побед, ${D} ничьих, ${L} поражений`}>
            <div style={{ width: `${(W / n) * 100}%`, background: "#22c55e" }} />
            <div style={{ width: `${(D / n) * 100}%`, background: "#f59e0b" }} />
            <div style={{ width: `${(L / n) * 100}%`, background: "#ef4444" }} />
        </div>
    );
};

export const SeasonSelect = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
    <Select aria-label="Сезон" value={value} onChange={onChange} options={seasonOptions()} style={{ minWidth: 200 }} popupMatchSelectWidth={false} />
);

export const SectionTitle = ({ id, title, extra }: { id: string; title: string; extra?: ReactNode }) => (
    <div id={id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, scrollMarginTop: 88 }}>
        <Typography.Title level={2} style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
            {title}
        </Typography.Title>
        {extra}
    </div>
);

type Row = Match;

/** Узкий экран (телефон): таблицы перестраиваются так, чтобы не было горизонтального скролла */
export const useIsMobile = () => Grid.useBreakpoint().md === false;

/** Кнопка «Показать ещё» под таблицей */
export const LoadMore = ({ shown, total, step, onMore }: { shown: number; total: number; step: number; onMore: () => void }) =>
    shown < total ? (
        <div style={{ padding: 12, textAlign: "center", borderTop: "1px solid var(--lfc-border)" }}>
            <Button onClick={onMore}>
                Показать ещё {Math.min(step, total - shown)} · {shown} из {total}
            </Button>
        </div>
    ) : null;

/** Показывает первые `step` строк и добавляет по `step` по кнопке. Сбрасывается при смене набора строк. */
export const useLoadMore = (total: number, step: number | false, resetKey: unknown) => {
    const [state, setState] = useState({ key: resetKey, shown: step || Infinity });
    const shown = state.key === resetKey ? state.shown : step || Infinity;
    return {
        shown: Math.min(shown, total),
        more: () => setState({ key: resetKey, shown: shown + (step || 0) }),
    };
};

const shortDate = (d: string) => formatDate(d).replace(/\.(\d{2})(\d{2})$/, ".$2");
const RESULT_LETTER = { W: "В", D: "Н", L: "П" } as const;

interface MatchesTableProps {
    rows: Row[];
    showSeason?: boolean;
    /** Сколько строк показывать сразу; false — все */
    step?: number | false;
    extraColumn?: { title: string; render: (m: Row) => ReactNode };
}

export const MatchesTable = ({ rows, showSeason = true, step = 20, extraColumn }: MatchesTableProps) => {
    const mobile = useIsMobile();
    const [order, setOrder] = useState<"descend" | "ascend">("descend");
    const sorted = useMemo(
        () => rows.slice().sort((a, b) => (order === "descend" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date))),
        [rows, order],
    );
    const { shown, more } = useLoadMore(sorted.length, step, `${rows.length}:${rows[0]?.id}:${rows.at(-1)?.id}`);

    const dateCol: ColumnsType<Row>[number] = {
        title: "Дата",
        dataIndex: "date",
        key: "date",
        width: mobile ? 78 : 110,
        sorter: true,
        sortOrder: order,
        sortDirections: ["descend", "ascend", "descend"],
        render: (d: string) => <span style={{ whiteSpace: "nowrap", fontSize: 14 }}>{mobile ? shortDate(d) : formatDate(d)}</span>,
    };
    const scoreCol: ColumnsType<Row>[number] = {
        title: "Счёт",
        key: "score",
        width: mobile ? 64 : 120,
        render: (_, m) => (
            <a href={m.protocolUrl ?? m.url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600, color: "var(--lfc-text)", whiteSpace: mobile ? "normal" : "nowrap" }}>
                {scoreText(m)}
            </a>
        ),
    };

    const resultCol: ColumnsType<Row>[number] = {
        title: "",
        key: "res",
        width: 40,
        render: (_, m) => {
            if (!m.result) return <Typography.Text type="secondary">—</Typography.Text>;
            return (
                <ResultTagBox result={m.result} compact>
                    {RESULT_LETTER[m.result]}
                </ResultTagBox>
            );
        },
    };

    // Телефон + доп. колонка (матчи игрока): всё о матче в одной ячейке — соперник, дата и сезон, счёт
    const compact = mobile && !!extraColumn;

    const columns: ColumnsType<Row> = compact
        ? [
              {
                  title: "Матч",
                  key: "match",
                  render: (_, m) => (
                      <div style={{ lineHeight: 1.35 }}>
                          <Typography.Text strong style={{ fontSize: 14 }}>
                              {m.opponent}
                          </Typography.Text>
                          <div style={{ minWidth: 0 }}>
                              <Typography.Text type="secondary" ellipsis style={{ fontSize: 12, display: "block" }}>
                                  {[shortDate(m.date), m.season, m.competition].filter(Boolean).join(" · ")}
                              </Typography.Text>
                          </div>
                          <a href={m.protocolUrl ?? m.url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600, fontSize: 14, color: "var(--lfc-text)" }}>
                              {scoreText(m)}
                          </a>
                      </div>
                  ),
              },
              resultCol,
          ]
        : mobile
        ? [
              dateCol,
              {
                  title: "Соперник",
                  key: "opponent",
                  render: (_, m) => (
                      <div style={{ lineHeight: 1.3 }}>
                          <Typography.Text strong style={{ fontSize: 14 }}>
                              {m.opponent}
                          </Typography.Text>
                          {/* Турнир и сезон — серой строкой; длинное название обрезается многоточием */}
                          <Typography.Text type="secondary" ellipsis style={{ fontSize: 12, display: "block" }}>
                              {[m.competition, showSeason ? m.season : null].filter(Boolean).join(" · ")}
                          </Typography.Text>
                      </div>
                  ),
              },
              scoreCol,
              resultCol,
          ]
        : [
              dateCol,
              {
                  title: "Турнир",
                  dataIndex: "competition",
                  render: (_, m) => (
                      <div>
                          <div>{m.competition ?? "Турнир не указан"}</div>
                          {showSeason && (
                              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                                  {sportLabel(m.sport)} · {m.season}
                              </Typography.Text>
                          )}
                      </div>
                  ),
              },
              {
                  title: "Соперник",
                  dataIndex: "opponent",
                  render: (_, m) => (
<Typography.Text strong>{m.opponent}</Typography.Text>
                  ),
              },
              scoreCol,
              { title: "Итог", key: "res", width: 120, render: (_, m) => <ResultTag match={m} /> },
          ];
    if (extraColumn)
        columns.push({ title: extraColumn.title, key: "extra", width: mobile ? 56 : 90, render: (_, m) => <span style={{ whiteSpace: "nowrap" }}>{extraColumn.render(m)}</span> });

    return (
        <>
            <Table<Row>
                rowKey="id"
                size="small"
                columns={columns}
                dataSource={sorted.slice(0, shown)}
                pagination={false}
                tableLayout={mobile ? "fixed" : "auto"}
                onChange={(_p, _f, s) => {
                    const one = Array.isArray(s) ? s[0] : s;
                    setOrder(one?.order === "ascend" ? "ascend" : "descend");
                }}
                showSorterTooltip={false}
            />
            <LoadMore shown={shown} total={sorted.length} step={step || 0} onMore={more} />
        </>
    );
};
