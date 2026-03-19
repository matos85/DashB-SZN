"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, type RequestItem } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const STATUS_LABELS: Record<string, string> = {
  new: "Новая",
  in_progress: "В работе",
  closed: "Закрыта",
};

export default function CabinetPage() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    api
      .getMyRequests()
      .then(setRequests)
      .catch(() => router.push("/login"))
      .finally(() => setLoading(false));
  }, [user, router]);

  if (!user) return null;
  if (loading) {
    return (
      <div className="text-slate-500 dark:text-slate-400">Загрузка...</div>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
        Личный кабинет
      </h1>
      <p className="mb-6 text-slate-600 dark:text-slate-400">
        История ваших заявок и их статусы.
      </p>

      <div className="space-y-4">
        {requests.map((r) => (
          <div
            key={r.id}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                Заявка №{r.number}
              </span>
              <span
                className={`rounded px-2 py-0.5 text-sm ${
                  r.status === "closed"
                    ? "bg-slate-200 text-slate-700 dark:bg-slate-600 dark:text-slate-200"
                    : r.status === "in_progress"
                    ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200"
                    : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200"
                }`}
              >
                {STATUS_LABELS[r.status] ?? r.status}
              </span>
            </div>
            <dl className="grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
              <div>
                <span className="text-slate-500 dark:text-slate-400">ФИО: </span>
                {r.fio}
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Тип: </span>
                {r.problem_type_name ?? r.problem_type_id}
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Кабинет: </span>
                {r.cabinet}
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Адрес: </span>
                {r.address}
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-500 dark:text-slate-400">Описание: </span>
                {r.description || "—"}
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-500 dark:text-slate-400">Дата: </span>
                {new Date(r.created_at).toLocaleString("ru")}
              </div>
            </dl>
          </div>
        ))}
      </div>

      {requests.length === 0 && (
        <p className="text-slate-500 dark:text-slate-400">
          У вас пока нет заявок.{" "}
          <Link href="/" className="text-slate-800 underline dark:text-slate-200">
            Создать заявку
          </Link>
        </p>
      )}
    </div>
  );
}
