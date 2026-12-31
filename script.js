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
  aeroyoga: "AeroYoga",
  pilatesReformer: "Pilates Reformer",
  ballet: "Ballet Consciente",
};

const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

// Horarios de enero 2027. Formato: [hora, día, tipo, detalle, quién hace la clase, término]
// tipo: reformer | pilates | barre | yoga | aeroyoga | pilatesReformer | ballet
// término: solo para clases que no duran 50 minutos (opcional)
// detalle: "sup" (tren superior), "inf" (tren inferior) o un texto libre
const SCHEDULE = [
  // ---- Mañana ----
  ["9:00", "Lunes", "aeroyoga", "", "Mitsu Mancilla"],
  ["9:00", "Martes", "reformer", "sup", "Fran Guerra"],
  ["9:00", "Miércoles", "aeroyoga", "", "Mitsu Mancilla"],
  ["9:00", "Jueves", "reformer", "inf", "Esperanza"],
  ["9:00", "Viernes", "aeroyoga", "", "Mitsu Mancilla"],

  ["10:00", "Lunes", "ballet", "Inicial", "", "11:30"],
  ["10:00", "Martes", "reformer", "inf", "Fran Guerra"],
  ["10:00", "Miércoles", "ballet", "Inicial", "", "11:30"],
  ["10:00", "Jueves", "reformer", "sup", "Esperanza"],
  ["10:00", "Viernes", "pilatesReformer", "", "Mitsu Mancilla"],
  ["10:00", "Sábado", "reformer", "inf", "Andrea Carileo"],

  ["11:00", "Martes", "barre", "", "Andrea Carileo"],
  ["11:00", "Jueves", "barre", "", "Andrea Carileo"],
  ["11:00", "Viernes", "pilatesReformer", "", "Mitsu Mancilla"],
  ["11:00", "Sábado", "reformer", "sup", "Andrea Carileo"],

  ["12:00", "Lunes", "ballet", "Básico Intermedio", "", "13:30"],
  ["12:00", "Miércoles", "ballet", "Básico Intermedio", "", "13:30"],
  ["12:00", "Sábado", "barre", "", "Andrea Carileo"],

  // ---- Tarde ----
  ["17:00", "Martes", "pilates", "sup", "Andrea Carileo"],
  ["17:00", "Jueves", "pilates", "inf", "Andrea Carileo"],
  ["17:00", "Viernes", "reformer", "inf", "Andrea Carileo"],

  ["18:00", "Lunes", "reformer", "sup", "Andrea Carileo"],
  ["18:00", "Martes", "ballet", "Inicial", "", "19:30"],
  ["18:00", "Miércoles", "reformer", "inf", "Andrea Carileo"],
  ["18:00", "Jueves", "ballet", "Inicial", "", "19:30"],
  ["18:00", "Viernes", "reformer", "sup", "Andrea Carileo"],

  ["19:00", "Lunes", "reformer", "inf", "Andrea Carileo"],
  ["19:00", "Miércoles", "reformer", "sup", "Andrea Carileo"],
  ["19:00", "Viernes", "reformer", "inf", "Andrea Carileo"],

  ["19:30", "Martes", "ballet", "Básico Intermedio", "", "21:00"],
  ["19:30", "Jueves", "ballet", "Básico Intermedio", "", "21:00"],

  ["20:00", "Lunes", "reformer", "sup", "Andrea Carileo"],
  ["20:00", "Miércoles", "reformer", "inf", "Andrea Carileo"],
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
// Filas de la grilla: una por hora (una clase a las 19:30 se ubica en la fila de las 20:00)
const rowHour = (t) => Math.ceil(toMinutes(t) / 60);
const hours = [...new Set(SCHEDULE.map(([t]) => rowHour(t)))].sort((a, b) => a - b);
const isMorning = (h) => h < 13;

const slotGrid = ([time, , type, detail, teacher, end], place) => `
  <div class="slot" data-type="${type}" style="${place}">
    <strong>${CLASS_TYPES[type]}</strong>
    ${detail ? `<small>${detailText(detail)}</small>` : ""}
    ${teacher ? `<span class="slot__who">${teacher}</span>` : ""}
    ${end ? `<span class="slot__range">${time} – ${end}</span>` : ""}
  </div>`;

// Vista de escritorio: grilla hora × día
let grid = `<div class="tt-grid" role="table" aria-label="Horario semanal">`;
grid += `<div></div>${DAYS.map((d) => `<div class="tt-day" role="columnheader">${d}</div>`).join("")}`;
let band = null;
let row = 1;
hours.forEach((hour) => {
  const current = isMorning(hour) ? "Mañana" : "Tarde";
  row += 1;
  if (current !== band) {
    band = current;
    grid += `<div class="tt-band" style="grid-row:${row}">${band}</div>`;
    row += 1;
  }
  grid += `<div class="tt-time" role="rowheader" style="grid-row:${row}">${hour}:00</div>`;
  DAYS.forEach((day, i) => {
    const place = (span = 1) => `grid-column:${i + 2};grid-row:${row} / span ${span}`;
    const c = SCHEDULE.find(([t, d]) => d === day && rowHour(t) === hour);
    if (c) {
      // Las clases largas ocupan todas las filas que alcanzan a cubrir
      const span = c[5]
        ? hours.filter((h) => h >= hour && h * 60 < toMinutes(c[5]) && isMorning(h) === isMorning(hour)).length
        : 1;
      grid += slotGrid(c, place(span));
      return;
    }
    const covered = SCHEDULE.some(([t, d, , , , end]) =>
      d === day && end && rowHour(t) < hour && hour * 60 < toMinutes(end));
    if (!covered) grid += `<div class="tt-cell" aria-hidden="true" style="${place()}"></div>`;
  });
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
    ? items.map(([time, , type, detail, teacher, end]) => `
        <div class="slot" data-type="${type}">
          <time>${time}</time>
          <div>
            <strong>${CLASS_TYPES[type]}</strong>
            ${detail ? `<small>${detailText(detail)}${end ? ` · a ${end}` : ""}</small>` : ""}
            ${teacher ? `<span class="slot__who">${teacher}</span>` : ""}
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
