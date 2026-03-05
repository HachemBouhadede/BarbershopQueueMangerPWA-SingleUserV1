"use client";

import type { QueueEntry } from "@/lib/queue-types";

type QueueBoardProps = {
  serving: QueueEntry | null;
  waiting: QueueEntry[];
  activeEntry: QueueEntry | null;
};

export function QueueBoard({ serving, waiting, activeEntry }: QueueBoardProps) {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <article className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-semibold">Now Serving</h2>
        <p className="mt-3 text-2xl font-bold text-slate-900">{serving?.full_name ?? "No one right now"}</p>
      </article>

      <article className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-semibold">Waiting Queue</h2>
        {waiting.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">No approved clients waiting.</p>
        ) : (
          <ol className="mt-3 space-y-2">
            {waiting.map((entry, index) => {
              const isYou = activeEntry?.id === entry.id;
              return (
                <li
                  key={entry.id}
                  className={`flex items-center justify-between rounded-md border px-3 py-2 ${
                    isYou ? "border-sky-300 bg-sky-50" : "border-slate-200"
                  }`}
                >
                  <span className="font-medium text-slate-900">#{index + 1} {entry.full_name}</span>
                  {isYou ? <span className="text-xs font-semibold text-sky-700">You</span> : null}
                </li>
              );
            })}
          </ol>
        )}
      </article>
    </section>
  );
}
