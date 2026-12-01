import { getToken, saveToken, trendingMovies, trendingSeries, popularMovies } from "./tmdb.js";
const content = document.querySelector(".content-area"), headerTitle = document.querySelector(".head__title");
let activeSection = "home", loadSequence = 0;
const posterUrl = path => path ? `https://image.tmdb.org/t/p/w500${path}` : "";
const titleOf = item => item.title || item.name || "Без названия";
const yearOf = item => (item.release_date || item.first_air_date || "").slice(0, 4);
function card(item, kind) {
 const element = document.createElement("button"); element.className = "media-card"; element.type = "button"; element.setAttribute("aria-label", titleOf(item));
 const poster = document.createElement("div"); poster.className = "media-card__poster";
 if (item.poster_path) { poster.style.backgroundImage = `url("${posterUrl(item.poster_path)}")`; poster.classList.add("has-image"); } else poster.textContent = "XZ";
 const title = document.createElement("div"); title.className = "media-card__title"; title.textContent = titleOf(item);
 const year = document.createElement("div"); year.className = "media-card__year"; year.textContent = yearOf(item);
 element.append(poster,title,year); element.dataset.kind = kind; return element;
}
function row(title, items, kind) {
 const section = document.createElement("section"); section.className = "content-row";
 const heading = document.createElement("h2"); heading.textContent = title;
 const track = document.createElement("div"); track.className = "content-row__track";
 items.forEach(item => track.append(card(item, kind))); section.append(heading,track); return section;
}
function setupScreen(message = "Для загрузки каталога нужен TMDB API Read Access Token.") {
 content.innerHTML = ""; const box = document.createElement("section"); box.className = "setup-card";
 const heading = document.createElement("h2"); heading.textContent = "Подключение TMDB";
 const info = document.createElement("p"); info.textContent = message;
 const link = document.createElement("a"); link.href = "https://www.themoviedb.org/settings/api"; link.target = "_blank"; link.rel = "noreferrer"; link.textContent = "Получить токен на TMDB";
 const label = document.createElement("label"); label.textContent = "API Read Access Token";
 const input = document.createElement("input"); input.type = "password"; input.autocomplete = "off"; input.placeholder = "Вставьте токен TMDB"; input.value = getToken();
 const save = document.createElement("button"); save.className = "setup-card__save"; save.textContent = "Сохранить и подключить";
 const status = document.createElement("p"); status.className = "setup-card__status";
 save.addEventListener("click", async () => { saveToken(input.value); status.textContent = "Проверяем подключение…";
 try { await trendingMovies(); status.textContent = "Подключение успешно. Загружаем каталог."; loadHome(); }
 catch(error) { status.textContent = error.message === "invalid-token" ? "Токен не принят. Проверьте его и попробуйте снова." : "Не удалось подключиться. Проверьте токен и интернет."; } });
 box.append(heading,info,link,label,input,save,status); content.append(box);
}
async function loadHome() {
 activeSection = "home"; headerTitle.textContent = "Главная";
 document.querySelectorAll("[data-section]").forEach(item => { const selected = item.dataset.section === "home"; item.classList.toggle("is-selected", selected); item.setAttribute("aria-current", selected ? "page" : "false"); });
 const seq = ++loadSequence; content.innerHTML = '<div class="content-loading">Загрузка TMDB…</div>';
 if (!getToken()) return setupScreen();
 try {
  const [movies, series, popular] = await Promise.all([trendingMovies(),trendingSeries(),popularMovies()]);
  if (seq !== loadSequence) return; content.innerHTML = "";
  if (movies.results?.length) content.append(row("Фильмы в тренде",movies.results,"movie"));
  if (series.results?.length) content.append(row("Сериалы в тренде",series.results,"tv"));
  if (popular.results?.length) content.append(row("Популярные фильмы",popular.results,"movie"));
 } catch(error) { if (seq !== loadSequence) return; setupScreen(error.message === "invalid-token" ? "TMDB отклонил токен. Введите корректный API Read Access Token." : "Не удалось получить каталог. Проверьте интернет-соединение и токен."); }
}
function showSimpleSection(section,label) {
 activeSection = section; ++loadSequence; headerTitle.textContent = label; content.innerHTML = "";
 const notice = document.createElement("div"); notice.className = "section-notice"; notice.textContent = section === "settings" ? "Настройки подключения TMDB" : `Раздел «${label}» пока не реализован.`; content.append(notice);
 if (section === "settings") setupScreen("Здесь можно подключить или заменить токен TMDB. Токен хранится только в локальном браузере.");
}
window.addEventListener("xz:section", event => { const {section,label} = event.detail; if (section === "home") { headerTitle.textContent = label; loadHome(); } else showSimpleSection(section,label); });
loadHome();
