import { getAccessToken, setAccessToken, clearAccessToken } from "@/lib/token";
const API_URL = process.env.NEXT_PUBLIC_API_URL;

let refreshPromise: Promise<string> | null = null;

const renewAccessToken = (): Promise<string> => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        if (response.status === 401) {
          clearAccessToken();
          window.dispatchEvent(new Event("auth:session-expired"));
        }

        throw new Error("Session refresh failed");
      }

      const data = await response.json();
      const token: string = data.data.token;

      setAccessToken(token);

      return token;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};


export const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  const token = getAccessToken();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const sendRequest = ()=> fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  let response = await sendRequest();

  if (
    response.status === 401 &&
    token &&
    !endpoint.startsWith("/auth/")
  ) {
    const currentToken = getAccessToken();

    const newToken =
      currentToken && currentToken !== token
        ? currentToken
        : await renewAccessToken();

    headers.set("Authorization", `Bearer ${newToken}`);

    response = await sendRequest();
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data as T;
};