"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, type RequestItem, type User, type ProblemType } from "@/lib/api";
import AdminRequestCard from "@/components/AdminRequestCard";

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [problemTypes, setProblemTypes] = useState<ProblemType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    api
      .me()
      .then((u) => {
        setUser(u);
        if (u.role !== "admin" && u.role !== "manager") {
          router.push("/");
          return;
        }
        return Promise.all([api.getRequests(), api.getProblemTypes()]);
      })
      .then((result) => {
        if (Array.isArray(result)) {
          setRequests(result[0]);
          setProblemTypes(result[1]);
        }
      })
      .catch((e) => {
        setError(e.message);
        router.push("/login");
      })
      .finally(() => setLoading(false));
  }, [router]);

  const onUpdate = (updated: RequestItem) => {
    setRequests((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <p className="text-slate-500 dark:text-slate-400">Загрузка...</p>
      </div>
    );
  }

  if (error) return null;

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
        Заявки
      </h1>
      <p className="mb-6 text-slate-600 dark:text-slate-400">
        {user?.role === "manager"
          ? "Режим просмотра. Изменения недоступны."
          : "Все поля заявок. Для редактирования нажмите иконку карандаша, затем галочку для сохранения или крестик для отмены."}
      </p>

      <div className="space-y-4">
        {requests.map((r) => (
          <AdminRequestCard
            key={r.id}
            request={r}
            problemTypes={problemTypes}
            isAdmin={user?.role === "admin"}
            onUpdate={onUpdate}
          />
        ))}
      </div>

      {requests.length === 0 && (
        <p className="mt-4 text-slate-500 dark:text-slate-400">Заявок пока нет.</p>
      )}
    </div>
  );
}
