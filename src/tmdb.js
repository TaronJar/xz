const TMDB_API="https://api.themoviedb.org/3";
const TMDB_KEY="4ef0d7355d9ffb5151e987764708ce96";
async function request(path){
 const url=new URL(TMDB_API+path);
 url.searchParams.set("api_key",TMDB_KEY);
 const response=await fetch(url,{headers:{accept:"application/json"}});
 if(!response.ok) throw new Error(`tmdb-error-${response.status}`);
 return response.json();
}
export function trendingMovies(){return request("/trending/movie/week?language=ru-RU");}
export function trendingSeries(){return request("/trending/tv/week?language=ru-RU");}
export function popularMovies(){return request("/movie/popular?language=ru-RU");}
export function detailsFor(kind,id){return request(`/${kind}/${encodeURIComponent(id)}?language=ru-RU`);}

export function discoverMovies(params={}){const query=new URLSearchParams({language:"ru-RU",sort_by:"popularity.desc",...params});return request("/discover/movie?"+query.toString());}
export function discoverSeries(params={}){const query=new URLSearchParams({language:"ru-RU",sort_by:"popularity.desc",...params});return request("/discover/tv?"+query.toString());}
export function topRatedMovies(){return request("/movie/top_rated?language=ru-RU");}
export function upcomingMovies(){return request("/movie/upcoming?language=ru-RU");}
export function topRatedSeries(){return request("/tv/top_rated?language=ru-RU");}

export function searchMulti(query){const params=new URLSearchParams({query,language:"ru-RU",include_adult:"false"});return request("/search/multi?"+params.toString());}

export function creditsFor(kind,id){return request(`/${kind}/${encodeURIComponent(id)}/credits?language=ru-RU`);}
export function videosFor(kind,id){return request(`/${kind}/${encodeURIComponent(id)}/videos?language=ru-RU`);}
export function similarFor(kind,id){return request(`/${kind}/${encodeURIComponent(id)}/similar?language=ru-RU`);}
