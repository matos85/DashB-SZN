"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, type ProblemType, type KnownFio } from "@/lib/api";
import RequestForm from "@/components/RequestForm";
import { useAuth } from "@/contexts/AuthContext";
import { IconCopy } from "@/components/Icons";

type Credentials = { number: number; login: string; password: string; message: string };

export default function HomePage() {
  const [problemTypes, setProblemTypes] = useState<ProblemType[]>([]);
  const [fios, setFios] = useState<KnownFio[]>([]);
  const [addresses, setAddresses] = useState<{ id: number; address: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const [successNumber, setSuccessNumber] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    Promise.all([api.getProblemTypes(), api.getFios(), api.getAddresses()])
      .then(([types, fioList, addrList]) => {
        setProblemTypes(types);
        setFios(fioList);
        setAddresses(addrList);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const onSubmit = async (data: {
    fio: string;
    problemTypeId: number;
    description: string;
    cabinet: string;
    address: string;
  }) => {
    setError(null);
    setCredentials(null);
    setSuccessNumber(null);
    try {
      if (user) {
        const req = await api.createRequest({
          fio: data.fio,
          problem_type_id: data.problemTypeId,
          description: data.description,
          cabinet: data.cabinet,
          address: data.address,
        });
        setSuccessNumber(req.number);
      } else {
        const res = await api.createRequestWithCredentials({
          fio: data.fio,
          problem_type_id: data.problemTypeId,
          description: data.description,
          cabinet: data.cabinet,
          address: data.address,
        });
        setCredentials({
          number: res.number,
          login: res.login,
          password: res.password,
          message: res.message,
        });
      }
      setFios((prev) => {
        const has = prev.some((x) => x.fio === data.fio);
        if (has) return prev;
        return [...prev, { id: Date.now(), fio: data.fio }].sort((a, b) =>
          a.fio.localeCompare(b.fio)
        );
      });
      setAddresses((prev) => {
        const has = prev.some((x) => x.address === data.address);
        if (has) return prev;
        return [...prev, { id: Date.now(), address: data.address }].sort((a, b) =>
          a.address.localeCompare(b.address)
        );
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка отправки");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <p className="text-slate-500 dark:text-slate-400">Загрузка...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
        Регистрация IT-проблемы
      </h1>
      <p className="mb-6 text-slate-600 dark:text-slate-400">
        Заполните форму. После отправки будут созданы учётные данные для входа в личный кабинет.
      </p>

      {successNumber != null && user && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
          <p className="text-green-800 dark:text-green-200">
            Заявка №<strong>{successNumber}</strong> добавлена в ваш личный кабинет.
          </p>
          <Link href="/cabinet" className="mt-2 inline-block text-sm font-medium text-green-700 underline dark:text-green-300">
            Перейти в личный кабинет
          </Link>
          <button
            type="button"
            onClick={() => setSuccessNumber(null)}
            className="ml-3 rounded bg-green-700 px-3 py-1.5 text-sm text-white hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-700"
          >
            Создать ещё заявку
          </button>
        </div>
      )}

      {credentials && !user && (
        <div className="mb-6 rounded-xl border-2 border-green-300 bg-green-50 p-5 dark:border-green-700 dark:bg-green-900/20">
          <h2 className="mb-3 font-semibold text-green-900 dark:text-green-100">
            Заявка №{credentials.number} создана
          </h2>
          <p className="mb-2 text-sm text-green-800 dark:text-green-200">
            {credentials.message}
          </p>
          <div className="rounded-lg bg-white p-3 font-mono text-sm dark:bg-slate-800">
            <p className="flex items-center gap-2">
              <strong>Логин:</strong> {credentials.login}
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(credentials.login)}
                className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-600 dark:hover:text-slate-200"
                title="Копировать логин"
                aria-label="Копировать логин"
              >
                <IconCopy className="h-4 w-4" />
              </button>
            </p>
            <p className="flex items-center gap-2">
              <strong>Пароль:</strong> {credentials.password}
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(credentials.password)}
                className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-600 dark:hover:text-slate-200"
                title="Копировать пароль"
                aria-label="Копировать пароль"
              >
                <IconCopy className="h-4 w-4" />
              </button>
            </p>
          </div>
          <p className="mt-2 text-sm text-green-700 dark:text-green-300">
            Сохраните логин и пароль. Войдите по ним на сайте — после первого входа потребуется сменить пароль, затем вы попадёте в личный кабинет с историей заявок.
          </p>
          <button
            type="button"
            onClick={() => setCredentials(null)}
            className="mt-3 rounded bg-green-700 px-3 py-1.5 text-sm text-white hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-700"
          >
            Создать ещё заявку
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">
          {error}
        </div>
      )}

      {!credentials && successNumber == null && (
        <RequestForm
          problemTypes={problemTypes}
          fios={fios}
          addresses={addresses}
          onSubmit={onSubmit}
        />
      )}
    </div>
  );
}
