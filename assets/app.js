(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const icons = {
    layout:
      '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    ruler:
      '<path d="m21.3 8.7-6-6a1 1 0 0 0-1.4 0l-11.2 11.2a1 1 0 0 0 0 1.4l6 6a1 1 0 0 0 1.4 0L21.3 10a1 1 0 0 0 0-1.4Z"/><path d="m7.5 10.5 2 2m1-5 2 2m1-5 2 2m-11 7 2 2"/>',
    body: '<circle cx="12" cy="4.5" r="2"/><path d="M8 22V12l-3 3m11 7V12l3 3M5 8l4-2h6l4 2m-7-1v9m-4-4h8"/>',
    target:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    rotate: '<path d="M3 11a9 9 0 0 1 15.3-6.4L21 7M21 3v4h-4M21 13a9 9 0 0 1-15.3 6.4L3 17m0 4v-4h4"/>',
    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    dumbbell: '<path d="m6 6 12 12m-16-8 4-4m-4 4 4 4m16 0-4 4m4-4-4-4M8 2 2 8m20 8-6 6"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    "chevron-left": '<path d="m15 18-6-6 6-6"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    database:
      '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 4 18 4 18 0V5M3 12c0 4 18 4 18 0"/>',
    upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 17v4h16v-4"/>',
    shield: '<path d="M12 22s9-4 9-11V5l-9-3-9 3v6c0 7 9 11 9 11Z"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    sparkle: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
    scale: '<path d="M4 5h16v14H4zM8 10a4 4 0 0 1 8 0m-4 0 2-2"/>',
    trending: '<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    list: '<path d="M9 5h12M9 12h12M9 19h12M4 5h.01M4 12h.01M4 19h.01"/>',
  };
  function icon(name) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.info}</svg>`;
  }
  $$("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
  const metrics = [
    {
      key: "peso",
      name: "Peso",
      group: "General",
      unit: "kg",
      how: "Pésate a la misma hora, idealmente al despertar, en condiciones similares.",
      typ: "neutral",
    },
    {
      key: "cuello",
      name: "Cuello",
      group: "Tronco",
      unit: "cm",
      how: "Rodea la parte media del cuello, sin apretar la cinta.",
    },
    {
      key: "hombros",
      name: "Hombros",
      group: "Tronco",
      unit: "cm",
      how: "Mide el contorno alrededor de la parte más ancha de ambos hombros.",
    },
    {
      key: "pecho",
      name: "Pecho / tórax",
      group: "Tronco",
      unit: "cm",
      how: "Pasa la cinta horizontal alrededor del tórax, a la altura de los pezones, sin inflar el pecho.",
    },
    {
      key: "bicepI",
      name: "Bíceps izquierdo",
      group: "Brazos",
      unit: "cm",
      how: "Mide la parte media del brazo izquierdo, manteniendo el músculo relajado.",
    },
    {
      key: "bicepD",
      name: "Bíceps derecho",
      group: "Brazos",
      unit: "cm",
      how: "Mide la parte media del brazo derecho, manteniendo el músculo relajado.",
    },
    {
      key: "antebrazoI",
      name: "Antebrazo izquierdo",
      group: "Brazos",
      unit: "cm",
      how: "Rodea la parte más ancha del antebrazo izquierdo, con el brazo relajado.",
    },
    {
      key: "antebrazoD",
      name: "Antebrazo derecho",
      group: "Brazos",
      unit: "cm",
      how: "Rodea la parte más ancha del antebrazo derecho, con el brazo relajado.",
    },
    {
      key: "cintura",
      name: "Cintura",
      group: "Tronco",
      unit: "cm",
      how: "Mide en la parte más estrecha del abdomen, al exhalar normalmente y sin meter barriga.",
      typ: "down",
    },
    {
      key: "cadera",
      name: "Cadera / glúteos",
      group: "Tronco",
      unit: "cm",
      how: "Pasa la cinta horizontal por la parte más ancha de la cadera y los glúteos.",
    },
    {
      key: "musloI",
      name: "Muslo izquierdo",
      group: "Piernas",
      unit: "cm",
      how: "Rodea la zona más ancha del muslo izquierdo, de pie y sin contraer.",
    },
    {
      key: "musloD",
      name: "Muslo derecho",
      group: "Piernas",
      unit: "cm",
      how: "Rodea la zona más ancha del muslo derecho, de pie y sin contraer.",
    },
    {
      key: "pantorrillaI",
      name: "Pantorrilla izquierda",
      group: "Piernas",
      unit: "cm",
      how: "Rodea la parte más ancha de la pantorrilla izquierda, sin elevar el talón.",
    },
    {
      key: "pantorrillaD",
      name: "Pantorrilla derecha",
      group: "Piernas",
      unit: "cm",
      how: "Rodea la parte más ancha de la pantorrilla derecha, sin elevar el talón.",
    },
  ];
  const metricByKey = Object.fromEntries(metrics.map((m) => [m.key, m]));
  // Keep the original key so existing records on this origin remain available.
  const keyStorage = "fitmetric-state-v1";
  const emptyState = () => ({ entries: [], goals: {}, training: {} });
  function load() {
    try {
      const stored = JSON.parse(localStorage.getItem(keyStorage) || "null");
      return stored ? normalizeState(stored) : emptyState();
    } catch {
      return emptyState();
    }
  }
  let state,
    editingId = null,
    view = "dashboard",
    selectedMetric = "cintura",
    chartWindow = "90",
    previousFocus = null;
  const dateISO = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const parseDate = (s) => new Date(`${s}T12:00:00`);
  const plusDays = (d, days) => {
    let o = new Date(d);
    o.setDate(o.getDate() + days);
    return o;
  };
  const fmtDate = (s, opts = { day: "numeric", month: "short", year: "numeric" }) => {
    try {
      return new Intl.DateTimeFormat("es-EC", opts).format(parseDate(s));
    } catch {
      return s;
    }
  };
  const nfmt = (v, max = 1) =>
    new Intl.NumberFormat("es-EC", { maximumFractionDigits: max, minimumFractionDigits: 0 }).format(v);
  const esc = (t) =>
    String(t ?? "").replace(
      /[&<>"']/g,
      (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[x],
    );
  const isVal = (v) =>
    Number.isFinite(Number(v)) && v !== "" && v !== null && v !== undefined && Number(v) > 0;
  const today = dateISO(new Date());
  function validDate(value) {
    return (
      typeof value === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      dateISO(parseDate(value)) === value
    );
  }

  function normalizeState(data) {
    if (!data || !Array.isArray(data.entries)) throw new Error("Formato incompatible");
    const entries = new Map(),
      ids = new Set();
    for (const row of data.entries) {
      if (!row || !validDate(row.date)) throw new Error("Fecha inválida");
      let id = String(row.id ?? "");
      if (!id || ids.has(id)) id = `import-${row.date}-${ids.size}`;
      ids.add(id);
      const normalized = {
        id,
        date: row.date,
        trained: ["si", "no"].includes(row.trained) ? row.trained : "",
        mood: ["excelente", "bien", "normal", "cansado"].includes(row.mood) ? row.mood : "",
        notes: typeof row.notes === "string" ? row.notes.slice(0, 400) : "",
      };
      for (const { key } of metrics) {
        if (isVal(row[key]) && Number(row[key]) <= 1000) normalized[key] = Number(row[key]);
      }
      entries.set(row.date, normalized);
    }

    const goals = {};
    for (const { key } of metrics) {
      const goal = data.goals?.[key];
      if (isVal(goal?.target) && Number(goal.target) <= 1000 && ["up", "down"].includes(goal.dir)) {
        goals[key] = { target: Number(goal.target), dir: goal.dir };
      }
    }

    const training = {};
    for (const [date, value] of Object.entries(data.training || {})) {
      if (validDate(date) && typeof value === "boolean") training[date] = value;
    }
    return { entries: [...entries.values()], goals, training };
  }

  state = load();
  const getEntries = () => [...state.entries].sort((a, b) => a.date.localeCompare(b.date));
  const isTraining = (date) =>
    state.training[date] ?? state.entries.some((row) => row.date === date && row.trained === "si");
  function persist() {
    try {
      localStorage.setItem(keyStorage, JSON.stringify(state));
      return true;
    } catch (e) {
      toast("El navegador bloqueó el guardado local. Exporta tus datos en JSON.", "error");
      return false;
    }
  }
  function toast(msg, type = "good") {
    let d = document.createElement("div");
    d.className = "toast" + (type === "error" ? " error" : "");
    d.textContent = msg;
    $("toastRegion").appendChild(d);
    setTimeout(() => d.remove(), 4000);
  }
  function navigate(to) {
    view = to === "cuerpo" ? "dashboard" : to;
    $$(".view").forEach((section) => section.classList.toggle("active", section.id === "view-" + view));
    $$(".nav-link").forEach((button) => {
      const active = button.dataset.view === to;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    const names = {
      dashboard: "Resumen",
      cuerpo: "Visor corporal",
      medidas: "Historial",
      objetivos: "Objetivos",
      calendario: "Calendario",
      guia: "Guía de medición",
      datos: "Datos y respaldos",
    };
    $("crumb").textContent = names[to];
    setMenu(false);
    render();
    if (to === "cuerpo") {
      requestAnimationFrame(() => $("bodySection").scrollIntoView({ block: "start" }));
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }
  $$("[data-nav]").forEach((b) => b.addEventListener("click", () => navigate(b.dataset.nav)));
  $$(".nav-link").forEach((b) => b.addEventListener("click", () => navigate(b.dataset.view)));
  $$("[data-add]").forEach((b) => b.addEventListener("click", () => openModal()));
  $("avatarBtn").onclick = () => navigate("datos");
  $("todayBtn").onclick = () => {
    selectedCalendarDate = today;
    calendarCursor = new Date();
    navigate("calendario");
  };
  function setMenu(open) {
    $("sidebar").classList.toggle("open", open);
    $("scrim").classList.toggle("show", open);
    $("menuBtn").setAttribute("aria-expanded", open);
  }
  $("menuBtn").onclick = () => setMenu($("menuBtn").getAttribute("aria-expanded") !== "true");
  $("scrim").onclick = () => setMenu(false);
  $("headerDate").textContent = new Intl.DateTimeFormat("es-EC", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());
  function pointsOf(key) {
    return getEntries()
      .filter((e) => isVal(e[key]))
      .map((e) => ({ date: e.date, value: Number(e[key]) }));
  }
  function renderKpis() {
    const entries = getEntries();
    const latest = entries.at(-1);
    const weekCount = entries.filter(
      (row) => row.date >= dateISO(plusDays(new Date(), -6)) && row.date <= today,
    ).length;
    const items = [
      { name: "Mediciones", value: entries.length, sub: "Registros en el historial", ico: "list" },
      {
        name: "Última medición",
        value: latest ? fmtDate(latest.date, { day: "numeric", month: "short" }) : "—",
        sub: latest ? fmtDate(latest.date, { weekday: "long" }) : "Sin registros",
        ico: "calendar",
      },
      {
        name: "Objetivos activos",
        value: Object.keys(state.goals).length,
        sub: "Metas configuradas",
        ico: "target",
      },
      { name: "Últimos 7 días", value: weekCount, sub: "Días con mediciones", ico: "activity" },
    ];
    $("kpis").innerHTML = items
      .map(
        (item) =>
          `<div class="kpi"><div class="kpi-top"><span>${item.name}</span><span class="kpi-ico">${icon(item.ico)}</span></div><div class="kpi-value">${item.value}</div><div class="kpi-sub">${item.sub}</div></div>`,
      )
      .join("");
  }
  function renderChart() {
    const { key, unit, name } = metricByKey[selectedMetric];
    const all = pointsOf(key);
    const cutoff = chartWindow === "all" ? "" : dateISO(plusDays(new Date(), 1 - Number(chartWindow)));
    const ps = all.filter((point) => point.date >= cutoff);
    const current = ps.at(-1)?.value;
    const delta = ps.length >= 2 ? Math.round((current - ps[0].value) * 10) / 10 : null;
    $("chartValue").textContent = current === undefined ? "—" : nfmt(current);
    $("chartUnit").textContent = unit;
    $("chartDelta").textContent =
      delta === null
        ? ps.length
          ? "1 medición"
          : "Sin mediciones"
        : `${delta > 0 ? "+" : ""}${nfmt(delta)} ${unit} en el período`;
    $("chartDelta").className =
      "trend-delta " + (delta === null ? "neutral" : delta < 0 ? "negative" : "");
    const dateOptions = { day: "numeric", month: "short" };
    $("chartRange").textContent =
      ps.length > 1
        ? `${fmtDate(ps[0].date, dateOptions)} – ${fmtDate(ps.at(-1).date, dateOptions)}`
        : ps.length
          ? fmtDate(ps[0].date, dateOptions)
          : "Sin datos en este período";
    $("chartEmpty").classList.toggle("hidden", ps.length > 0);
    $("chartEmptyTitle").textContent = all.length
      ? "Sin mediciones en este período"
      : "Tu primera medición";
    $("chartEmptyText").textContent = all.length
      ? "Amplía el período para consultar mediciones anteriores."
      : "Registra una medida para empezar a seguir su evolución.";
    $("trendChart").setAttribute(
      "aria-label",
      `Evolución de ${name.toLowerCase()}, ${ps.length} mediciones en ${unit}`,
    );
    if (!ps.length) {
      $("trendChart").innerHTML = "";
      return;
    }
    const W = 680,
      H = 252,
      L = 52,
      R = 18,
      T = 15,
      B = 32,
      innerW = W - L - R,
      innerH = H - T - B;
    let values = ps.map((p) => p.value),
      low = Math.min(...values),
      high = Math.max(...values),
      padding = Math.max((high - low) * 0.27, unit === "kg" ? 0.7 : 1.2),
      ymin = low - padding,
      ymax = high + padding;
    const minT = parseDate(ps[0].date).getTime(),
      maxT = parseDate(ps.at(-1).date).getTime();
    const xp = (p, i) =>
      maxT === minT
        ? L + innerW / 2
        : L + ((parseDate(p.date).getTime() - minT) / (maxT - minT)) * innerW;
    const yp = (v) => T + ((ymax - v) / (ymax - ymin)) * innerH;
    let coords = ps.map((p, i) => [xp(p, i), yp(p.value)]);
    let d = coords.map((c, i) => `${i ? "L" : "M"}${c[0].toFixed(2)} ${c[1].toFixed(2)}`).join(" ");
    let area = d + ` L${coords.at(-1)[0]} ${H - B} L${coords[0][0]} ${H - B} Z`;
    let grid = Array.from({ length: 5 }, (_, i) => {
      let v = ymax - ((ymax - ymin) * i) / 4,
        y = T + (i * innerH) / 4;
      return `<line x1="${L}" y1="${y}" x2="${W - R}" y2="${y}" stroke="#354d35" stroke-opacity=".16" stroke-dasharray="3,5"/><text x="${L - 9}" y="${y + 4}" fill="#566355" font-size="15" text-anchor="end">${nfmt(v)}</text>`;
    }).join("");
    const dateLabels = ps.length > 2 ? [ps[0], ps[Math.floor((ps.length - 1) / 2)], ps.at(-1)] : ps;
    let labels = dateLabels
      .map(
        (p, i) =>
          `<text x="${xp(p, i)}" y="${H - 9}" fill="#566355" font-size="15" text-anchor="middle">${esc(fmtDate(p.date, { day: "numeric", month: "short" }))}</text>`,
      )
      .join("");
    const dots = coords
      .map(
        (c, i) =>
          `<circle cx="${c[0]}" cy="${c[1]}" r="${i === coords.length - 1 ? 5 : 3.5}" fill="#648457" stroke="#fff" stroke-width="2"><title>${esc(fmtDate(ps[i].date))}: ${nfmt(ps[i].value)} ${unit}</title></circle>`,
      )
      .join("");
    $("trendChart").innerHTML =
      `<defs><linearGradient id="chartFade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8cb872" stop-opacity=".24"/><stop offset="1" stop-color="#8cb872" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${area}" fill="url(#chartFade)"/><path d="${d}" stroke="#51794b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>${dots}${labels}`;
  }
  function renderRecent() {
    let e = getEntries().slice(-3).reverse();
    $("recentEntries").innerHTML = e.length
      ? e
          .map((row) => {
            let num = metrics.filter((m) => isVal(row[m.key])).length;
            return `<div class="recent-row"><div class="recent-date"><strong>${parseDate(row.date).getDate()}</strong><small>${fmtDate(row.date, { month: "short" })}</small></div><div class="recent-main"><strong>${fmtDate(row.date, { weekday: "long", day: "numeric", month: "long" })}</strong><small>${num} campos registrados${row.trained === "si" ? " · Entrenamiento" : ""}</small></div><span class="recent-right">${isVal(row.peso) ? nfmt(row.peso) + " kg" : "✓"}</span></div>`;
          })
          .join("")
      : '<div class="empty-recent">Aún no has registrado mediciones.</div>';
  }
  function weekStart(d) {
    let b = new Date(d);
    b.setHours(12, 0, 0, 0);
    b.setDate(b.getDate() - ((b.getDay() + 6) % 7));
    return b;
  }
  function renderWeek() {
    let monday = weekStart(new Date());
    let names = ["L", "M", "X", "J", "V", "S", "D"];
    let days = Array.from({ length: 7 }, (_, i) => plusDays(monday, i));
    $("weekRange").textContent =
      `${fmtDate(dateISO(days[0]), { day: "numeric", month: "short" })} – ${fmtDate(dateISO(days[6]), { day: "numeric", month: "short" })}`;
    $("weekDays").innerHTML = days
      .map((d, i) => {
        let date = dateISO(d),
          done = isTraining(date);
        return `<button class="day-tile ${done ? "done" : ""} ${date === today ? "today" : ""}" data-train="${date}" title="${done ? "Desmarcar" : "Marcar"} entrenamiento: ${esc(fmtDate(date))}" aria-pressed="${done}"><span>${names[i]}</span><strong>${done ? "✓" : d.getDate()}</strong></button>`;
      })
      .join("");
    let c = days.filter((d) => isTraining(dateISO(d))).length;
    $("weekSummary").textContent = `${c} de 7 días marcados`;
  }
  function renderHistory() {
    let cols = [
      "date",
      "peso",
      "cuello",
      "hombros",
      "pecho",
      "bicepI",
      "bicepD",
      "antebrazoI",
      "antebrazoD",
      "cintura",
      "cadera",
      "musloI",
      "musloD",
      "pantorrillaI",
      "pantorrillaD",
    ];
    $("historyHead").innerHTML =
      "<tr>" +
      cols.map((k) => `<th>${k === "date" ? "Fecha" : esc(metricByKey[k].name)}</th>`).join("") +
      "<th>Acciones</th></tr>";
    let search = $("historySearch").value.trim().toLowerCase();
    let e = getEntries()
      .slice()
      .reverse()
      .filter((row) =>
        `${row.date} ${fmtDate(row.date)} ${row.notes || ""}`.toLowerCase().includes(search),
      );
    $("historyCount").textContent = `${e.length} registros`;
    $("historyBody").innerHTML = e
      .map(
        (row) =>
          `<tr><td>${esc(fmtDate(row.date))}</td>${cols
            .slice(1)
            .map((k) => `<td>${isVal(row[k]) ? nfmt(Number(row[k])) : "—"}</td>`)
            .join(
              "",
            )}<td><div class="action-cell"><button class="tiny-btn" data-edit="${esc(row.id)}">Editar</button><button class="tiny-btn remove" data-delete="${esc(row.id)}">Borrar</button></div></td></tr>`,
      )
      .join("");
    $("historyEmpty").classList.toggle("hidden", e.length > 0);
  }
  function renderGoals() {
    let met = 0,
      total = 0;
    $("goalsGrid").innerHTML = metrics
      .map((m) => {
        let goal = state.goals[m.key],
          value = Number(goal?.target),
          dir = goal?.dir || (m.typ === "down" ? "down" : "up"),
          pts = pointsOf(m.key),
          first = pts[0]?.value,
          last = pts.at(-1)?.value,
          valid = goal && Number.isFinite(value) && value > 0,
          progress = 0,
          metGoal = false;
        if (valid) {
          total++;
          if (isVal(last)) {
            metGoal = dir === "down" ? last <= value : last >= value;
            if (metGoal) {
              met++;
              progress = 100;
            } else if ((dir === "down" && first > value) || (dir === "up" && first < value)) {
              progress = Math.max(0, Math.min(100, ((last - first) / (value - first)) * 100));
            }
          }
        }
        return `<article class="panel goal-card"><div class="goal-top"><div class="goal-name">${esc(m.name)}</div><span class="goal-type">${m.unit}</span></div><div class="goal-readings"><strong>${isVal(last) ? nfmt(last) : "—"}</strong><small>${m.unit} actual${valid ? " · meta " + nfmt(value) : ""}</small></div><div class="goal-bar"><div style="width:${valid ? progress : 0}%"></div></div><div class="goal-current"><span>${valid ? (metGoal ? "✓ ¡Meta alcanzada!" : isVal(last) ? nfmt(progress) + "% del recorrido" : "Pendiente de medir") : "Sin objetivo definido"}</span><span>${valid ? `${dir === "down" ? "↓ Reducir" : "↑ Aumentar"}` : "Personaliza tu meta"}</span></div><form class="goal-form" data-goal="${m.key}"><input type="number" min="1" max="1000" step="0.1" inputmode="decimal" value="${valid ? value : ""}" placeholder="Meta en ${m.unit}" aria-label="Meta para ${esc(m.name)}" required><select aria-label="Dirección de cambio"><option value="up" ${dir === "up" ? "selected" : ""}>↑ Subir</option><option value="down" ${dir === "down" ? "selected" : ""}>↓ Bajar</option></select><button type="submit" aria-label="Guardar meta">✓</button></form></article>`;
      })
      .join("");
    $("goalsMet").textContent = `${met} / ${total}`;
  }
  let calendarCursor = new Date(),
    selectedCalendarDate = today;
  function renderCalendar() {
    let y = calendarCursor.getFullYear(),
      m = calendarCursor.getMonth(),
      monthStart = new Date(y, m, 1),
      weekday = (monthStart.getDay() + 6) % 7;
    let cells = [];
    for (let i = 0; i < 42; i++) {
      let d = new Date(y, m, 1 - weekday + i),
        ds = dateISO(d);
      let entry = getEntries().some((e) => e.date === ds);
      let trained = isTraining(ds);
      cells.push(
        `<button data-day="${ds}" class="${d.getMonth() !== m ? "outside" : ""} ${ds === today ? "today" : ""} ${ds === selectedCalendarDate ? "selected" : ""}" aria-label="${esc(fmtDate(ds))}${entry ? ", tiene mediciones" : ""}"><span>${d.getDate()}</span><span class="calendar-dots">${entry ? '<i class="calendar-dot"></i>' : ""}${trained ? '<i class="calendar-dot train"></i>' : ""}</span></button>`,
      );
    }
    $("calendarMonth").textContent = new Intl.DateTimeFormat("es-EC", {
      month: "long",
      year: "numeric",
    }).format(calendarCursor);
    $("calendarGrid").innerHTML = cells.join("");
    $("selectedDateTitle").textContent = fmtDate(selectedCalendarDate, {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    let e = getEntries().find((e) => e.date === selectedCalendarDate);
    $("selectedDayDesc").textContent = e
      ? "Estas son las medidas que anotaste ese día."
      : "Todavía no hay mediciones registradas este día.";
    $("selectedDayMeasurements").innerHTML = e
      ? metrics
          .filter((m) => isVal(e[m.key]))
          .map(
            (m) =>
              `<div class="day-detail-row"><span>${esc(m.name)}</span><strong>${nfmt(Number(e[m.key]))} ${m.unit}</strong></div>`,
          )
          .join("")
      : '<div class="empty-recent">Pulsa el botón de abajo para comenzar.</div>';
  }
  function renderGuide() {
    $("guideGrid").innerHTML = metrics
      .filter((m) => m.key !== "peso" && !m.key.endsWith("I"))
      .map(
        (m) =>
          `<button class="panel guide-item" data-select="${m.key}"><h2>${esc(m.name)}</h2><p>${esc(m.how)}</p><span class="inline-link">Ver en el visor ↗</span></button>`,
      )
      .join("");
  }
  function render() {
    if (view === "dashboard") {
      renderKpis();
      renderChart();
      renderRecent();
      renderWeek();
      renderSelection();
    } else if (view === "medidas") {
      renderHistory();
    } else if (view === "objetivos") {
      renderGoals();
    } else if (view === "calendario") {
      renderCalendar();
    } else if (view === "guia") {
      renderGuide();
    }
  }
  function buildMetricSelectors() {
    for (const id of ["chartMetric", "bodyMetric"]) {
      $(id).innerHTML = metrics
        .map(({ key, name }) => `<option value="${key}">${name}</option>`)
        .join("");
      $(id).addEventListener("change", (event) => selectMetric(event.target.value));
    }
  }
  $("chartWindow").addEventListener("change", (event) => {
    chartWindow = event.target.value;
    renderChart();
  });
  $("historySearch").addEventListener("input", renderHistory);
  $("goalsGrid").addEventListener("submit", (e) => {
    let f = e.target.closest("[data-goal]");
    if (!f) return;
    e.preventDefault();
    let target = Number(f.querySelector("input").value),
      dir = f.querySelector("select").value;
    if (!Number.isFinite(target) || target <= 0 || target > 1000) {
      toast("Escribe una meta positiva válida", "error");
      return;
    }
    state.goals[f.dataset.goal] = { target, dir };
    const saved = persist();
    renderGoals();
    if (saved) toast("Objetivo guardado");
  });
  $("weekDays").addEventListener("click", (e) => {
    let b = e.target.closest("[data-train]");
    if (!b) return;
    let k = b.dataset.train;
    state.training[k] = !isTraining(k);
    persist();
    renderWeek();
  });
  $("historyBody").addEventListener("click", (e) => {
    let edit = e.target.closest("[data-edit]"),
      del = e.target.closest("[data-delete]");
    if (edit) {
      let row = state.entries.find((x) => String(x.id) === edit.dataset.edit);
      if (row) openModal(row);
    }
    if (del) {
      let row = state.entries.find((x) => String(x.id) === del.dataset.delete);
      if (row && confirm(`¿Eliminar la medición del ${fmtDate(row.date)}?`)) {
        state.entries = state.entries.filter((x) => x !== row);
        const saved = persist();
        render();
        if (saved) toast("Registro eliminado");
      }
    }
  });
  $("prevMonth").onclick = () => {
    calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1);
    renderCalendar();
  };
  $("nextMonth").onclick = () => {
    calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1);
    renderCalendar();
  };
  $("calendarToday").onclick = () => {
    selectedCalendarDate = today;
    calendarCursor = new Date();
    renderCalendar();
  };
  $("calendarGrid").onclick = (e) => {
    let b = e.target.closest("[data-day]");
    if (!b) return;
    selectedCalendarDate = b.dataset.day;
    calendarCursor = parseDate(selectedCalendarDate);
    renderCalendar();
  };
  $("calendarAddBtn").onclick = () => {
    let row = state.entries.find((e) => e.date === selectedCalendarDate);
    openModal(row, selectedCalendarDate);
  };
  $("goToGuide").onclick = () => navigate("guia");
  $("guideGrid").onclick = (event) => {
    const button = event.target.closest("[data-select]");
    if (!button) return;
    selectMetric(button.dataset.select);
    navigate("cuerpo");
  };
  function openModal(row = null, date = today) {
    editingId = row ? row.id : null;
    $("modalTitle").textContent = row ? "Editar medición" : "Nueva medición";
    $("recordForm").reset();
    $("recordDate").value = row?.date || date;
    metrics.forEach((m) => {
      let el = $(`input-${m.key}`);
      if (el) el.value = isVal(row?.[m.key]) ? Number(row[m.key]) : "";
    });
    $("didTrain").value = row?.trained || "";
    $("mood").value = row?.mood || "";
    $("recordNotes").value = row?.notes || "";
    previousFocus = document.activeElement;
    $("recordModal").classList.remove("hidden");
    $("app").inert = true;
    document.body.style.overflow = "hidden";
    $("recordDate").focus();
  }
  function closeModal() {
    $("recordModal").classList.add("hidden");
    $("app").inert = false;
    document.body.style.overflow = "";
    editingId = null;
    (previousFocus?.isConnected
      ? previousFocus
      : document.querySelector(".view.active [data-add]")
    )?.focus();
  }
  $("closeModal").onclick = closeModal;
  $("cancelModal").onclick = closeModal;
  $("recordModal").addEventListener("click", (event) => {
    if (event.target === $("recordModal")) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    const modal = $("recordModal");
    if (event.key === "Escape") {
      if (!modal.classList.contains("hidden")) closeModal();
      else if ($("sidebar").classList.contains("open")) {
        setMenu(false);
        $("menuBtn").focus();
      }
    }
    if (event.key !== "Tab" || modal.classList.contains("hidden")) return;
    const controls = $$("button, input, select, textarea", modal);
    const first = controls[0],
      last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  function createFormFields() {
    let order = [
      "peso",
      "cuello",
      "hombros",
      "pecho",
      "bicepI",
      "bicepD",
      "antebrazoI",
      "antebrazoD",
      "cintura",
      "cadera",
      "musloI",
      "musloD",
      "pantorrillaI",
      "pantorrillaD",
    ];
    $("formFields").innerHTML = order
      .map((k) => {
        let m = metricByKey[k];
        return `<label class="field"><span>${esc(m.name)} · ${m.unit}</span><input type="number" min="0.1" max="1000" step="0.1" inputmode="decimal" id="input-${k}" name="${k}" /></label>`;
      })
      .join("");
  }
  $("recordForm").addEventListener("submit", (e) => {
    e.preventDefault();
    let ds = $("recordDate").value;
    if (!validDate(ds)) {
      toast("Revisa la fecha", "error");
      return;
    }
    let obj = {
      id: editingId ?? `r-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: ds,
      trained: $("didTrain").value,
      mood: $("mood").value,
      notes: $("recordNotes").value.trim(),
    };
    let filled = 0;
    for (let m of metrics) {
      let txt = $(`input-${m.key}`).value;
      if (txt === "") continue;
      let v = Number(txt);
      if (!Number.isFinite(v) || v <= 0 || v > 1000) {
        toast(`Revisa el valor de ${m.name}`, "error");
        return;
      }
      obj[m.key] = v;
      filled++;
    }
    if (filled === 0) {
      toast("Ingresa por lo menos una medida o el peso", "error");
      return;
    }
    let duplicate = state.entries.find((r) => r.date === ds && r.id !== editingId);
    if (duplicate && !confirm(`Ya existe una medición del ${fmtDate(ds)}. ¿Reemplazar sus datos?`))
      return;
    state.entries = state.entries.filter(
      (r) => r.id !== editingId && (!duplicate || r.id !== duplicate.id),
    );
    state.entries.push(obj);
    state.entries.sort((a, b) => a.date.localeCompare(b.date));
    const saved = persist();
    closeModal();
    render();
    if (saved) toast("Medición guardada");
  });
  // Exportación local (sin envío a servidores)
  function downloadFile(filename, blob) {
    const a = document.createElement("a"),
      url = URL.createObjectURL(blob);
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 6000);
  }
  $("exportCSV").onclick = () => {
    if (!state.entries.length) {
      toast("Todavía no tienes mediciones para exportar", "error");
      return;
    }
    let headings = ["Fecha", ...metrics.map((m) => m.name), "Entrenamiento", "Estado", "Notas"];
    let raw = state.entries
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((e) => [
        e.date,
        ...metrics.map((m) => (isVal(e[m.key]) ? String(Number(e[m.key])).replace(".", ",") : "")),
        e.trained || "",
        e.mood || "",
        e.notes || "",
      ]);
    const quote = (s) => {
      let t = String(s ?? "");
      if (/^[=+@\-\t\r]/.test(t) && !/^\d{4}-\d{2}-\d{2}$/.test(t)) t = "'" + t;
      return '"' + t.replace(/"/g, '""') + '"';
    };
    let csv = "\ufeff" + [headings, ...raw].map((row) => row.map(quote).join(";")).join("\r\n");
    downloadFile(
      "fitbody3d_medidas_" + today + ".csv",
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    toast("CSV descargado");
  };
  $("exportJSON").onclick = () => {
    let out = { app: "FitBody3D", version: 1, exportedAt: new Date().toISOString(), data: state };
    downloadFile(
      "fitbody3d_respaldo_" + today + ".json",
      new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }),
    );
    toast("Copia de seguridad descargada");
  };
  $("importJSON").onclick = () => $("importFile").click();
  $("importFile").onchange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      if (!["FitBody3D", "FitMetric"].includes(backup?.app) || backup.version !== 1)
        throw new Error("Formato incompatible");
      const restored = normalizeState(backup.data);
      if (!confirm("¿Reemplazar tus mediciones, objetivos y entrenamientos con este respaldo?")) return;
      state = restored;
      const saved = persist();
      render();
      if (saved) toast("Respaldo restaurado");
    } catch {
      toast("No se pudo importar. Selecciona un respaldo JSON de FitBody3D.", "error");
    } finally {
      event.target.value = "";
    }
  };
  $("clearAll").onclick = () => {
    if (!confirm("¿Borrar todas las mediciones, objetivos y días de entrenamiento de este navegador?"))
      return;
    state = emptyState();
    const saved = persist();
    render();
    if (saved) toast("Datos borrados de este navegador");
  };

  const model = window.createBodyViewer({
    canvas: $("bodyCanvas"),
    mesh: $("bodyMesh"),
    fallback: $("modelFallback"),
    hint: $("modelHint"),
    front: $("frontBtn"),
    back: $("backBtn"),
    reset: $("resetView"),
    type: $("bodyType"),
    zoomIn: $("zoomIn"),
    zoomOut: $("zoomOut"),
    rotation: $("rotationLabel"),
    onSelect: selectMetric,
  });

  function renderSelection() {
    $("selectedHow").textContent = metricByKey[selectedMetric].how;
    $("chartMetric").value = selectedMetric;
    $("bodyMetric").value = selectedMetric;
    model.select(selectedMetric);
  }

  function selectMetric(key) {
    selectedMetric = key;
    renderSelection();
    renderChart();
  }

  $("showMetricBtn").onclick = () => {
    $("chartMetric").focus({ preventScroll: true });
    $("chartSection").scrollIntoView({ block: "nearest" });
  };

  createFormFields();
  buildMetricSelectors();
  navigate("dashboard");
})();
