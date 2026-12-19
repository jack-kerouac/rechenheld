import { Calculation, Stufe } from "./types";

export function generateCalculations(
  stufe: Stufe,
  count: number
): Calculation[] {
  const pool = buildPool(stufe);
  shuffle(pool);
  // Trivial problems (a 0 operand, or a factor of 1) are a large share of the pool; allow at most one per round.
  const firstTrivial = pool.find(isTrivial);
  return pool
    .filter((c) => c === firstTrivial || !isTrivial(c))
    .slice(0, count);
}

function isTrivial(c: Calculation): boolean {
  if (c.op === "·") return c.a === 1 || c.b === 1;
  return c.a === 0 || c.b === 0;
}

function buildPool(stufe: Stufe): Calculation[] {
  const pool: Calculation[] = [];

  if (stufe === 4) {
    // Kleines Einmaleins: factors 1–10.
    for (let a = 1; a <= 10; a++) {
      for (let b = 1; b <= 10; b++) {
        pool.push({ a, b, op: "·", answer: a * b });
      }
    }
    return pool;
  }

  const range = stufe <= 2 ? 10 : 20;

  for (let a = 0; a <= range; a++) {
    for (let b = 0; b <= range - a; b++) {
      pool.push({ a, b, op: "+", answer: a + b });
    }
  }

  if (stufe >= 2) {
    for (let a = 0; a <= range; a++) {
      for (let b = 0; b <= a; b++) {
        pool.push({ a, b, op: "-", answer: a - b });
      }
    }
  }

  return pool;
}

function shuffle(arr: unknown[]): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}
