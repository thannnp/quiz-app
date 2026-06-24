"use client";

import { useState } from "react";
import { buildQuiz, type Question } from "@/lib/questions";

type Phase = "start" | "playing" | "result";

export default function Home() {
  const [phase, setPhase] = useState<Phase>("start");
  const [quiz, setQuiz] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(string | null)[]>([]);

  function startGame() {
    const fresh = buildQuiz();
    setQuiz(fresh);
    setAnswers(Array(fresh.length).fill(null));
    setCurrent(0);
    setPhase("playing");
  }

  function selectOption(option: string) {
    setAnswers((prev) => {
      const next = [...prev];
      next[current] = option;
      return next;
    });
  }

  function goNext() {
    if (current < quiz.length - 1) {
      setCurrent((c) => c + 1);
    } else {
      setPhase("result");
    }
  }

  if (phase === "start") {
    return (
      <Shell>
        <div className="text-center">
          <div className="mb-4 text-5xl">🧠</div>
          <h1 className="mb-3 text-3xl font-bold text-slate-800">
            ควิซความรู้ทั่วไป
          </h1>
          <p className="mb-8 text-slate-500">
            ตอบคำถาม 10 ข้อ คละหมวด แล้วมาดูกันว่าคุณจะได้กี่คะแนน
          </p>
          <button
            onClick={startGame}
            className="rounded-full bg-indigo-600 px-8 py-3 text-lg font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 active:scale-95"
          >
            เริ่มเล่น
          </button>
        </div>
      </Shell>
    );
  }

  if (phase === "playing") {
    const q = quiz[current];
    const selected = answers[current];
    const isLast = current === quiz.length - 1;
    const progress = ((current + 1) / quiz.length) * 100;

    return (
      <Shell>
        {/* progress */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-sm text-slate-500">
            <span>
              ข้อ {current + 1} / {quiz.length}
            </span>
            <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-medium text-indigo-600">
              {q.category}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <h2 className="mb-6 text-xl font-semibold leading-relaxed text-slate-800">
          {q.question}
        </h2>

        <div className="flex flex-col gap-3">
          {q.options.map((option) => {
            const active = selected === option;
            return (
              <button
                key={option}
                onClick={() => selectOption(option)}
                className={`rounded-xl border-2 px-4 py-3 text-left text-slate-700 transition ${
                  active
                    ? "border-indigo-500 bg-indigo-50 font-medium text-indigo-700"
                    : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        <button
          onClick={goNext}
          disabled={selected === null}
          className="mt-8 w-full rounded-full bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isLast ? "ดูผลคะแนน" : "ถัดไป"}
        </button>
      </Shell>
    );
  }

  // phase === "result"
  const score = quiz.reduce(
    (sum, q, i) => (answers[i] === q.answer ? sum + 1 : sum),
    0,
  );

  return (
    <Shell>
      <Result quiz={quiz} answers={answers} score={score} onReplay={startGame} />
    </Shell>
  );
}

function Result({
  quiz,
  answers,
  score,
  onReplay,
}: {
  quiz: Question[];
  answers: (string | null)[];
  score: number;
  onReplay: () => void;
}) {
  const total = quiz.length;
  const { emoji, message } = verdict(score, total);

  return (
    <div>
      <div className="mb-8 text-center">
        <div className="mb-3 text-5xl">{emoji}</div>
        <p className="text-slate-500">คะแนนของคุณ</p>
        <p className="my-1 text-5xl font-bold text-indigo-600">
          {score}
          <span className="text-2xl font-medium text-slate-400"> / {total}</span>
        </p>
        <p className="mt-2 font-medium text-slate-700">{message}</p>
      </div>

      <h3 className="mb-3 text-sm font-semibold text-slate-500">ทบทวนคำตอบ</h3>
      <ol className="flex flex-col gap-3">
        {quiz.map((q, i) => {
          const picked = answers[i];
          const correct = picked === q.answer;
          return (
            <li
              key={q.id}
              className={`rounded-xl border p-4 ${
                correct
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-rose-200 bg-rose-50"
              }`}
            >
              <div className="mb-1 flex items-start gap-2">
                <span className="text-lg leading-none">
                  {correct ? "✅" : "❌"}
                </span>
                <span className="font-medium text-slate-800">
                  {i + 1}. {q.question}
                </span>
              </div>
              <p className="ml-7 text-sm text-slate-600">
                คำตอบที่ถูก:{" "}
                <span className="font-medium text-emerald-700">{q.answer}</span>
              </p>
              {!correct && (
                <p className="ml-7 text-sm text-slate-600">
                  คุณตอบ:{" "}
                  <span className="font-medium text-rose-700">
                    {picked ?? "ไม่ได้ตอบ"}
                  </span>
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <button
        onClick={onReplay}
        className="mt-8 w-full rounded-full bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 active:scale-95"
      >
        เล่นอีกครั้ง
      </button>
    </div>
  );
}

function verdict(
  score: number,
  total: number,
): { emoji: string; message: string } {
  const ratio = score / total;
  if (ratio >= 0.8) return { emoji: "🏆", message: "เก่งมาก! ความรู้แน่นจริง" };
  if (ratio >= 0.5) return { emoji: "👍", message: "ทำได้ดีเลย ลองอีกครั้งสิ" };
  return { emoji: "💪", message: "ไม่เป็นไร ลองใหม่อีกครั้งนะ" };
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-full flex-1 items-center justify-center bg-gradient-to-b from-slate-50 to-indigo-50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8">
        {children}
      </div>
    </main>
  );
}
