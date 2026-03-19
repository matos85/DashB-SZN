"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, type RequestPublicStatus, type User } from "@/lib/api";

export default function StatusPage() {
  const [user, setUser] = useState<User | null | "loading">("loading");
  const [number, setNumber] = useState("");
  const [result, setResult] = useState<RequestPublicStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      setUser(null);
      return;
    }
    api.me().then(setUser).catch(() => setUser(null));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(number, 10);
    if (Number.isNaN(num) || num < 1) {
      setError("Введите корректный номер заявки");
      return;
    }
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const data = await api.getRequestStatus(num);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Заявка не найдена");
    } finally {
      setLoading(false);
    }
  };

  if (user === "loading") {
    return (
      <div className="text-slate-600 dark:text-slate-400">Загрузка...</div>
    );
  }

  if (!user || user.role !== "manager") {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-amber-900 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
        <h1 className="mb-2 text-xl font-semibold">Доступ только для руководителя</h1>
        <p className="mb-4">Просмотр статуса заявок по номеру доступен только пользователям с ролью «Руководитель».</p>
        <Link
          href="/"
          className="inline-block rounded bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-300"
        >
          На главную
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
        Статус заявки
      </h1>
      <p className="mb-6 text-slate-600 dark:text-slate-400">
        Введите номер заявки, чтобы узнать её статус.
      </p>

      <form onSubmit={handleSubmit} className="mb-8 flex gap-3">
        <input
          type="number"
          min={1}
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="Номер заявки"
          className="w-48 rounded-lg border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-slate-800 px-4 py-2 font-medium text-white hover:bg-slate-700 disabled:opacity-50 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-300"
        >
          {loading ? "Проверка..." : "Проверить"}
        </button>
      </form>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">
          {error}
        </div>
      )}

      {result && (
        <div
          className={`rounded-lg border p-4 ${
            result.is_closed
              ? "border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
              : "border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-200"
          }`}
        >
          <p className="font-medium">Заявка №{result.number}</p>
          <p className="mt-1">{result.message}</p>
          {result.is_closed && (
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Заявка закрыта. Детали не отображаются.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
