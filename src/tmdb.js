const API_BASE = "https://api.themoviedb.org/3";
const TOKEN_KEY = "xz.tmdb.token";
export function getToken() { return localStorage.getItem(TOKEN_KEY) || ""; }
export function saveToken(value) { const token = value.trim(); if (token) localStorage.setItem(TOKEN_KEY, token); else localStorage.removeItem(TOKEN_KEY); }
async function request(path) {
 const token = getToken(); if (!token) throw new Error("missing-token");
 const response = await fetch(API_BASE + path, { headers: { Authorization: `Bearer ${token}`, accept: "application/json" } });
 if (!response.ok) { if (response.status === 401) throw new Error("invalid-token"); throw new Error(`tmdb-error-${response.status}`); }
 return response.json();
}
export function trendingMovies() { return request("/trending/movie/week?language=ru-RU"); }
export function trendingSeries() { return request("/trending/tv/week?language=ru-RU"); }
export function popularMovies() { return request("/movie/popular?language=ru-RU"); }
