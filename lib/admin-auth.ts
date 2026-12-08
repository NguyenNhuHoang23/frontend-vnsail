export type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: string;
};

const TOKEN_KEY = "vnsails_admin_token";
const USER_KEY = "vnsails_admin_user";

export function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8000/api";
}

export function getAdminToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredAdminUser(): AdminUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}

export function storeAdminSession(token: string, user: AdminUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAdminSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

type ApiErrorBody = {
  message?: string;
  errors?: Record<string, string[]>;
};

export async function adminLogin(email: string, password: string) {
  const res = await fetch(`${getApiBaseUrl()}/admin/login`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = (await res.json().catch(() => ({}))) as ApiErrorBody & {
    token?: string;
    user?: AdminUser;
  };

  if (!res.ok) {
    const fieldError = data.errors?.email?.[0] || data.errors?.password?.[0];
    throw new Error(fieldError || data.message || "Login failed");
  }

  if (!data.token || !data.user) {
    throw new Error("Invalid login response");
  }

  storeAdminSession(data.token, data.user);
  return data.user;
}

export async function fetchAdminMe() {
  const token = getAdminToken();
  if (!token) return null;

  const res = await fetch(`${getApiBaseUrl()}/admin/me`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    clearAdminSession();
    return null;
  }

  const data = (await res.json()) as { user: AdminUser };
  storeAdminSession(token, data.user);
  return data.user;
}

export async function adminLogout() {
  const token = getAdminToken();
  if (token) {
    try {
      await fetch(`${getApiBaseUrl()}/admin/logout`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
    } catch {
      // ignore network errors on logout
    }
  }
  clearAdminSession();
}

export async function changeAdminPassword(payload: {
  current_password: string;
  password: string;
  password_confirmation: string;
}) {
  const token = getAdminToken();
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(`${getApiBaseUrl()}/admin/password`, {
    method: "PUT",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as ApiErrorBody;

  if (!res.ok) {
    const fieldError =
      data.errors?.current_password?.[0] ||
      data.errors?.password?.[0] ||
      data.errors?.password_confirmation?.[0];
    throw new Error(fieldError || data.message || "Failed to change password");
  }

  return data.message || "Password changed successfully";
}
