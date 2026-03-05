"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ensureDeviceToken } from "@/lib/device-token";
import { fetchActiveEntry, fetchPublicQueue, joinPublicQueue } from "@/lib/public-queue-api";
import type { QueueEntry } from "@/lib/queue-types";
import { JoinForm } from "@/components/queue/join-form";
import { QueueBoard } from "@/components/queue/queue-board";

const SHOP_SLUG = "default";

export function PublicQueueModule() {
  const [activeEntry, setActiveEntry] = useState<QueueEntry | null>(null);
  const [serving, setServing] = useState<QueueEntry | null>(null);
  const [waiting, setWaiting] = useState<QueueEntry[]>([]);
  const [loadingJoin, setLoadingJoin] = useState(false);
  const [loadingPage, setLoadingPage] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshQueue = useCallback(async () => {
    const snapshot = await fetchPublicQueue(SHOP_SLUG);
    setServing(snapshot.serving);
    setWaiting(snapshot.waiting);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        const token = ensureDeviceToken();
        const [entry] = await Promise.all([
          fetchActiveEntry({ deviceToken: token, shopSlug: SHOP_SLUG }),
          refreshQueue()
        ]);

        if (!mounted) return;
        setActiveEntry(entry);
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "failed_to_load_queue");
      } finally {
        if (mounted) setLoadingPage(false);
      }
    }

    void bootstrap();
    const intervalId = window.setInterval(() => void refreshQueue(), 5000);

    return () => {
      mounted = false;
      window.clearInterval(intervalId);
    };
  }, [refreshQueue]);

  async function handleJoin(fullName: string) {
    try {
      setLoadingJoin(true);
      setError(null);
      const token = ensureDeviceToken();
      const entry = await joinPublicQueue({ fullName, deviceToken: token, shopSlug: SHOP_SLUG });
      setActiveEntry(entry);
      await refreshQueue();
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed_to_join_queue");
    } finally {
      setLoadingJoin(false);
    }
  }

  const pendingMessage = useMemo(() => {
    if (activeEntry?.status === "pending") {
      return "Your request is pending admin approval.";
    }

    if (activeEntry?.status === "approved") {
      const position = waiting.findIndex((entry) => entry.id === activeEntry.id);
      if (position >= 0) return `You are #${position + 1} in waiting queue.`;
    }

    if (activeEntry?.status === "serving") {
      return "It is your turn now.";
    }

    return null;
  }, [activeEntry, waiting]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-6 p-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">Phase 3</p>
        <h1 className="text-3xl font-bold text-slate-900">Live Queue</h1>
      </header>

      <JoinForm onJoin={handleJoin} loading={loadingJoin} />

      {pendingMessage ? <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-700">{pendingMessage}</p> : null}
      {error ? <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      {loadingPage ? <p className="text-sm text-slate-600">Loading queue...</p> : null}
      {!loadingPage ? <QueueBoard serving={serving} waiting={waiting} activeEntry={activeEntry} /> : null}
    </main>
  );
}
