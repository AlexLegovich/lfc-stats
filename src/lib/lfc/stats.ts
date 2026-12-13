// Готовые функции для подсчёта статистики. Работают и в React, и в Next.js.
import type { Match, Player, Appearance, Sport, Standing } from "@/lib/lfc/types";
import matchesJson from "@/data/matches.json";
import playersJson from "@/data/players.json";
import appearancesJson from "@/data/appearances.json";
import standingsJson from "@/data/standings.json";

export const matches = matchesJson as Match[];
export const players = playersJson as Player[];
export const appearances = appearancesJson as Appearance[];
/** Турнирные таблицы, от новых сезонов к старым */
export const standings = standingsJson as Standing[];

export const isLfcTeam = (team: string) => /^L\.?\s?F\.?\s?C\.?$/i.test(team.trim());

const playerById = new Map(players.map((p) => [p.id, p]));
const matchById = new Map(matches.map((m) => [m.id, m]));

export interface Filter {
  sport?: Sport;
  season?: string;
}

const fit = (m: Match, f: Filter = {}) =>
  (!f.sport || m.sport === f.sport) && (!f.season || m.season === f.season);

/** Все сезоны по порядку: [{ sport, season }] */
export function seasons() {
  const seen = new Map<string, { sport: Sport; season: string; firstDate: string }>();
  for (const m of matches) {
    const k = m.sport + "|" + m.season;
    if (!seen.has(k)) seen.set(k, { sport: m.sport, season: m.season, firstDate: m.date });
  }
  return [...seen.values()].sort((a, b) => a.firstDate.localeCompare(b.firstDate));
}

/** Сводка: игры, В/Н/П, мячи, очки за игру */
export function summary(f: Filter = {}) {
  const list = matches.filter((m) => m.result && fit(m, f));
  const s = { played: list.length, W: 0, D: 0, L: 0, goalsFor: 0, goalsAgainst: 0 };
  for (const m of list) {
    s[m.result!]++;
    if (!m.technical) {
      s.goalsFor += m.goalsFor ?? 0;
      s.goalsAgainst += m.goalsAgainst ?? 0;
    }
  }
  const pointsPerGame = s.played ? (3 * s.W + s.D) / s.played : 0;
  const winPct = s.played ? (s.W / s.played) * 100 : 0;
  return { ...s, pointsPerGame, winPct };
}

/** Форма по сезонам — данные для графика */
export function formBySeason(sport?: Sport) {
  return seasons()
    .filter((s) => !sport || s.sport === sport)
    .map((s) => ({ ...s, ...summary({ sport: s.sport, season: s.season }) }));
}

/** Бомбардиры (только матчи, где есть данные по игрокам) */
export function topScorers(f: Filter = {}, limit = 20) {
  const agg = new Map<string, { player: Player; goals: number; assists: number; games: number }>();
  for (const a of appearances) {
    const m = matchById.get(a.matchId);
    if (!m || !fit(m, f)) continue;
    const p = playerById.get(a.playerId)!;
    const o = agg.get(a.playerId) ?? { player: p, goals: 0, assists: 0, games: 0 };
    o.goals += a.goals;
    o.assists += a.assists;
    o.games++;
    agg.set(a.playerId, o);
  }
  return [...agg.values()]
    .sort((x, y) => y.goals - x.goals || y.assists - x.assists)
    .slice(0, limit);
}

/** Все матчи игрока */
export function playerMatches(playerId: string) {
  return appearances
    .filter((a) => a.playerId === playerId)
    .map((a) => ({ ...a, match: matchById.get(a.matchId)! }))
    .sort((x, y) => x.match.date.localeCompare(y.match.date));
}

/** Личные встречи с соперником */
export function headToHead(opponent: string) {
  const list = matches.filter((m) => m.opponent === opponent);
  const played = list.filter((m) => m.result);
  return {
    matches: list,
    W: played.filter((m) => m.result === "W").length,
    D: played.filter((m) => m.result === "D").length,
    L: played.filter((m) => m.result === "L").length,
  };
}

// ---- помощники для интерфейса ----

export const sportLabel = (s: Sport) => (s === "futsal" ? "Футзал" : "Мини-футбол");

/** Ключ сезона для фильтров: "futsal|2024/25" */
export const seasonKey = (s: { sport: Sport; season: string }) => `${s.sport}|${s.season}`;

export const parseSeasonKey = (key: string): Filter => {
    if (!key) return {};
    const [sport, season] = key.split("|");
    return { sport: sport as Sport, season };
};

export const seasonOptions = () => [
    { label: "Все сезоны", value: "" },
    ...seasons().slice().reverse().map((s) => ({ label: `${s.season} — ${sportLabel(s.sport).toLowerCase()}`, value: seasonKey(s) })),
];

export const formatDate = (iso: string) => iso.split("-").reverse().join(".");

export const getPlayer = (id: string) => playerById.get(id);

export const resultLabel = { W: "Победа", D: "Ничья", L: "Поражение" } as const;

export const scoreText = (m: Match) => {
    if (m.technical) return m.result === "W" ? "+:− тех." : "−:+ тех.";
    if (m.goalsFor === null) return "—";
    const pen = m.penaltiesFor !== null ? ` (пен. ${m.penaltiesFor}:${m.penaltiesAgainst})` : "";
    return `${m.goalsFor}:${m.goalsAgainst}${pen}`;
};
