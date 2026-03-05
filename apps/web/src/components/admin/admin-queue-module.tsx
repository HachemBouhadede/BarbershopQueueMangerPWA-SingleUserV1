"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchAdminSnapshot, runAdminAction, type AdminQueueSnapshot } from "@/lib/admin-queue-api";
import type { QueueEntry } from "@/lib/queue-types";

const PIN_STORAGE_KEY = "mhb_admin_pin";

function readStoredPin(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(PIN_STORAGE_KEY) ?? "";
}

function savePin(pin: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PIN_STORAGE_KEY, pin);
}

function EntryCard({
  entry,
  onApprove,
  onServe,
  onComplete,
  onDelete,
  busy
}: {
  entry: QueueEntry;
  onApprove?: (id: string) => Promise<void>;
  onServe?: (id: string) => Promise<void>;
  onComplete?: (id: string) => Promise<void>;
  onDelete: (id: string, requiresWarning: boolean) => Promise<void>;
  busy: boolean;
}) {
  const warningDelete = entry.status === "serving" || entry.status === "completed";

  return (
    <li className="rounded-md border border-slate-200 bg-white p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-slate-900">{entry.full_name}</p>
          <p className="text-xs uppercase tracking-wide text-slate-500">{entry.status}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onApprove ? (
            <button className="rounded bg-emerald-600 px-2 py-1 text-xs font-semibold text-white disabled:opacity-60" disabled={busy} onClick={() => void onApprove(entry.id)}>Approve</button>
          ) : null}
          {onServe ? (
            <button className="rounded bg-sky-600 px-2 py-1 text-xs font-semibold text-white disabled:opacity-60" disabled={busy} onClick={() => void onServe(entry.id)}>Serve</button>
          ) : null}
          {onComplete ? (
            <button className="rounded bg-indigo-600 px-2 py-1 text-xs font-semibold text-white disabled:opacity-60" disabled={busy} onClick={() => void onComplete(entry.id)}>Complete</button>
          ) : null}
          <button className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white disabled:opacity-60" disabled={busy} onClick={() => void onDelete(entry.id, warningDelete)}>Delete</button>
        </div>
      </div>
    </li>
  );
}

export function AdminQueueModule() {
  const [pinInput, setPinInput] = useState("");
  const [adminPin, setAdminPin] = useState("");
  const [snapshot, setSnapshot] = useState<AdminQueueSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyMap, setBusyMap] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  const loadSnapshot = useCallback(async (pin: string) => {
    if (!pin) return;
    setLoading(true);
    setError(null);

    try {
      const nextSnapshot = await fetchAdminSnapshot(pin);
      setSnapshot(nextSnapshot);
    } catch (err) {
      setSnapshot(null);
      setError(err instanceof Error ? err.message : "failed_to_load_admin_snapshot");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const stored = readStoredPin();
    if (!stored) return;
    setPinInput(stored);
    setAdminPin(stored);
    void loadSnapshot(stored);
  }, [loadSnapshot]);

  async function applyAction(entryId: string, action: "approve" | "serve" | "complete" | "delete", confirmDelete = false) {
    if (!adminPin) {
      setError("Set admin PIN first.");
      return;
    }

    setBusyMap((prev) => ({ ...prev, [entryId]: true }));
    setError(null);

    try {
      await runAdminAction({ adminPin, action, entryId, confirmDelete });
      await loadSnapshot(adminPin);
    } catch (err) {
      setError(err instanceof Error ? err.message : "admin_action_failed");
    } finally {
      setBusyMap((prev) => ({ ...prev, [entryId]: false }));
    }
  }

  async function handleDelete(entryId: string, warningRequired: boolean) {
    if (warningRequired) {
      const yes = window.confirm("This entry is serving/completed. Delete anyway?");
      if (!yes) return;
    } else {
      const yes = window.confirm("Delete this entry?");
      if (!yes) return;
    }

    await applyAction(entryId, "delete", true);
  }

  const stats = useMemo(() => {
    if (!snapshot) return { pending: 0, approved: 0, completedRecent: 0 };
    return {
      pending: snapshot.pending.length,
      approved: snapshot.approved.length,
      completedRecent: snapshot.completedRecent.length
    };
  }, [snapshot]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 p-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-600">Admin Queue</p>
        <h1 className="text-3xl font-bold text-slate-900">Queue Control Panel</h1>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="text-sm text-slate-700" htmlFor="adminPin">Admin PIN</label>
            <input
              id="adminPin"
              type="password"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={pinInput}
              onChange={(event) => setPinInput(event.target.value)}
              placeholder="Enter ADMIN_DASHBOARD_PIN"
            />
          </div>
          <button
            className="rounded-md bg-slate-900 px-4 py-2 font-semibold text-white"
            onClick={() => {
              const pin = pinInput.trim();
              setAdminPin(pin);
              savePin(pin);
              void loadSnapshot(pin);
            }}
          >
            Load Queue
          </button>
        </div>
      </section>

      {error ? <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Pending</p>
          <p className="text-2xl font-bold">{stats.pending}</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Approved</p>
          <p className="text-2xl font-bold">{stats.approved}</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Recent Completed</p>
          <p className="text-2xl font-bold">{stats.completedRecent}</p>
        </article>
      </section>

      {loading ? <p className="text-sm text-slate-600">Loading admin queue...</p> : null}

      {snapshot ? (
        <section className="grid gap-4 lg:grid-cols-2">
          <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-lg font-semibold">Pending Requests</h2>
            <ul className="mt-3 space-y-2">
              {snapshot.pending.map((entry) => (
                <EntryCard
                  key={entry.id}
                  entry={entry}
                  busy={Boolean(busyMap[entry.id])}
                  onApprove={(id) => applyAction(id, "approve")}
                  onDelete={handleDelete}
                />
              ))}
              {snapshot.pending.length === 0 ? <li className="text-sm text-slate-600">No pending requests.</li> : null}
            </ul>
          </article>

          <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-lg font-semibold">Approved Queue</h2>
            <ul className="mt-3 space-y-2">
              {snapshot.approved.map((entry) => (
                <EntryCard
                  key={entry.id}
                  entry={entry}
                  busy={Boolean(busyMap[entry.id])}
                  onServe={(id) => applyAction(id, "serve")}
                  onComplete={(id) => applyAction(id, "complete")}
                  onDelete={handleDelete}
                />
              ))}
              {snapshot.approved.length === 0 ? <li className="text-sm text-slate-600">No approved clients waiting.</li> : null}
            </ul>
          </article>

          <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-lg font-semibold">Currently Serving</h2>
            <ul className="mt-3 space-y-2">
              {snapshot.serving ? (
                <EntryCard
                  entry={snapshot.serving}
                  busy={Boolean(busyMap[snapshot.serving.id])}
                  onComplete={(id) => applyAction(id, "complete")}
                  onDelete={handleDelete}
                />
              ) : (
                <li className="text-sm text-slate-600">No one is currently serving.</li>
              )}
            </ul>
          </article>

          <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-lg font-semibold">Recent Completed</h2>
            <ul className="mt-3 space-y-2">
              {snapshot.completedRecent.map((entry) => (
                <EntryCard
                  key={entry.id}
                  entry={entry}
                  busy={Boolean(busyMap[entry.id])}
                  onDelete={handleDelete}
                />
              ))}
              {snapshot.completedRecent.length === 0 ? <li className="text-sm text-slate-600">No completed entries yet.</li> : null}
            </ul>
          </article>
        </section>
      ) : null}
    </main>
  );
}
