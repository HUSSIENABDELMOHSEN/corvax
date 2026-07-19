const ACCESS_KEY = 'corvax_token';

async function rotateAccessToken(): Promise<string | null> {
  const response = await fetch('/api/v1/auth/refresh', {
    method: 'POST',
    credentials: 'include',
  });
  if (!response.ok) {
    sessionStorage.removeItem(ACCESS_KEY);
    return null;
  }
  const payload = await response.json();
  sessionStorage.setItem(ACCESS_KEY, payload.access_token);
  return payload.access_token as string;
}

export async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const accessToken = sessionStorage.getItem(ACCESS_KEY);
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  let response = await fetch(input, {...init, headers, credentials: 'include'});
  if (response.status !== 401 || String(input).includes('/auth/refresh')) return response;
  const rotated = await rotateAccessToken();
  if (!rotated) return response;
  headers.set('Authorization', `Bearer ${rotated}`);
  return fetch(input, {...init, headers, credentials: 'include'});
}

export function clearSessionTokens() {
  sessionStorage.removeItem(ACCESS_KEY);
}
