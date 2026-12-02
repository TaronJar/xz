import { trendingMovies, trendingSeries, popularMovies, detailsFor, discoverMovies, discoverSeries, topRatedMovies, upcomingMovies, topRatedSeries, searchMulti, creditsFor, videosFor, similarFor } from "./tmdb.js";
const content = document.querySelector(".content-area"), headerTitle = document.querySelector(".head__title");
 // Restore the user's motion preference before the first screen is rendered.
 try { document.body.classList.toggle("motion-reduced", localStorage.getItem("xz-reduced-motion") === "true"); } catch { /* Storage may be unavailable. */ }
let loadSequence = 0, activeDialog = null;
const posterUrl = path => path ? `https://image.tmdb.org/t/p/w500${path}` : "";
const backdropUrl = path => path ? `https://image.tmdb.org/t/p/w1280${path}` : "";
const titleOf = item => item.title || item.name || "Без названия";
const yearOf = item => (item.release_date || item.first_air_date || "").slice(0, 4);
function card(item, kind) {
 const element = document.createElement("button"); element.className = "media-card"; element.type = "button"; element.setAttribute("aria-label", titleOf(item));
 const poster = document.createElement("div"); poster.className = "media-card__poster";
 if (item.poster_path) { poster.style.backgroundImage = `url("${posterUrl(item.poster_path)}")`; poster.classList.add("has-image"); } else poster.textContent = "XZ";
 const score = document.createElement("span"); score.className = "media-card__score"; score.textContent = item.vote_average ? `★ ${Number(item.vote_average).toFixed(1)}` : "";
 const overlay = document.createElement("div"); overlay.className = "media-card__overlay";
 const overlayTitle = document.createElement("span"); overlayTitle.className = "media-card__overlay-title"; overlayTitle.textContent = titleOf(item);
 const synopsis = document.createElement("span"); synopsis.className = "media-card__overview"; synopsis.textContent = item.overview || "Описание пока недоступно.";
 const action = document.createElement("span"); action.className = "media-card__quick-action"; action.textContent = "Подробнее";
 overlay.append(overlayTitle,synopsis,action); poster.append(score,overlay);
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
  const extras=document.createElement("div");extras.className="detail-extras";
  const [credits,videos,similar]=await Promise.allSettled([creditsFor(kind,item.id),videosFor(kind,item.id),similarFor(kind,item.id)]);
  if(!activeDialog || activeDialog.dialog!==dialog)return;
  const videoList=videos.status==="fulfilled"?(videos.value.results||[]):[];
  const trailer=videoList.find(v=>v.site==="YouTube"&&v.type==="Trailer"&&v.official)||videoList.find(v=>v.site==="YouTube"&&v.type==="Trailer")||videoList.find(v=>v.site==="YouTube"&&v.type==="Teaser");
  if(trailer){
   const section=document.createElement("section");section.className="detail-extra-section detail-trailer";
   const heading=document.createElement("h2");heading.textContent="Трейлер";
   const link=document.createElement("a");link.className="detail-trailer-link";link.href=`https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}`;link.target="_blank";link.rel="noopener noreferrer";link.textContent="▶ Смотреть трейлер на YouTube";
   section.append(heading,link);extras.append(section);
  }
  if(credits.status==="fulfilled"){
   const cast=(credits.value.cast||[]).slice(0,12);
   if(cast.length){const section=document.createElement("section");section.className="detail-extra-section";
    const heading=document.createElement("h2");heading.textContent="В главных ролях";
    const track=document.createElement("div");track.className="detail-cast-track";
    cast.forEach(person=>{const member=document.createElement("div");member.className="detail-cast-card";
      const photo=document.createElement("div");photo.className="detail-cast-photo";if(person.profile_path)photo.style.backgroundImage=`url("https://image.tmdb.org/t/p/w185${person.profile_path}")`;else photo.textContent="XZ";
      const name=document.createElement("div");name.className="detail-cast-name";name.textContent=person.name||"";
      const role=document.createElement("div");role.className="detail-cast-role";role.textContent=person.character||"";
      member.append(photo,name,role);track.append(member);});
    section.append(heading,track);extras.append(section);
   }
  }
  if(similar.status==="fulfilled"){
   const results=(similar.value.results||[]).filter(x=>x.poster_path).slice(0,12);
   if(results.length){const section=document.createElement("section");section.className="detail-extra-section";
    const heading=document.createElement("h2");heading.textContent="Похожее";
    const track=document.createElement("div");track.className="detail-similar-track";
    results.forEach(x=>track.append(card(x,kind)));section.append(heading,track);extras.append(section);
   }
  }
  if(extras.children.length)dialog.querySelector(".detail-panel").append(extras);
 } catch { if(activeDialog?.dialog===dialog) dialog.querySelector(".detail-body").innerHTML='<div class="detail-loading">Не удалось загрузить подробности. Проверьте соединение и попробуйте ещё раз.</div>'; }
}
document.addEventListener("keydown",e=>{
 if(activeDialog) {
  if(e.key==="Escape"){e.preventDefault();closeDetails();return;}
  if(e.key==="Tab"){
   const focusable=[...activeDialog.dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(el=>el.getClientRects().length);
   if(!focusable.length){e.preventDefault();return;}
   const first=focusable[0],last=focusable[focusable.length-1];
   if(e.shiftKey&&(document.activeElement===first||!activeDialog.dialog.contains(document.activeElement))){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&(document.activeElement===last||!activeDialog.dialog.contains(document.activeElement))){e.preventDefault();first.focus();}
  }
  return;
 }
 const cardEl=e.target.closest?.(".media-card"); if(!cardEl) return;
 if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)) return;
 e.preventDefault(); const searchGrid=cardEl.closest(".search-results-grid"); if(searchGrid){const cards=[...searchGrid.querySelectorAll(".media-card")],index=cards.indexOf(cardEl),columns=Math.max(1,getComputedStyle(searchGrid).gridTemplateColumns.split(" ").filter(Boolean).length),delta=e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:e.key==="ArrowUp"?-columns:columns,targetIndex=Math.max(0,Math.min(cards.length-1,index+delta));cards[targetIndex]?.focus();return;} const track=cardEl.closest(".content-row__track"), rowEl=cardEl.closest(".content-row"), cards=[...track.querySelectorAll(".media-card")], index=cards.indexOf(cardEl);
 if(e.key==="ArrowLeft"||e.key==="ArrowRight"){cards[Math.max(0,Math.min(cards.length-1,index+(e.key==="ArrowLeft"?-1:1)))].focus();}
 else {const rows=[...content.querySelectorAll(".content-row")], r=rows.indexOf(rowEl), target=rows[r+(e.key==="ArrowUp"?-1:1)]; if(target){const next=[...target.querySelectorAll(".media-card")]; if(next.length) next[Math.min(index,next.length-1)].focus();}}
 });
