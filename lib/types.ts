export type Op = "+" | "-" | "·";

export type Stufe = 1 | 2 | 3 | 4;

export const STUFEN: Stufe[] = [1, 2, 3, 4];

export const STUFE_LABELS: Record<Stufe, string> = {
  1: "Addition bis 10",
  2: "+ und − bis 10",
  3: "+ und − bis 20",
  4: "Einmaleins",
};

export const STUFE_SUBTITLES: Record<Stufe, string> = {
  1: "Plus bis 10",
  2: "Plus & Minus bis 10",
  3: "Plus & Minus bis 20",
  4: "Einmaleins (Mal bis 10 · 10)",
};

/** Largest possible answer for a Stufe (used to size the answer input). */
export function maxAnswerFor(stufe: Stufe): number {
  if (stufe <= 2) return 10;
  if (stufe === 3) return 20;
  return 100;
}

export type Calculation = {
  a: number;
  b: number;
  op: Op;
  answer: number;
};

export type CalculationWithInput = Calculation & {
  playerAnswer?: number;
};

export type Player = {
  id: string;
  name: string;
};

export type Round = {
  id: string;
  player_id: string;
  stufe: Stufe;
  started_at: string;
  finished_at: string | null;
  correct_count: number | null;
  calculations: CalculationWithInput[];
  battle_id: string | null;
};

export type Battle = {
  id: string;
  challenger_id: string;
  opponent_id: string | null;
  stufe: Stufe;
  calculations: Calculation[];
  created_at: string;
};

export type LeaderboardEntry = {
  player_id: string;
  name: string;
  stufe: Stufe;
  best_time: string;
  best_date: string;
};

export type PracticeLeaderboardEntry = {
  player_id: string;
  name: string;
  stufe: Stufe;
  rounds_count: number;
};
