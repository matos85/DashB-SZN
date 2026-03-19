"use client";

import { useState } from "react";
import type { ProblemType, KnownFio } from "@/lib/api";

const DEFAULT_ADDRESS = "Грибоедова 17";

type SubmitData = {
  fio: string;
  problemTypeId: number;
  description: string;
  cabinet: string;
  address: string;
};

type Props = {
  problemTypes: ProblemType[];
  fios: KnownFio[];
  addresses: { id: number; address: string }[];
  onSubmit: (data: SubmitData) => Promise<void>;
};

export default function RequestForm({ problemTypes, fios, addresses, onSubmit }: Props) {
  const [fio, setFio] = useState("");
  const [problemTypeId, setProblemTypeId] = useState<number>(() => problemTypes[0]?.id ?? 0);
  const [description, setDescription] = useState("");
  const [cabinet, setCabinet] = useState("");
  const [address, setAddress] = useState(DEFAULT_ADDRESS);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fioTrim = fio.trim();
    if (!fioTrim) return;
    if (!problemTypeId) return;
    setSubmitting(true);
    try {
      await onSubmit({
        fio: fioTrim,
        problemTypeId,
        description: description.trim(),
        cabinet: cabinet.trim(),
        address: address.trim(),
      });
      setFio("");
      setDescription("");
      setCabinet("");
      setAddress(DEFAULT_ADDRESS);
      setProblemTypeId(problemTypes[0]?.id ?? 0);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="fio" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
          ФИО
        </label>
        <input
          id="fio"
          type="text"
          list="fio-list"
          value={fio}
          onChange={(e) => setFio(e.target.value)}
          placeholder="Выберите из списка или введите новое"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          required
        />
        <datalist id="fio-list">
          {fios.map((item) => (
            <option key={item.id} value={item.fio} />
          ))}
        </datalist>
      </div>

      <div>
        <label htmlFor="problem_type" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
          Тип проблемы
        </label>
        <select
          id="problem_type"
          value={problemTypeId}
          onChange={(e) => setProblemTypeId(Number(e.target.value))}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          required
        >
          {problemTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
          Описание проблемы
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          placeholder="Опишите проблему"
          required
        />
      </div>

      <div>
        <label htmlFor="cabinet" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
          Кабинет
        </label>
        <input
          id="cabinet"
          type="text"
          value={cabinet}
          onChange={(e) => setCabinet(e.target.value)}
          placeholder="Номер или название кабинета"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          required
        />
      </div>

      <div>
        <label htmlFor="address" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
          Адрес
        </label>
        <input
          id="address"
          type="text"
          list="address-list"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Выберите из списка или введите новый (будет добавлен в список)"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          required
        />
        <datalist id="address-list">
          {addresses.map((item) => (
            <option key={item.id} value={item.address} />
          ))}
        </datalist>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-slate-800 px-4 py-2 font-medium text-white hover:bg-slate-700 disabled:opacity-50 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-300"
      >
        {submitting ? "Отправка..." : "Зарегистрировать заявку"}
      </button>
    </form>
  );
}
