import { trendingMovies, trendingSeries, popularMovies, detailsFor, discoverMovies, discoverSeries, topRatedMovies, upcomingMovies, topRatedSeries, searchMulti } from "./tmdb.js";
const content = document.querySelector(".content-area"), headerTitle = document.querySelector(".head__title");
let loadSequence = 0, activeDialog = null;
const posterUrl = path => path ? `https://image.tmdb.org/t/p/w500${path}` : "";
const backdropUrl = path => path ? `https://image.tmdb.org/t/p/w1280${path}` : "";
const titleOf = item => item.title || item.name || "Без названия";
const yearOf = item => (item.release_date || item.first_air_date || "").slice(0, 4);
function card(item, kind) {
 const element = document.createElement("button"); element.className = "media-card"; element.type = "button"; element.setAttribute("aria-label", titleOf(item));
 const poster = document.createElement("div"); poster.className = "media-card__poster";
 if (item.poster_path) { poster.style.backgroundImage = `url("${posterUrl(item.poster_path)}")`; poster.classList.add("has-image"); } else poster.textContent = "XZ";
 const title = document.createElement("div"); title.className = "media-card__title"; title.textContent = titleOf(item);
 const year = document.createElement("div"); year.className = "media-card__year"; year.textContent = yearOf(item);
 element.append(poster,title,year); element.dataset.kind = kind; element.dataset.id = item.id;
 element.addEventListener("click", () => openDetails(item, kind, element)); return element;
}
function hero(item, kind) {
 const section=document.createElement("section"); section.className="home-hero";
 if(item.backdrop_path) section.style.backgroundImage=`linear-gradient(90deg,rgba(10,11,13,.96) 0%,rgba(10,11,13,.7) 48%,rgba(10,11,13,.1) 100%),linear-gradient(0deg,rgba(10,11,13,.98),transparent 65%),url("${backdropUrl(item.backdrop_path)}")`;
 const copy=document.createElement("div"); copy.className="home-hero__copy";
 const eyebrow=document.createElement("div"); eyebrow.className="home-hero__eyebrow"; eyebrow.textContent="XZ · В центре внимания";
 const title=document.createElement("h1"); title.textContent=titleOf(item);
 const meta=document.createElement("div"); meta.className="home-hero__meta"; meta.textContent=[yearOf(item),item.vote_average? `★ ${Number(item.vote_average).toFixed(1)}`:""].filter(Boolean).join(" · ");
 const overview=document.createElement("p"); overview.className="home-hero__overview"; overview.textContent=item.overview||"Откройте страницу фильма, чтобы узнать подробности.";
 const actions=document.createElement("div"); actions.className="home-hero__actions";
 const details=document.createElement("button"); details.className="home-hero__button home-hero__button--primary"; details.textContent="Подробнее"; details.addEventListener("click",()=>openDetails(item,kind,details));
 const favorite=document.createElement("button"); favorite.className="home-hero__button home-hero__button--secondary"; favorite.textContent=isFavorite(kind,item.id)?"♥ В избранном":"♡ В избранное"; favorite.addEventListener("click",()=>{const added=toggleFavorite(item,kind); favorite.textContent=added?"♥ В избранном":"♡ В избранное"; favorite.classList.toggle("is-active",added);});
 actions.append(details,favorite); copy.append(eyebrow,title,meta,overview,actions); section.append(copy); return section;
}
function row(title, items, kind) {
 const section = document.createElement("section"); section.className = "content-row";
 const heading = document.createElement("h2"); heading.textContent = title;
 const track = document.createElement("div"); track.className = "content-row__track"; track.setAttribute("role","group"); track.setAttribute("aria-label",title);
 items.forEach(item => track.append(card(item, kind))); section.append(heading,track); return section;
}
function showCatalogError(message) {
 content.replaceChildren();
 const box = document.createElement("section"); box.className = "setup-card";
 const heading = document.createElement("h2"); heading.textContent = "Каталог временно недоступен";
 const info = document.createElement("p"); info.textContent = message;
 const detail = document.createElement("p"); detail.textContent = "Проверьте соединение и попробуйте обновить страницу.";
 box.append(heading,info,detail); content.append(box);
}
async function loadHome() {
 headerTitle.textContent = "Главная";
 document.querySelectorAll("[data-section]").forEach(item => { const selected = item.dataset.section === "home"; item.classList.toggle("is-selected", selected); item.setAttribute("aria-current", selected ? "page" : "false"); });
 const seq = ++loadSequence; content.innerHTML = '<div class="content-loading">Загрузка каталога…</div>';
 try {
  const [movies, series, popular] = await Promise.all([trendingMovies(),trendingSeries(),popularMovies()]);
  if (seq !== loadSequence) return; content.innerHTML = "";
  if (movies.results?.length) { content.append(hero(movies.results[0],"movie")); content.append(row("Фильмы в тренде",movies.results,"movie")); }
  if (series.results?.length) content.append(row("Сериалы в тренде",series.results,"tv"));
  if (popular.results?.length) content.append(row("Популярные фильмы",popular.results,"movie"));
  if (!content.children.length) showCatalogError("Каталог пуст.");
 } catch(error) { if (seq !== loadSequence) return; showCatalogError(error.message === "proxy-not-configured" ? "Серверный прокси ещё не настроен." : "Не удалось загрузить каталог. Проверьте соединение и попробуйте ещё раз."); }
}
function favorites() { try { return JSON.parse(localStorage.getItem("xz-favorites") || "[]"); } catch { return []; } }
function isFavorite(kind,id) { return favorites().some(f => f.kind === kind && String(f.id) === String(id)); }
function toggleFavorite(item,kind) {
 const list=favorites(), index=list.findIndex(f=>f.kind===kind && String(f.id)===String(item.id));
 if(index>=0) list.splice(index,1); else list.push({id:item.id,kind,title:titleOf(item),poster:item.poster_path||null});
 localStorage.setItem("xz-favorites",JSON.stringify(list)); return index<0;
}
function closeDetails() {
 if(!activeDialog) return; const {dialog,previousFocus}=activeDialog; dialog.remove(); activeDialog=null; if(previousFocus?.isConnected) previousFocus.focus();
}
async function openDetails(item,kind,previousFocus) {
 closeDetails();
 const dialog=document.createElement("div"); dialog.className="detail-overlay"; dialog.setAttribute("role","dialog"); dialog.setAttribute("aria-modal","true"); dialog.setAttribute("aria-label",titleOf(item));
 dialog.innerHTML='<div class="detail-panel"><button class="detail-close" aria-label="Закрыть">×</button><div class="detail-body"><div class="detail-loading">Загрузка…</div></div></div>';
 dialog.addEventListener("click",e=>{if(e.target===dialog) closeDetails();});
 dialog.querySelector(".detail-close").addEventListener("click",closeDetails);
 activeDialog={dialog,previousFocus}; document.body.append(dialog); dialog.querySelector(".detail-close").focus();
 try {
  const info=await detailsFor(kind,item.id); if(!activeDialog || activeDialog.dialog!==dialog) return;
  const panel=dialog.querySelector(".detail-panel"), body=dialog.querySelector(".detail-body");
  if(info.backdrop_path) panel.style.backgroundImage=`linear-gradient(90deg,rgba(12,13,15,.98) 0%,rgba(12,13,15,.78) 55%,rgba(12,13,15,.25)),linear-gradient(0deg,rgba(12,13,15,.96),transparent 70%),url("${backdropUrl(info.backdrop_path)}")`;
  const title=titleOf(info), fav=isFavorite(kind,info.id), genres=(info.genres||[]).map(g=>g.name).join(" · ");
  const runtime=info.runtime? `${info.runtime} мин` : (info.episode_run_time?.[0] ? `${info.episode_run_time[0]} мин/серия` : "");
  const meta=[yearOf(info),info.vote_average? `★ ${Number(info.vote_average).toFixed(1)}`:"",runtime].filter(Boolean).join(" · ");
  body.innerHTML="";
  const poster=document.createElement("div"); poster.className="detail-poster"; if(info.poster_path) poster.style.backgroundImage=`url("${posterUrl(info.poster_path)}")`;
  const text=document.createElement("div"); text.className="detail-copy";
  const h=document.createElement("h1"); h.textContent=title;
  const line=document.createElement("div"); line.className="detail-meta"; line.textContent=meta;
  const genre=document.createElement("div"); genre.className="detail-genres"; genre.textContent=genres;
  const overview=document.createElement("p"); overview.className="detail-overview"; overview.textContent=info.overview||"Описание пока недоступно.";
  const actions=document.createElement("div"); actions.className="detail-actions";
  const favorite=document.createElement("button"); favorite.className="detail-favorite"; favorite.textContent=fav?"♥ В избранном":"♡ В избранное";
  favorite.addEventListener("click",()=>{const added=toggleFavorite(info,kind); favorite.textContent=added?"♥ В избранном":"♡ В избранное"; favorite.classList.toggle("is-active",added);});
  actions.append(favorite);
  text.append(h,line,genre,overview,actions); body.append(poster,text);
 } catch { if(activeDialog?.dialog===dialog) dialog.querySelector(".detail-body").innerHTML='<div class="detail-loading">Не удалось загрузить подробности. Проверьте соединение и попробуйте ещё раз.</div>'; }
}
document.addEventListener("keydown",e=>{
 if(activeDialog) { if(e.key==="Escape"){e.preventDefault();closeDetails();} return; }
 const cardEl=e.target.closest?.(".media-card"); if(!cardEl) return;
 if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)) return;
 e.preventDefault(); const searchGrid=cardEl.closest(".search-results-grid"); if(searchGrid){const cards=[...searchGrid.querySelectorAll(".media-card")],index=cards.indexOf(cardEl),columns=Math.max(1,getComputedStyle(searchGrid).gridTemplateColumns.split(" ").filter(Boolean).length),delta=e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:e.key==="ArrowUp"?-columns:columns,targetIndex=Math.max(0,Math.min(cards.length-1,index+delta));cards[targetIndex]?.focus();return;} const track=cardEl.closest(".content-row__track"), rowEl=cardEl.closest(".content-row"), cards=[...track.querySelectorAll(".media-card")], index=cards.indexOf(cardEl);
 if(e.key==="ArrowLeft"||e.key==="ArrowRight"){cards[Math.max(0,Math.min(cards.length-1,index+(e.key==="ArrowLeft"?-1:1)))].focus();}
 else {const rows=[...content.querySelectorAll(".content-row")], r=rows.indexOf(rowEl), target=rows[r+(e.key==="ArrowUp"?-1:1)]; if(target){const next=[...target.querySelectorAll(".media-card")]; if(next.length) next[Math.min(index,next.length-1)].focus();}}
 });