document.addEventListener("focusin",e=>{if(e.target.classList?.contains("media-card")) e.target.scrollIntoView({block:"nearest",inline:"nearest",behavior:"smooth"});});
const catalogGenres=[["all","Все жанры"],["28","Боевик"],["12","Приключения"],["16","Анимация"],["35","Комедия"],["80","Криминал"],["18","Драма"],["14","Фэнтези"],["27","Ужасы"],["10749","Мелодрама"],["9648","Детектив"],["878","Фантастика"],["53","Триллер"],["10765","Фантастика / фэнтези (сериалы)"]];
let catalogState={section:"",label:"",genre:"all",sort:"popularity.desc",page:1,loading:false};
function catalogControls(){
 const controls=document.createElement("div");controls.className="catalog-controls";
 const genreLabel=document.createElement("label");genreLabel.textContent="Жанр";
 const genre=document.createElement("select");genre.className="catalog-control";genre.setAttribute("aria-label","Фильтр жанра");
 catalogGenres.forEach(([id,name])=>{const opt=document.createElement("option");opt.value=id;opt.textContent=name;genre.append(opt);});genre.value=catalogState.genre;
 const sortLabel=document.createElement("label");sortLabel.textContent="Сортировка";
 const sort=document.createElement("select");sort.className="catalog-control";sort.setAttribute("aria-label","Сортировка каталога");
 [["popularity.desc","Популярные"],["vote_average.desc","По рейтингу"],["primary_release_date.desc","Сначала новые"],["title.asc","По названию"]].forEach(([value,name])=>{const option=document.createElement("option");option.value=value;option.textContent=name;sort.append(option);});sort.value=catalogState.sort;
 genreLabel.append(genre);sortLabel.append(sort);controls.append(genreLabel,sortLabel);
 genre.addEventListener("change",()=>{catalogState.genre=genre.value;catalogState.page=1;loadCatalogPage(true);});
 sort.addEventListener("change",()=>{catalogState.sort=sort.value;catalogState.page=1;loadCatalogPage(true);});
 return controls;
}
function catalogGrid(){let grid=content.querySelector(".catalog-grid");if(!grid){grid=document.createElement("div");grid.className="catalog-grid";content.append(grid);}return grid;}
function catalogMoreButton(){let button=content.querySelector(".catalog-more");if(!button){button=document.createElement("button");button.className="catalog-more";button.textContent="Загрузить ещё";button.addEventListener("click",()=>loadCatalogPage(false));content.append(button);}return button;}
async function loadCatalogPage(reset){
 if(catalogState.loading)return;catalogState.loading=true;const seq=++loadSequence, grid=catalogGrid(),more=catalogMoreButton();more.disabled=true;more.textContent="Загрузка…";
 if(reset){grid.replaceChildren();catalogState.page=1;}
 const section=catalogState.section,genre=catalogState.genre,sort=catalogState.sort,page=catalogState.page;
 try{
  const tvSort=sort==="primary_release_date.desc"?"first_air_date.desc":sort==="title.asc"?"name.asc":sort;
  const base={page,sort_by:section==="series"?tvSort:sort};
  if(genre!=="all")base.with_genres=genre;
  if(section==="animation")base.with_genres=genre==="all"?"16":genre+",16";
  const result=section==="series"?await discoverSeries(base):await discoverMovies(base);
  if(seq!==loadSequence)return;
  const items=(result.results||[]).filter(x=>x.poster_path);
  items.forEach(item=>grid.append(card(item,section==="series"?"tv":"movie")));
  catalogState.page=page+1;
  more.hidden=!(result.page<result.total_pages&&items.length>0);more.disabled=false;more.textContent="Загрузить ещё";
  if(reset&&!items.length){const empty=document.createElement("div");empty.className="section-notice";empty.textContent="Ничего не найдено. Попробуйте изменить фильтры.";content.append(empty);}
 }catch(error){if(seq===loadSequence){more.disabled=false;more.textContent="Повторить загрузку";more.hidden=false;}}
 finally{catalogState.loading=false;}
}
async function showCatalogSection(section,label){
 headerTitle.textContent=label;
 document.querySelectorAll("[data-section]").forEach(item=>{const selected=item.dataset.section===section;item.classList.toggle("is-selected",selected);item.setAttribute("aria-current",selected?"page":"false");});
 ++loadSequence;catalogState={section,label,genre:"all",sort:"popularity.desc",page:1,loading:false};
 content.replaceChildren();const intro=document.createElement("div");intro.className="catalog-intro";const p=document.createElement("p");p.textContent="Каталог TMDB · выберите жанр или порядок сортировки.";intro.append(p);content.append(intro,catalogControls());catalogGrid();catalogMoreButton();await loadCatalogPage(true);
}
function showFavoritesSection(label="Избранное") {
 ++loadSequence; headerTitle.textContent=label;
 document.querySelectorAll("[data-section]").forEach(item=>{const selected=item.dataset.section==="favorites";item.classList.toggle("is-selected",selected);item.setAttribute("aria-current",selected?"page":"false");});
 content.replaceChildren();
 const list=favorites();
 const intro=document.createElement("div");intro.className="catalog-intro";
 const p=document.createElement("p");p.textContent=list.length? `Сохранено: ${list.length} · Ваш личный список`:"Ваш список сохранённых фильмов и сериалов.";
 intro.append(p);content.append(intro);
 if(!list.length){const empty=document.createElement("section");empty.className="favorites-empty";empty.innerHTML='<div class="favorites-empty__icon">♡</div><h2>Здесь пока пусто</h2><p>Добавляйте фильмы и сериалы сердечком, чтобы собрать свою коллекцию.</p><button type="button" class="favorites-empty__button">Перейти на главную</button>';empty.querySelector("button").addEventListener("click",()=>loadHome());content.append(empty);return;}
 const grid=document.createElement("div");grid.className="catalog-grid favorites-grid";
 list.slice().reverse().forEach(saved=>{
  const item={id:saved.id,title:saved.title,name:saved.title,poster_path:saved.poster};
  const kind=saved.kind||"movie",wrap=document.createElement("div");wrap.className="favorite-item";
  wrap.append(card(item,kind));
  const remove=document.createElement("button");remove.type="button";remove.className="favorite-item__remove";remove.textContent="Удалить из избранного";remove.setAttribute("aria-label",`Удалить ${saved.title} из избранного`);
  remove.addEventListener("click",()=>{toggleFavorite(item,kind);showFavoritesSection(label);});
  wrap.append(remove);grid.append(wrap);
 });
 content.append(grid);
}
function showSettingsSection(label="Настройки") {
 ++loadSequence;headerTitle.textContent=label;
 document.querySelectorAll("[data-section]").forEach(item=>{const selected=item.dataset.section==="settings";item.classList.toggle("is-selected",selected);item.setAttribute("aria-current",selected?"page":"false");});
 content.replaceChildren();
 const intro=document.createElement("div");intro.className="catalog-intro";
 const p=document.createElement("p");p.textContent="Настройте поведение интерфейса и управляйте локальными данными.";intro.append(p);content.append(intro);
 const card=document.createElement("section");card.className="settings-card";
 const motionRow=document.createElement("div");motionRow.className="settings-row";
 const copy=document.createElement("div");copy.className="settings-row__copy";
 const title=document.createElement("h2");title.textContent="Уменьшить анимации";
 const desc=document.createElement("p");desc.textContent="Отключает декоративные переходы и движения интерфейса.";
 copy.append(title,desc);
 const motion=document.createElement("button");motion.type="button";motion.className="settings-toggle";motion.setAttribute("role","switch");motion.setAttribute("aria-label","Уменьшить анимации");
 const updateMotion=()=>{const on=localStorage.getItem("xz-reduced-motion")==="true";document.body.classList.toggle("motion-reduced",on);motion.classList.toggle("is-on",on);motion.setAttribute("aria-checked",String(on));motion.textContent=on?"Включено":"Выключено";};
 updateMotion();motion.addEventListener("click",()=>{localStorage.setItem("xz-reduced-motion",String(localStorage.getItem("xz-reduced-motion")!=="true"));updateMotion();});
 motionRow.append(copy,motion);card.append(motionRow);
 const favoritesRow=document.createElement("div");favoritesRow.className="settings-row";
 const favCopy=document.createElement("div");favCopy.className="settings-row__copy";
 const favTitle=document.createElement("h2");favTitle.textContent="Избранное";
 const favDesc=document.createElement("p");favDesc.textContent=`Сейчас сохранено ${favorites().length} элементов. Данные хранятся в этом браузере.`;
 favCopy.append(favTitle,favDesc);
 const clear=document.createElement("button");clear.type="button";clear.className="settings-danger";clear.textContent="Очистить";
 clear.disabled=!favorites().length;clear.addEventListener("click",()=>{if(!favorites().length)return;if(!confirm("Удалить все элементы из избранного?"))return;localStorage.removeItem("xz-favorites");showSettingsSection(label);});
 favoritesRow.append(favCopy,clear);card.append(favoritesRow);
 const about=document.createElement("div");about.className="settings-about";about.innerHTML="<span>XZ Media</span><span>Каталог и поиск через TMDB</span>";card.append(about);
 content.append(card);
}
function showSimpleSection(section,label) {
 ++loadSequence; headerTitle.textContent=label;
 document.querySelectorAll("[data-section]").forEach(item=>{const selected=item.dataset.section===section;item.classList.toggle("is-selected",selected);item.setAttribute("aria-current",selected?"page":"false");});
 content.innerHTML="";
 const notice=document.createElement("div"); notice.className="section-notice"; notice.textContent=section==="settings"?"Настройки появятся в следующем обновлении.":"Раздел пока не реализован."; content.append(notice);
}
window.addEventListener("xz:section",event=>{const {section,label}=event.detail;if(section==="home")loadHome();else if(["movies","series","animation"].includes(section))showCatalogSection(section,label);else if(section==="favorites")showFavoritesSection(label);else if(section==="settings")showSettingsSection(label);else showSimpleSection(section,label);});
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
  const items=(result.results||[]).filter(item=>item.media_type==="movie"||item.media_type==="tv").sort((a,b)=>(b.popularity||0)-(a.popularity||0));
  const subtitle=document.createElement("p"); subtitle.textContent="По запросу: "+query+" · "+items.length+" результатов";
  intro.append(heading,subtitle); content.append(intro);
  if(items.length){
   let filter="all";
   const controls=document.createElement("div"); controls.className="search-filters"; controls.setAttribute("role","group"); controls.setAttribute("aria-label","Фильтр результатов поиска");
   const grid=document.createElement("div"); grid.className="search-results-grid";
   const render=()=>{grid.replaceChildren();items.filter(item=>filter==="all"||(filter==="movies"?item.media_type==="movie":item.media_type==="tv")).forEach(item=>grid.append(card(item,item.media_type)));};
   [["all","Все"],["movies","Фильмы"],["series","Сериалы"]].forEach(([value,label])=>{
    const button=document.createElement("button"); button.type="button"; button.className="search-filter"+(value===filter?" is-active":""); button.textContent=label; button.setAttribute("aria-pressed",String(value===filter));
    button.addEventListener("click",()=>{filter=value;controls.querySelectorAll(".search-filter").forEach(btn=>{const active=btn===button;btn.classList.toggle("is-active",active);btn.setAttribute("aria-pressed",String(active));});render();});
    controls.append(button);
   });
   content.append(controls); render(); content.append(grid);
  } else {
   const empty=document.createElement("div"); empty.className="search-empty"; empty.innerHTML='<div class="search-empty__icon">⌕</div><h2>Ничего не найдено</h2><p>Попробуйте изменить название или убрать часть запроса.</p>'; content.append(empty);
  }
 }catch{if(seq===searchSequence)showCatalogError("Поиск временно недоступен. Проверьте соединение и попробуйте ещё раз.");}
});
