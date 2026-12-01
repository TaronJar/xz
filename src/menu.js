const panel = document.querySelector(".menu-panel");
const backdrop = document.querySelector(".menu-backdrop");
const trigger = document.querySelector(".head__menu");
const title = document.querySelector(".head__title");
const items = [...panel.querySelectorAll("[data-section]")];
let mobileOpen = false, activeIndex = 0;
const searchToggle=document.createElement("button");searchToggle.className="head__search-toggle";searchToggle.type="button";searchToggle.setAttribute("aria-label","Поиск");searchToggle.textContent="⌕";
const searchForm=document.createElement("form");searchForm.className="head__search";searchForm.hidden=true;
const searchInput=document.createElement("input");searchInput.type="search";searchInput.placeholder="Фильмы, сериалы…";searchInput.setAttribute("aria-label","Поиск фильмов и сериалов");searchInput.autocomplete="off";const searchSubmit=document.createElement("button");searchSubmit.type="submit";searchSubmit.textContent="Найти";searchForm.append(searchInput,searchSubmit);trigger.after(searchToggle,searchForm);
searchToggle.addEventListener("click",()=>{const opening=searchForm.hidden;searchForm.hidden=!opening;searchToggle.setAttribute("aria-expanded",String(opening));if(opening)searchInput.focus();else searchInput.value="";});
searchForm.addEventListener("submit",event=>{event.preventDefault();const query=searchInput.value.trim();if(query)window.dispatchEvent(new CustomEvent("xz:search",{detail:{query}}));});\nsearchInput.addEventListener("keydown",event=>{if(event.key==="Escape"){searchForm.hidden=true;searchToggle.setAttribute("aria-expanded","false");searchInput.value="";searchToggle.focus();}});\nwindow.addEventListener("xz:search",()=>{searchForm.hidden=true;searchToggle.setAttribute("aria-expanded","false");});

const isMobile = () => window.matchMedia("(max-width: 700px)").matches;
function focusItem(index) { activeIndex = (index + items.length) % items.length; items.forEach((item,i)=>item.classList.toggle("is-focused",i===activeIndex)); items[activeIndex].focus(); }
function openMobileMenu(){mobileOpen=true;panel.classList.add("is-open");backdrop.classList.add("is-visible");trigger.setAttribute("aria-expanded","true");focusItem(activeIndex);}
function closeMobileMenu({restoreFocus=true}={}){if(!mobileOpen)return;mobileOpen=false;panel.classList.remove("is-open");backdrop.classList.remove("is-visible");trigger.setAttribute("aria-expanded","false");if(restoreFocus)trigger.focus();}
function toggleMenu(){if(isMobile()){mobileOpen?closeMobileMenu():openMobileMenu();}else{document.body.classList.toggle("sidebar-collapsed");const collapsed=document.body.classList.contains("sidebar-collapsed");trigger.setAttribute("aria-expanded",String(!collapsed));trigger.setAttribute("aria-label",collapsed?"Развернуть меню":"Свернуть меню");}}
function selectSection(item){const section=item.dataset.section,label=item.dataset.label;title.textContent=label;items.forEach(entry=>{entry.classList.toggle("is-selected",entry===item);entry.setAttribute("aria-current",entry===item?"page":"false");});window.dispatchEvent(new CustomEvent("xz:section",{detail:{section,label}}));if(isMobile())closeMobileMenu();}
trigger.addEventListener("click",toggleMenu);
backdrop.addEventListener("click",()=>closeMobileMenu());
items.forEach((item,index)=>{item.addEventListener("click",()=>selectSection(item));item.addEventListener("focus",()=>{activeIndex=index;items.forEach(entry=>entry.classList.toggle("is-focused",entry===item));});});
panel.addEventListener("keydown",event=>{if(event.key==="ArrowDown"){event.preventDefault();focusItem(activeIndex+1);}else if(event.key==="ArrowUp"){event.preventDefault();focusItem(activeIndex-1);}else if(event.key==="Home"){event.preventDefault();focusItem(0);}else if(event.key==="End"){event.preventDefault();focusItem(items.length-1);}else if(event.key==="Escape"){event.preventDefault();closeMobileMenu();}});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&mobileOpen){event.preventDefault();closeMobileMenu();}});
window.addEventListener("resize",()=>{if(!isMobile()&&mobileOpen)closeMobileMenu({restoreFocus:false});});
export { openMobileMenu, closeMobileMenu };
