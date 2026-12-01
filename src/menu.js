const panel = document.querySelector(".menu-panel");
const backdrop = document.querySelector(".menu-backdrop");
const trigger = document.querySelector(".head__menu");
const title = document.querySelector(".head__title");
const emptyState = document.querySelector(".section-empty");
const items = [...panel.querySelectorAll("[data-section]")];

let open = false;
let activeIndex = 0;

function focusItem(index) {
  activeIndex = (index + items.length) % items.length;
  items.forEach((item, i) => item.classList.toggle("is-focused", i === activeIndex));
  items[activeIndex].focus();
}

function showMenu() {
  if (open) return;
  open = true;
  panel.classList.add("is-open");
  backdrop.classList.add("is-visible");
  trigger.setAttribute("aria-expanded", "true");
  focusItem(activeIndex);
}

function hideMenu({ restoreFocus = true } = {}) {
  if (!open) return;
  open = false;
  panel.classList.remove("is-open");
  backdrop.classList.remove("is-visible");
  trigger.setAttribute("aria-expanded", "false");
  if (restoreFocus) trigger.focus();
}

function toggleMenu() {
  open ? hideMenu() : showMenu();
}

function selectSection(item) {
  const section = item.dataset.section;
  const label = item.dataset.label;
  title.textContent = label;
  items.forEach(entry => {
    entry.classList.toggle("is-selected", entry === item);
    entry.setAttribute("aria-current", entry === item ? "page" : "false");
  });
  emptyState.hidden = section === "home";
  if (!emptyState.hidden) emptyState.textContent = `Раздел «${label}» пока не подключён.`;
  hideMenu();
}

trigger.addEventListener("click", toggleMenu);
backdrop.addEventListener("click", () => hideMenu());
items.forEach((item, index) => {
  item.addEventListener("click", () => selectSection(item));
  item.addEventListener("focus", () => {
    activeIndex = index;
    items.forEach(entry => entry.classList.toggle("is-focused", entry === item));
  });
});

panel.addEventListener("keydown", event => {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    focusItem(activeIndex + 1);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    focusItem(activeIndex - 1);
  } else if (event.key === "Home") {
    event.preventDefault();
    focusItem(0);
  } else if (event.key === "End") {
    event.preventDefault();
    focusItem(items.length - 1);
  } else if (event.key === "Escape") {
    event.preventDefault();
    hideMenu();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && open) {
    event.preventDefault();
    hideMenu();
  }
});

export { showMenu, hideMenu };
