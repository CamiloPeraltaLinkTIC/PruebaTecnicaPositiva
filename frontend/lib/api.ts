
import Cookies from 'js-cookie';
import { jwtDecode } from "jwt-decode"; 



type JWTPayload = { exp: number; [k: string]: any };
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';


async function rawFetch(input: RequestInfo, init?: RequestInit) {
return fetch(input, init);
}


export function getAccessToken(): string | undefined { return Cookies.get('accessToken'); }


export function setTokens({ accessToken, refreshToken }: { accessToken: string; refreshToken?: string }) {
if (accessToken) Cookies.set('accessToken', accessToken, { secure: true, sameSite: 'lax' });
if (refreshToken) Cookies.set('refreshToken', refreshToken, { secure: true, sameSite: 'lax' });
}


export function clearTokens() { Cookies.remove('accessToken'); Cookies.remove('refreshToken'); }


async function refreshTokens(): Promise<boolean> {
const refreshToken = Cookies.get('refreshToken');
if (!refreshToken) return false;
const res = await rawFetch(`${API_BASE}/users/refresh`, {
method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken })
});
if (!res.ok) { clearTokens(); return false; }
const data = await res.json();
if (data.accessToken) { setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken || refreshToken }); return true; }
return false;
}


function tokenWillExpireSoon(token: string, leewaySeconds = 30) {
try {
const decoded = jwtDecode<JWTPayload>(token);
if (!decoded?.exp) return true;
const now = Math.floor(Date.now() / 1000);
return decoded.exp - now < leewaySeconds;
} catch { return true; }
}


export async function apiFetch(path: string, options: RequestInit = {}) {
const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
let token = getAccessToken();
if (token && tokenWillExpireSoon(token)) {
const ok = await refreshTokens(); if (ok) token = getAccessToken();
}
const headers = new Headers(options.headers as HeadersInit || {});
if (token) headers.set('Authorization', `Bearer ${token}`);
headers.set('Content-Type', headers.get('Content-Type') || 'application/json');


const res = await rawFetch(url, { ...options, headers });
if (res.status === 401) {
const refreshed = await refreshTokens();
if (refreshed) {
const token2 = getAccessToken();
if (token2) headers.set('Authorization', `Bearer ${token2}`);
return rawFetch(url, { ...options, headers });
}
}
return res;
}