document.addEventListener("focusin",e=>{if(e.target.classList?.contains("media-card")) e.target.scrollIntoView({block:"nearest",inline:"nearest",behavior:"smooth"});});
async function showCatalogSection(section,label) {
 headerTitle.textContent=label;
 document.querySelectorAll("[data-section]").forEach(item=>{const selected=item.dataset.section===section;item.classList.toggle("is-selected",selected);item.setAttribute("aria-current",selected?"page":"false");});
 const seq=++loadSequence; content.innerHTML='<div class="content-loading">Загрузка раздела…</div>';
 try {
  let data=[];
  if(section==="movies") {
   const [popular,trending,top,upcoming]=await Promise.all([popularMovies(),trendingMovies(),topRatedMovies(),upcomingMovies()]);
   data=[["Популярные фильмы",popular.results],["Сейчас в тренде",trending.results],["Лучшие фильмы",top.results],["Скоро",upcoming.results]];
  } else if(section==="series") {
   const [popular,trending,top]=await Promise.all([discoverSeries(),trendingSeries(),topRatedSeries()]);
   data=[["Популярные сериалы",popular.results],["В тренде",trending.results],["Лучшие сериалы",top.results]];
  } else if(section==="animation") {
   const [movies,shows]=await Promise.all([discoverMovies({with_genres:"16"}),discoverSeries({with_genres:"16"})]);
   data=[["Анимационные фильмы",movies.results],["Анимационные сериалы",shows.results]];
  } else {showSimpleSection(section,label);return;}
  if(seq!==loadSequence)return; content.replaceChildren();
  data.forEach(([heading,items])=>{if(items?.length)content.append(row(heading,items,section==="series"||heading.includes("сериал")?"tv":"movie"));});
  if(!content.querySelector(".content-row"))showCatalogError("В этом разделе пока нет доступных результатов.");
 } catch(error){if(seq!==loadSequence)return;showCatalogError("Не удалось загрузить каталог. Проверьте соединение и попробуйте ещё раз.");}
}
function showSimpleSection(section,label) {
 ++loadSequence; headerTitle.textContent=label;
 document.querySelectorAll("[data-section]").forEach(item=>{const selected=item.dataset.section===section;item.classList.toggle("is-selected",selected);item.setAttribute("aria-current",selected?"page":"false");});
 content.innerHTML="";
 const notice=document.createElement("div"); notice.className="section-notice"; notice.textContent=section==="settings"?"Настройки появятся в следующем обновлении.":"Раздел пока не реализован."; content.append(notice);
}
window.addEventListener("xz:section",event=>{const {section,label}=event.detail;if(section==="home")loadHome();else if(["movies","series","animation"].includes(section))showCatalogSection(section,label);else showSimpleSection(section,label);});
loadHome();

