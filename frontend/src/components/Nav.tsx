"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/contexts/AuthContext";

export default function Nav() {
  const { user, loading, refreshUser } = useAuth();
  const router = useRouter();

  const logout = () => {
    localStorage.removeItem("token");
    refreshUser();
    router.push("/");
    router.refresh();
  };

  return (
    <nav className="border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <div className="flex flex-wrap gap-4">
          <Link
            href="/"
            className="font-medium text-slate-800 hover:text-slate-600 dark:text-slate-200 dark:hover:text-slate-300"
          >
            Главная
          </Link>
          {user && (
            <Link
              href="/cabinet"
              className="font-medium text-slate-800 hover:text-slate-600 dark:text-slate-200 dark:hover:text-slate-300"
            >
              Личный кабинет
            </Link>
          )}
          {user?.role === "manager" && (
            <Link
              href="/status"
              className="font-medium text-slate-800 hover:text-slate-600 dark:text-slate-200 dark:hover:text-slate-300"
            >
              Статус заявки
            </Link>
          )}
          {user && (
            <Link
              href="/analytics"
              className="font-medium text-slate-800 hover:text-slate-600 dark:text-slate-200 dark:hover:text-slate-300"
            >
              Аналитика
            </Link>
          )}
          {user && (user.role === "admin" || user.role === "manager") && (
            <Link
              href="/admin"
              className="font-medium text-slate-800 hover:text-slate-600 dark:text-slate-200 dark:hover:text-slate-300"
            >
              Заявки
            </Link>
          )}
          {user?.role === "admin" && (
            <Link
              href="/admin/users"
              className="font-medium text-slate-800 hover:text-slate-600 dark:text-slate-200 dark:hover:text-slate-300"
            >
              Пользователи
            </Link>
          )}
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {!loading && (
            user ? (
              <>
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  {user.login} ({user.role === "admin" ? "Админ" : user.role === "manager" ? "Руководитель" : "Пользователь"})
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded bg-slate-200 px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                >
                  Выход
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="rounded bg-slate-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-300"
              >
                Вход
              </Link>
            )
          )}
        </div>
      </div>
    </nav>
  );
}
