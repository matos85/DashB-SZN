"use client";

import { useState } from "react";
import { api, type RequestItem } from "@/lib/api";

type Props = {
  request: RequestItem;
  statusLabel: string;
  isAdmin: boolean;
  onUpdate: (r: RequestItem) => void;
};

export default function RequestRow({ request, statusLabel, isAdmin, onUpdate }: Props) {
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState(request.status);
  const [adminComment, setAdminComment] = useState(request.admin_comment ?? "");
  const [cabinet, setCabinet] = useState(request.cabinet);
  const [address, setAddress] = useState(request.address);
  const [description, setDescription] = useState(request.description);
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
      });
      onUpdate(updated);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const created = new Date(request.created_at).toLocaleString("ru");

  return (
    <tr className="border-t border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{request.number}</td>
      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">{request.fio}</td>
      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">{request.problem_type_name ?? request.problem_type_id}</td>
      <td className="max-w-xs truncate px-4 py-3 text-slate-900 dark:text-slate-100" title={request.description}>
        {request.description || "—"}
      </td>
      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">{request.cabinet}</td>
      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">{request.address}</td>
      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
        {editing && isAdmin ? (
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as RequestItem["status"])}
            className="rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="new">Новая</option>
            <option value="in_progress">В работе</option>
            <option value="closed">Закрыта</option>
          </select>
        ) : (
          statusLabel
        )}
      </td>
      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{created}</td>
      {isAdmin && (
        <td className="px-4 py-3">
          {editing ? (
            <div className="space-y-2 min-w-[200px]">
              <input
                type="text"
                value={cabinet}
                onChange={(e) => setCabinet(e.target.value)}
                placeholder="Кабинет"
                className="w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Адрес"
                className="w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Описание"
                rows={2}
                className="w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
              <textarea
                value={adminComment}
                onChange={(e) => setAdminComment(e.target.value)}
                placeholder="Комментарий админа"
                rows={2}
                className="w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={save}
                  disabled={saving}
                  className="rounded bg-slate-800 px-2 py-1 text-xs text-white hover:bg-slate-700 disabled:opacity-50 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-300"
                >
                  {saving ? "Сохранение..." : "Сохранить"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded bg-slate-200 px-2 py-1 text-xs text-slate-800 hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500"
                >
                  Отмена
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded bg-slate-200 px-2 py-1 text-xs font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500"
            >
              Изменить
            </button>
          )}
        </td>
      )}
    </tr>
  );
}