let searchSequence=0;
window.addEventListener("xz:search",async event=>{
 const query=(event.detail?.query||"").trim(); if(!query)return;
 const seq=++searchSequence, catalogSeq=++loadSequence;
 content.innerHTML='<div class="content-loading">Ищем…</div>';
 try{
  const result=await searchMulti(query); if(seq!==searchSequence||catalogSeq!==loadSequence)return;
  content.replaceChildren();
  const intro=document.createElement("div"); intro.className="search-results-intro";
  const heading=document.createElement("h1"); heading.textContent="Результаты поиска";
  const subtitle=document.createElement("p"); subtitle.textContent="По запросу: "+query;
  intro.append(heading,subtitle); content.append(intro);
  const items=(result.results||[]).filter(item=>item.media_type==="movie"||item.media_type==="tv").sort((a,b)=>(b.popularity||0)-(a.popularity||0));
  if(items.length){const track=document.createElement("div");track.className="search-results-grid";items.forEach(item=>track.append(card(item,item.media_type)));content.append(track);}
  else {const empty=document.createElement("div");empty.className="section-notice";empty.textContent="Ничего не найдено. Попробуйте другое название.";content.append(empty);}
 }catch{if(seq===searchSequence)showCatalogError("Поиск временно недоступен. Проверьте соединение и попробуйте ещё раз.");}
});
