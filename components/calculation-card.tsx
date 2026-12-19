"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Calculation, Stufe, maxAnswerFor } from "@/lib/types";

export function CalculationCard({
  calculation,
  stufe,
  onAnswer,
  onBack,
  onCancel,
}: {
  calculation: Calculation;
  stufe: Stufe;
  onAnswer: (answer: number) => void;
  onBack?: (() => void) | null;
  onCancel?: () => void;
}) {
  const maxAnswer = maxAnswerFor(stufe);
  // Up to 20 a grid of all possible answers fits on screen; beyond that, type the answer on a keypad.
  const useKeypad = maxAnswer > 20;
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  const handleAnswer = useCallback(
    (n: number) => {
      if (selectedAnswer !== null) return;
      setSelectedAnswer(n);
      setTimeout(() => onAnswer(n), 120);
    },
    [onAnswer, selectedAnswer]
  );

  const navButtons = (
    <>
      {onBack !== undefined && (
        <button
          onClick={onBack ?? undefined}
          disabled={!onBack}
          className={`py-3 font-bold rounded-xl text-2xl ${
            onBack
              ? "bg-amber-200 text-amber-600 active:bg-amber-300"
              : "bg-gray-100 text-gray-300"
          }`}
        >
          ←
        </button>
      )}
      {onCancel && (
        <button
          onClick={onCancel}
          className="py-3 font-bold rounded-xl bg-red-200 text-red-600 active:bg-red-300 text-2xl"
        >
          ✕
        </button>
      )}
    </>
  );

  return (
    <div className="flex flex-col items-center gap-4 w-full animate-fade-in">
      {useKeypad ? (
        <Keypad
          calculation={calculation}
          maxAnswer={maxAnswer}
          selectedAnswer={selectedAnswer}
          onSubmit={handleAnswer}
          navButtons={navButtons}
        />
      ) : (
        <AnswerGrid
          calculation={calculation}
          maxAnswer={maxAnswer}
          selectedAnswer={selectedAnswer}
          onSubmit={handleAnswer}
          navButtons={navButtons}
        />
      )}
    </div>
  );
}

type InputProps = {
  calculation: Calculation;
  maxAnswer: number;
  selectedAnswer: number | null;
  onSubmit: (n: number) => void;
  navButtons: React.ReactNode;
};

function Problem({ calculation, answer }: { calculation: Calculation; answer?: string }) {
  return (
    <div className="text-5xl font-bold bg-amber-50 px-8 py-4 rounded-2xl">
      {calculation.a} {calculation.op} {calculation.b} ={" "}
      <span className={answer ? "text-sky-600" : "text-amber-500"}>{answer || "?"}</span>
    </div>
  );
}

function AnswerGrid({ calculation, maxAnswer, selectedAnswer, onSubmit, navButtons }: InputProps) {
  const answers = Array.from({ length: maxAnswer + 1 }, (_, i) => i);
  const keyBuffer = useRef("");
  const keyTimer = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key < "0" || e.key > "9") return;
      keyBuffer.current += e.key;
      if (keyTimer.current) clearTimeout(keyTimer.current);

      const buf = keyBuffer.current;
      const maxDigits = String(maxAnswer).length;
      const firstDigit = parseInt(buf[0], 10);
      const couldBeMultiDigit = firstDigit * 10 <= maxAnswer;
      if (buf.length >= maxDigits || (buf.length === 1 && !couldBeMultiDigit)) {
        const n = parseInt(buf, 10);
        keyBuffer.current = "";
        if (n <= maxAnswer) onSubmit(n);
      } else {
        keyTimer.current = setTimeout(() => {
          const n = parseInt(keyBuffer.current, 10);
          keyBuffer.current = "";
          if (n <= maxAnswer) onSubmit(n);
        }, 200);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (keyTimer.current) clearTimeout(keyTimer.current);
    };
  }, [onSubmit, maxAnswer]);

  return (
    <>
      <Problem calculation={calculation} />
      <div
        className={`grid w-full max-w-sm mt-2 px-4 ${
          maxAnswer <= 10
            ? "grid-cols-3 gap-2 text-4xl"
            : "grid-cols-4 gap-2 text-3xl"
        }`}
        style={{ touchAction: "none" }}
      >
        {answers.map((n) => (
          <button
            key={n}
            onClick={() => onSubmit(n)}
            className={`py-3 font-bold rounded-xl transition-colors ${
              selectedAnswer === n
                ? "bg-sky-400 text-white"
                : "bg-sky-100 active:bg-sky-300"
            }`}
          >
            {n}
          </button>
        ))}
        {navButtons}
      </div>
    </>
  );
}

function Keypad({ calculation, maxAnswer, selectedAnswer, onSubmit, navButtons }: InputProps) {
  const [input, setInput] = useState("");
  const maxDigits = String(maxAnswer).length;

  const type = useCallback(
    (digit: string) => {
      if (selectedAnswer !== null) return;
      setInput((prev) => {
        const next = prev === "0" ? digit : prev + digit;
        if (next.length > maxDigits || parseInt(next, 10) > maxAnswer) return prev;
        return next;
      });
    },
    [maxAnswer, maxDigits, selectedAnswer]
  );

  const erase = useCallback(() => setInput((prev) => prev.slice(0, -1)), []);

  const submit = useCallback(() => {
    if (input === "") return;
    onSubmit(parseInt(input, 10));
  }, [input, onSubmit]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key >= "0" && e.key <= "9") type(e.key);
      else if (e.key === "Backspace") erase();
      else if (e.key === "Enter") submit();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [type, erase, submit]);

  const digitClass = "py-3 font-bold rounded-xl transition-colors bg-sky-100 active:bg-sky-300";

  return (
    <>
      <Problem calculation={calculation} answer={input} />
      <div
        className="grid w-full max-w-sm mt-2 px-4 grid-cols-3 gap-2 text-4xl"
        style={{ touchAction: "none" }}
      >
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} onClick={() => type(d)} className={digitClass}>
            {d}
          </button>
        ))}
        <button
          onClick={erase}
          disabled={input === ""}
          aria-label="Löschen"
          className={`py-3 font-bold rounded-xl text-3xl ${
            input === "" ? "bg-gray-100 text-gray-300" : "bg-sky-100 text-sky-700 active:bg-sky-300"
          }`}
        >
          ⌫
        </button>
        <button onClick={() => type("0")} className={digitClass}>
          0
        </button>
        <button
          onClick={submit}
          disabled={input === ""}
          className={`py-3 font-bold rounded-xl text-3xl transition-colors ${
            selectedAnswer !== null
              ? "bg-sky-400 text-white"
              : input === ""
                ? "bg-gray-100 text-gray-300"
                : "bg-green-500 text-white active:bg-green-600"
          }`}
        >
          OK
        </button>
        {navButtons}
      </div>
    </>
  );
}
