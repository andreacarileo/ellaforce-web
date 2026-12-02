/* =========================================================
   Ellaforce Studio — Configuración
   ========================================================= */

// WhatsApp (código de país + número, sin "+" ni espacios)
const WHATSAPP_NUMBER = "56930633757";

// Página de BoxMagic para comprar planes y agendar clases
const BOOKING_URL = "https://boxmagic.cl/sport_page/EllaforceStudio";

// Disciplinas que aparecen en la grilla
const CLASS_TYPES = {
  reformer: "Reformer Fuerza",
  pilates: "Pilates Fuerza",
  barre: "Barré HIIT",
  yoga: "Yoga",
  ballet: "Ballet Consciente",
};

const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

// Horarios. Formato: [hora, día, tipo, detalle]
// tipo: reformer | pilates | barre | yoga | ballet
// detalle: "sup" (tren superior), "inf" (tren inferior) o un texto libre
const SCHEDULE = [
  // ---- Mañana ----
  ["8:00", "Lunes", "reformer", "sup"],
  ["8:00", "Martes", "barre", ""],
  ["8:00", "Miércoles", "reformer", "inf"],
  ["8:00", "Jueves", "barre", ""],
  ["8:00", "Viernes", "reformer", "sup"],

  ["9:00", "Lunes", "reformer", "inf"],
  ["9:00", "Martes", "pilates", "sup"],
  ["9:00", "Miércoles", "reformer", "sup"],
  ["9:00", "Jueves", "pilates", "inf"],
  ["9:00", "Viernes", "reformer", "inf"],

  ["10:00", "Lunes", "reformer", "sup"],
  ["10:00", "Martes", "pilates", "inf"],
  ["10:00", "Miércoles", "reformer", "inf"],
  ["10:00", "Jueves", "pilates", "sup"],
  ["10:00", "Viernes", "reformer", "sup"],
  ["10:00", "Sábado", "pilates", "inf"],

  ["11:00", "Sábado", "pilates", "sup"],
  ["12:00", "Sábado", "barre", ""],

  // ---- Tarde ----
  ["18:00", "Lunes", "pilates", "sup"],
  ["18:00", "Martes", "reformer", "inf"],
  ["18:00", "Miércoles", "barre", ""],
  ["18:00", "Jueves", "pilates", "inf"],
  ["18:00", "Viernes", "reformer", "sup"],

  ["19:00", "Lunes", "barre", ""],
  ["19:00", "Martes", "reformer", "sup"],
  ["19:00", "Miércoles", "pilates", "inf"],
  ["19:00", "Jueves", "barre", ""],
  ["19:00", "Viernes", "reformer", "inf"],

  ["20:00", "Lunes", "pilates", "inf"],
  ["20:00", "Martes", "reformer", "inf"],
  ["20:00", "Miércoles", "pilates", "sup"],
  ["20:00", "Jueves", "yoga", "Dolor lumbar"],
  ["20:00", "Viernes", "reformer", "sup"],
];

/* ========================================================= */

const DETAIL = { sup: "Tren superior", inf: "Tren inferior" };
const detailText = (d) => DETAIL[d] ?? d;
const toMinutes = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

// --- Links de WhatsApp y de reservas ---
document.querySelectorAll("[data-whatsapp]").forEach((el) => {
  const msg = encodeURIComponent(el.dataset.whatsapp || "");
  el.href = `https://wa.me/${WHATSAPP_NUMBER}${msg ? `?text=${msg}` : ""}`;
  el.target = "_blank";
  el.rel = "noopener";
});
document.querySelectorAll("[data-booking]").forEach((el) => {
  el.href = BOOKING_URL;
  el.target = "_blank";
  el.rel = "noopener";
});

// --- Cantidad de clases semanales (hero) ---
document.querySelectorAll("[data-count-classes]").forEach((el) => (el.textContent = SCHEDULE.length));

