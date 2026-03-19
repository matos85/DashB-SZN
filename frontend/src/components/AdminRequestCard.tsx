"use client";

import { useState } from "react";
import { api, type RequestItem } from "@/lib/api";
import type { ProblemType } from "@/lib/api";
import { IconEdit, IconCheck, IconClose } from "@/components/Icons";

const STATUS_LABELS: Record<string, string> = {
  new: "Новая",
  in_progress: "В работе",
  closed: "Закрыта",
};

type Props = {
  request: RequestItem;
  problemTypes: ProblemType[];
  isAdmin: boolean;
  onUpdate: (r: RequestItem) => void;
};

export default function AdminRequestCard({ request, problemTypes, isAdmin, onUpdate }: Props) {
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState(request.status);
  const [adminComment, setAdminComment] = useState(request.admin_comment ?? "");
  const [cabinet, setCabinet] = useState(request.cabinet);
  const [address, setAddress] = useState(request.address);
  const [description, setDescription] = useState(request.description);
  const [fio, setFio] = useState(request.fio);
  const [problemTypeId, setProblemTypeId] = useState(request.problem_type_id);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const updated = await api.updateRequest(request.id, {
        status,
        admin_comment: adminComment || undefined,
        cabinet,
        address,
        description,
        fio,
        problem_type_id: problemTypeId,
      });
      onUpdate(updated);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const created = new Date(request.created_at).toLocaleString("ru");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div><span className="text-slate-500 dark:text-slate-400">№ заявки:</span> {request.number}</div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">ФИО:</span>{" "}
            {editing && isAdmin ? (
              <input
                type="text"
                value={fio}
                onChange={(e) => setFio(e.target.value)}
                className="w-full max-w-[200px] rounded border border-slate-300 px-2 py-0.5 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              />
            ) : (
              request.fio
            )}
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Тип:</span>{" "}
            {editing && isAdmin ? (
              <select
                value={problemTypeId}
                onChange={(e) => setProblemTypeId(Number(e.target.value))}
                className="rounded border border-slate-300 px-2 py-0.5 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              >
                {problemTypes.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            ) : (
              request.problem_type_name ?? request.problem_type_id
            )}
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Кабинет:</span>{" "}
            {editing && isAdmin ? (
              <input
                type="text"
                value={cabinet}
                onChange={(e) => setCabinet(e.target.value)}
                className="w-full max-w-[120px] rounded border border-slate-300 px-2 py-0.5 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              />
            ) : (
              request.cabinet
            )}
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Адрес:</span>{" "}
            {editing && isAdmin ? (
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full max-w-[180px] rounded border border-slate-300 px-2 py-0.5 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              />
            ) : (
              request.address
            )}
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Статус:</span>{" "}
            {editing && isAdmin ? (
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as RequestItem["status"])}
                className="rounded border border-slate-300 px-2 py-0.5 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              >
                <option value="new">Новая</option>
                <option value="in_progress">В работе</option>
                <option value="closed">Закрыта</option>
              </select>
            ) : (
              STATUS_LABELS[request.status] ?? request.status
            )}
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <span className="text-slate-500 dark:text-slate-400">Описание:</span>{" "}
            {editing && isAdmin ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full rounded border border-slate-300 px-2 py-1 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              />
            ) : (
              request.description || "—"
            )}
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <span className="text-slate-500 dark:text-slate-400">Комментарий админа:</span>{" "}
            {editing && isAdmin ? (
              <textarea
                value={adminComment}
                onChange={(e) => setAdminComment(e.target.value)}
                rows={2}
                className="w-full rounded border border-slate-300 px-2 py-1 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              />
            ) : (
              request.admin_comment || "—"
            )}
          </div>
          <div><span className="text-slate-500 dark:text-slate-400">Дата:</span> {created}</div>
        </div>
        {isAdmin && (
          <div className="flex shrink-0 items-center gap-1">
            {editing ? (
              <>
                <button
                  type="button"
                  onClick={save}
                  disabled={saving}
                  className="rounded p-2 text-green-600 hover:bg-green-100 dark:text-green-400 dark:hover:bg-green-900/30"
                  title="Сохранить"
                >
                  <IconCheck />
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded p-2 text-slate-600 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-600"
                  title="Отмена"
                >
                  <IconClose />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="rounded p-2 text-slate-600 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-600"
                title="Изменить"
              >
                <IconEdit />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
