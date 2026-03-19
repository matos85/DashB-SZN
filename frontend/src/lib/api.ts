const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export type ProblemType = { id: number; name: string; sort_order: number };
export type KnownFio = { id: number; fio: string };
export type RequestStatus = "new" | "in_progress" | "closed";

export type RequestItem = {
  id: number;
  number: number;
  fio: string;
  problem_type_id: number;
  problem_type_name: string | null;
  description: string;
  cabinet: string;
  address: string;
  how_to_find?: string | null;
  status: RequestStatus;
  created_at: string;
  closed_at: string | null;
  admin_comment: string | null;
};

export type RequestPublicStatus = {
  number: number;
  status: RequestStatus;
  is_closed: boolean;
  message: string;
};

export type User = {
  id: number;
  login: string;
  role: "user" | "manager" | "admin";
  must_change_password?: boolean;
};

async function fetchApi<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || String(err) || res.statusText);
  }
  return res.json();
}

export const api = {
  getProblemTypes: () => fetchApi<ProblemType[]>("/problem-types/"),
  getFios: () => fetchApi<KnownFio[]>("/fios/"),
  getAddresses: () => fetchApi<{ id: number; address: string }[]>("/addresses/"),
  createRequest: (data: {
    fio: string;
    problem_type_id: number;
    description: string;
    cabinet: string;
    address: string;
  }) =>
    fetchApi<RequestItem>("/requests/", { method: "POST", body: JSON.stringify(data) }),
  createRequestWithCredentials: (data: {
    fio: string;
    problem_type_id: number;
    description: string;
    cabinet: string;
    address: string;
  }) =>
    fetchApi<{ number: number; login: string; password: string; message: string }>(
      "/requests/with-credentials",
      { method: "POST", body: JSON.stringify(data) }
    ),
  getMyRequests: () => fetchApi<RequestItem[]>("/my/requests"),
  getRequestStatus: (number: number) =>
    fetchApi<RequestPublicStatus>(`/requests/by-number/${number}`),
  getRequests: () => fetchApi<RequestItem[]>("/requests/"),
  getRequest: (id: number) => fetchApi<RequestItem>(`/requests/${id}`),
  updateRequest: (
    id: number,
    data: {
      status?: RequestStatus;
      admin_comment?: string;
      cabinet?: string;
      address?: string;
      description?: string;
      fio?: string;
      problem_type_id?: number;
    }
  ) =>
    fetchApi<RequestItem>(`/requests/${id}`, { method: "PATCH", body: JSON.stringify(data) }),

  getUsers: () => fetchApi<User[]>("/users/"),
  createUser: (data: { login: string; password: string; role: User["role"] }) =>
    fetchApi<User>("/users/", { method: "POST", body: JSON.stringify(data) }),
  updateUser: (id: number, data: { login?: string; password?: string; role?: User["role"] }) =>
    fetchApi<User>(`/users/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteUser: (id: number) =>
    fetchApi<void>(`/users/${id}`, { method: "DELETE" }),

  login: (login: string, password: string) =>
    fetchApi<{ access_token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ login, password }),
    }),
  register: (login: string, password: string, role: User["role"]) =>
    fetchApi<{ access_token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ login, password, role }),
    }),
  me: () => fetchApi<User>("/auth/me"),
  changePassword: (currentPassword: string, newPassword: string) =>
    fetchApi<{ message: string }>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    }),

  getAnalytics: () =>
    fetchApi<{
      by_type: { name: string; count: number }[];
      by_status: { name: string; count: number }[];
      by_date: { date: string; count: number }[];
      by_fio: { fio: string; count: number }[];
      total: number;
    }>("/analytics/"),
};
