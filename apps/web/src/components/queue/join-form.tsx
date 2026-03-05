"use client";

import { FormEvent, useState } from "react";

type JoinFormProps = {
  onJoin: (fullName: string) => Promise<void>;
  loading: boolean;
};

export function JoinForm({ onJoin, loading }: JoinFormProps) {
  const [fullName, setFullName] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fullName.trim() || loading) return;
    await onJoin(fullName.trim());
  }

  return (
    <form className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4" onSubmit={submit}>
      <h2 className="text-lg font-semibold">Join Queue</h2>
      <label className="text-sm text-slate-700" htmlFor="fullName">Full name</label>
      <input
        id="fullName"
        type="text"
        value={fullName}
        onChange={(event) => setFullName(event.target.value)}
        placeholder="Enter your name"
        className="rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-sky-500"
        maxLength={64}
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-sky-600 px-4 py-2 font-semibold text-white disabled:opacity-60"
      >
        {loading ? "Joining..." : "Join"}
      </button>
    </form>
  );
}
