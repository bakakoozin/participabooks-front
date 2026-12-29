import { API_URL } from "../utils/constants";

const issuer = (import.meta.env.VITE_ZITADEL_ISSUER || "").replace(/\/$/, "");
const clientId = import.meta.env.VITE_ZITADEL_CLIENT_ID || "";
const redirectUri = import.meta.env.VITE_ZITADEL_REDIRECT_URI || `${window.location.origin}/auth/callback`;
const orgScope = import.meta.env.VITE_ZITADEL_ORG_ID ? ` urn:zitadel:iam:org:id:${import.meta.env.VITE_ZITADEL_ORG_ID}` : "";
const scopes = `openid profile email offline_access urn:zitadel:iam:org:projects:roles urn:zitadel:iam:org:project:id:${import.meta.env.VITE_ZITADEL_PROJECT_ID || clientId}:aud${orgScope}`;
const storagePrefix = "pbooks.oidc.";

const key = (name) => `${storagePrefix}${name}`;
const random = () => crypto.getRandomValues(new Uint8Array(32)).reduce((value, byte) => value + byte.toString(16).padStart(2, "0"), "");
const base64Url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");

async function sha256(value) {
  return base64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))));
}

function configured() {
  return Boolean(issuer && clientId);
}

function saveTokens(tokens) {
  sessionStorage.setItem(key("access_token"), tokens.access_token);
  if (tokens.refresh_token) sessionStorage.setItem(key("refresh_token"), tokens.refresh_token);
  if (tokens.id_token) sessionStorage.setItem(key("id_token"), tokens.id_token);
  sessionStorage.setItem(key("expires_at"), String(Date.now() + tokens.expires_in * 1000));
}

async function tokenRequest(params) {
  const response = await fetch(`${issuer}/oauth/v2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: clientId, ...params }),
  });
  if (!response.ok) throw new Error("Impossible de récupérer les jetons Zitadel.");
  const tokens = await response.json();
  saveTokens(tokens);
  return tokens.access_token;
}

export async function getAccessToken() {
  const accessToken = sessionStorage.getItem(key("access_token"));
  const expiresAt = Number(sessionStorage.getItem(key("expires_at")) || 0);
  if (accessToken && Date.now() < expiresAt - 30_000) return accessToken;
  const refreshToken = sessionStorage.getItem(key("refresh_token"));
  if (!refreshToken || !configured()) return null;
  try {
    return await tokenRequest({ grant_type: "refresh_token", refresh_token: refreshToken });
  } catch {
    clearTokens();
    return null;
  }
}

export async function startLogin() {
  if (!configured()) throw new Error("Zitadel n'est pas configuré.");
  const state = random();
  const verifier = random() + random();
  const currentPath = `${window.location.pathname}${window.location.search}`;
  sessionStorage.setItem(key("state"), state);
  sessionStorage.setItem(key("verifier"), verifier);
  sessionStorage.setItem(key("return_to"), window.location.pathname === "/auth/login" ? "/" : currentPath);
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: scopes,
    state,
    code_challenge: await sha256(verifier),
    code_challenge_method: "S256",
  });
  window.location.assign(`${issuer}/oauth/v2/authorize?${params}`);
}

export async function handleLoginCallback() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");
  if (!code) return false;
  if (params.get("state") !== sessionStorage.getItem(key("state"))) {
    throw new Error("La réponse de connexion Zitadel est invalide.");
  }
  const verifier = sessionStorage.getItem(key("verifier"));
  if (!verifier) throw new Error("La demande de connexion a expiré.");
  await tokenRequest({ grant_type: "authorization_code", code, redirect_uri: redirectUri, code_verifier: verifier });
  sessionStorage.removeItem(key("state"));
  sessionStorage.removeItem(key("verifier"));
  window.location.replace(sessionStorage.getItem(key("return_to")) || "/");
  return true;
}

export function clearTokens() {
  ["access_token", "refresh_token", "id_token", "expires_at", "state", "verifier", "return_to"].forEach((name) => sessionStorage.removeItem(key(name)));
}

export function logoutFromZitadel() {
  const idToken = sessionStorage.getItem(key("id_token"));
  clearTokens();
  if (!issuer) return;
  const params = new URLSearchParams({ post_logout_redirect_uri: window.location.origin, client_id: clientId });
  if (idToken) params.set("id_token_hint", idToken);
  window.location.assign(`${issuer}/oidc/v1/end_session?${params}`);
}

export function openAccountManagement() {
  window.location.assign(import.meta.env.VITE_ZITADEL_ACCOUNT_URL || `${issuer}/ui/console/users/me`);
}

export async function apiFetch(input, init = {}) {
  const url = typeof input === "string" ? input : input.url;
  const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
  if (API_URL && url.startsWith(API_URL)) {
    const token = await getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(input, { ...init, headers, credentials: "omit" });
}

export function installApiAuthInterceptor() {
  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = typeof input === "string" ? input : input.url;
    if (!API_URL || !url.startsWith(API_URL)) return nativeFetch(input, init);
    const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
    const token = await getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return nativeFetch(input, { ...init, headers, credentials: "omit" });
  };
}
