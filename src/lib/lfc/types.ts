// Типы для data/*.json

export type Sport = "futsal" | "minifootball";
export type Result = "W" | "D" | "L";

export interface Match {
  id: number;                 // id матча на minijalgpall.ee
  date: string;               // "YYYY-MM-DD"
  season: string;             // "2024/25" (футзал) или "2025" (мини-футбол)
  sport: Sport;
  competition: string | null; // "Grandliiga 2B", "Qualification", ...
  competitionId: string | null;
  isHome: boolean;
  opponent: string;
  goalsFor: number | null;    // голы L.F.C.; null — тех. результат или нет счёта
  goalsAgainst: number | null;
  penaltiesFor: number | null;     // серия пенальти, если была
  penaltiesAgainst: number | null;
  result: Result | null;      // null — матч не сыгран / нет результата
  technical: boolean;         // технический результат (на сайте "X")
  status: "played" | "no_result" | "scheduled";
  url: string;
  protocolUrl: string | null; // протокол в Google Sheets
  hasPlayerData: boolean;     // есть ли голы/составы по игрокам
}

export interface Player {
  id: string;        // slug, например "vladimir-maslov"
  name: string;
  aliases: string[]; // другие написания имени в протоколах
}

export interface Appearance {
  matchId: number;
  playerId: string;
  goals: number;
  assists: number;
  source: "protocol" | "site";
}

/** Строка турнирной таблицы. У таблиц IAFA «по этапам» вместо И/В/Н/П — очки за этапы (stages). */
export interface StandingRow {
  pos: number;
  team: string;
  p?: number;
  w?: number;
  d?: number;
  l?: number;
  gf?: number;
  ga?: number;
  stages?: number[];
  pts: number;
}

export interface Standing {
  id: string;
  sport: Sport;
  season: string;
  competition: string;   // "Grandliiga 2B", "IAFA · Winter Season 7", ...
  source: string;        // "minijalgpall.ee", "sem.ee (архив)", "iafa.eu (архив)"
  url: string | null;
  note?: string;         // «Сезон прерван» и т. п.
  lfcPos: number | null;
  rows: StandingRow[];
}