// --- Header al hacer scroll + botón flotante ---
const header = document.getElementById("header");
const waFloat = document.querySelector(".wa-float");
const onScroll = () => {
  const y = window.scrollY;
  header.classList.toggle("is-scrolled", y > 20);
  waFloat.classList.toggle("is-visible", y > window.innerHeight * 0.6);
};
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// --- Menú mobile ---
const toggle = document.getElementById("menuToggle");
const setMenu = (open) => {
  document.body.classList.toggle("menu-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
};
toggle.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
document.querySelectorAll("#nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

// --- Horarios ---
const timetable = document.getElementById("timetable");
const times = [...new Set(SCHEDULE.map(([t]) => t))].sort((a, b) => toMinutes(a) - toMinutes(b));
const find = (time, day) => SCHEDULE.find(([t, d]) => t === time && d === day);

const slotGrid = ([, , type, detail]) => `
  <div class="slot" data-type="${type}">
    <strong>${CLASS_TYPES[type]}</strong>
    ${detail ? `<small>${detailText(detail)}</small>` : ""}
  </div>`;

// Vista de escritorio: grilla hora × día
let grid = `<div class="tt-grid" role="table" aria-label="Horario semanal">`;
grid += `<div></div>${DAYS.map((d) => `<div class="tt-day" role="columnheader">${d}</div>`).join("")}`;
let band = null;
times.forEach((time) => {
  const current = toMinutes(time) < 13 * 60 ? "Mañana" : "Tarde";
  if (current !== band) {
    band = current;
    grid += `<div class="tt-band">${band}</div>`;
  }
  grid += `<div class="tt-time" role="rowheader">${time}</div>`;
  grid += DAYS.map((day) => {
    const c = find(time, day);
    return c ? slotGrid(c) : `<div class="tt-cell" aria-hidden="true"></div>`;
  }).join("");
});
grid += `</div>`;

// Vista móvil: pestañas por día
const mobile = `
  <div class="tt-mobile">
    <div class="tt-tabs" role="tablist" aria-label="Día">
      ${DAYS.map((d, i) => `<button class="tt-tab" role="tab" data-day="${i}" aria-label="${d}">${d.slice(0, 3)}</button>`).join("")}
    </div>
    <div class="tt-list" id="ttList" role="tabpanel"></div>
  </div>`;

timetable.innerHTML = grid + mobile;

let activeFilter = "all";
const applyFilter = () => {
  timetable.querySelectorAll(".slot").forEach((slot) => {
    slot.classList.toggle("is-dim", activeFilter !== "all" && slot.dataset.type !== activeFilter);
  });
};

const ttList = document.getElementById("ttList");
const showDay = (i) => {
  const day = DAYS[i];
  const items = SCHEDULE
    .filter(([, d]) => d === day)
    .sort((a, b) => toMinutes(a[0]) - toMinutes(b[0]));
  ttList.innerHTML = items.length
    ? items.map(([time, , type, detail]) => `
        <div class="slot" data-type="${type}">
          <time>${time}</time>
          <div>
            <strong>${CLASS_TYPES[type]}</strong>
            ${detail ? `<small>${detailText(detail)}</small>` : ""}
          </div>
        </div>`).join("")
    : `<p class="tt-empty">No hay clases este día.</p>`;
  timetable.querySelectorAll(".tt-tab").forEach((t, j) => {
    t.classList.toggle("is-active", j === i);
    t.setAttribute("aria-selected", String(j === i));
  });
  applyFilter();
};
timetable.querySelectorAll(".tt-tab").forEach((t) => t.addEventListener("click", () => showDay(Number(t.dataset.day))));

// Arranca en el día de hoy (domingo → lunes)
const today = new Date().getDay();
showDay(today === 0 ? 0 : today - 1);

document.querySelectorAll(".filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((b) => {
      b.classList.toggle("is-active", b === btn);
      b.setAttribute("aria-pressed", String(b === btn));
    });
    activeFilter = btn.dataset.filter;
    applyFilter();
  });
});

// --- Fotos: quitar la decoración cuando hay una foto propia ---
document.querySelectorAll(".photo").forEach((el) => {
  const match = getComputedStyle(el).getPropertyValue("--img").match(/url\(["']?(.*?)["']?\)/);
  if (!match) return;
  const img = new Image();
  img.onload = () => el.classList.add("is-loaded");
  img.src = match[1];
});

// --- Animaciones de entrada ---
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  revealEls.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    const i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty("--d", `${Math.min(i, 6) * 0.08}s`);
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-in"));
}

// --- Año del footer ---
document.getElementById("year").textContent = new Date().getFullYear();
