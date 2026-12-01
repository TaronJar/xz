const API_BASE = "/api/tmdb";
async function request(path) {
 const response=await fetch(API_BASE+path,{headers:{accept:"application/json"}});
 if(!response.ok){if(response.status===503)throw new Error("proxy-not-configured");throw new Error(`tmdb-error-${response.status}`);}
 return response.json();
}
export function trendingMovies(){return request("/trending/movie/week?language=ru-RU");}
export function trendingSeries(){return request("/trending/tv/week?language=ru-RU");}
export function popularMovies(){return request("/movie/popular?language=ru-RU");}
export function detailsFor(kind,id){return request(`/${kind}/${encodeURIComponent(id)}?language=ru-RU`);}
