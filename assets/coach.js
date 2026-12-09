(() => {
  "use strict";

  window.fitBodySampleClient = function sampleClient(dateISO, plusDays) {
    const offset = (days) => dateISO(plusDays(new Date(), days));
    return {
      id: "valeria-torres-muestra",
      name: "Valeria Torres",
      gender: "female",
      height: 166,
      weight: 64.2,
      photo: "./assets/sample-avatar.webp",
      model: "",
      isSample: true,
      data: {
        entries: [
          {
            id: "valeria-1",
            date: offset(-28),
            peso: 64.2,
            cintura: 76.5,
            cadera: 96,
            pecho: 88,
            musloD: 54.1,
            trained: "si",
            notes: "Evaluación inicial.",
          },
          {
            id: "valeria-2",
            date: offset(-21),
            peso: 64,
            cintura: 75.8,
            cadera: 96.2,
            pecho: 88.2,
            musloD: 54.3,
          },
          {
            id: "valeria-3",
            date: offset(-14),
            peso: 63.8,
            cintura: 75.1,
            cadera: 96.6,
            pecho: 88.3,
            musloD: 54.7,
            trained: "si",
          },
          {
            id: "valeria-4",
            date: offset(-6),
            peso: 63.7,
            cintura: 74.5,
            cadera: 96.8,
            pecho: 88.5,
            musloD: 55,
            notes: "Seguimiento semanal.",
          },
        ],
        goals: { cintura: { target: 73, dir: "down" }, musloD: { target: 55, dir: "up" } },
        checkins: { [offset(-10)]: "missed" },
        training: { [offset(-2)]: true, [offset(-5)]: true },
        appointments: [
          { id: "valeria-cita-1", date: offset(0), time: "16:30", title: "Control de medidas" },
          { id: "valeria-cita-2", date: offset(7), time: "16:30", title: "Revisión de objetivos" },
          { id: "valeria-cita-3", date: offset(-6), time: "16:30", title: "Medición semanal" },
        ],
      },
    };
  };

  window.createCoachOverview = function createCoachOverview({
    $,
    icon,
    esc,
    today,
    fmtDate,
    validDate,
    directory,
    readGoal,
    openClient,
    toast,
  }) {
    const dialog = $("appointmentDialog");
    let editing = null;

    function stateOf(client, date) {
      return client.data.entries.some((row) => row.date === date)
        ? "measured"
        : client.data.checkins[date] || "";
    }

    const statusText = { measured: "Medido", missed: "No medido", "": "Sin marcar" };
    const clients = () => directory.all().sort((a, b) => a.name.localeCompare(b.name, "es"));
    const appointments = () =>
      clients()
        .flatMap((client) => client.data.appointments.map((appointment) => ({ appointment, client })))
        .sort((a, b) =>
          `${a.appointment.date}T${a.appointment.time}`.localeCompare(
            `${b.appointment.date}T${b.appointment.time}`,
          ),
        );
    const upcoming = (rows) => rows.filter(({ appointment }) => appointment.date >= today);

    function targetSummary(client) {
      const goals = Object.keys(client.data.goals);
      const reached = goals.filter((key) => readGoal(client.data, key).met).length;
      return { total: goals.length, reached };
    }

    function renderAppointment({ appointment, client }, editable) {
      const status = stateOf(client, appointment.date);
      return `<div class="coach-row">
        <button class="coach-row-main" type="button" data-open-client="${esc(client.id)}" data-open-date="${appointment.date}">
          <span class="slot-date"><strong>${esc(fmtDate(appointment.date, { day: "numeric" }))}</strong><small>${esc(fmtDate(appointment.date, { month: "short" }))}</small></span>
          <span class="coach-row-name"><strong>${esc(appointment.title)}</strong><small>${esc(client.name)} · ${appointment.time || "Sin hora"}</small></span>
          <span class="day-status ${status}">${status ? statusText[status] : appointment.date >= today ? "Agendado" : "Sin marcar"}</span>
        </button>
        ${editable ? `<button class="ghost-icon" type="button" data-edit-appointment="${esc(appointment.id)}" data-appointment-client="${esc(client.id)}" aria-label="Editar cita de ${esc(client.name)}">${icon("edit")}</button>` : ""}
      </div>`;
    }

    function renderHome() {
      const all = clients();
      const events = upcoming(appointments());
      const measured = all.filter((client) => stateOf(client, today) === "measured").length;
      const achieved = all.reduce((count, client) => count + targetSummary(client).reached, 0);
      const cards = [
        {
          label: "Clientes",
          value: all.length,
          sub: "Perfiles de seguimiento",
          icon: "users",
          page: "clientes",
          tone: "green",
        },
        {
          label: "Medidos hoy",
          value: measured,
          sub: `De ${all.length} ${all.length === 1 ? "cliente" : "clientes"}`,
          icon: "ruler",
          page: "clientes",
          tone: "teal",
        },
        {
          label: "Próximas citas",
          value: events.length,
          sub: "Desde hoy",
          icon: "calendar",
          page: "agenda",
          tone: "blue",
        },
        {
          label: "Metas alcanzadas",
          value: achieved,
          sub: "Entre todos los clientes",
          icon: "target",
          page: "metas",
          tone: "purple",
        },
      ];
      $("coachStats").innerHTML = cards
        .map(
          (card) => `<button type="button" class="panel coach-stat" data-coach-nav="${card.page}">
        <span class="coach-stat-icon ${card.tone}">${icon(card.icon)}</span><span class="coach-stat-arrow">${icon("chevron")}</span>
        <span class="coach-stat-value">${card.value}</span><strong>${card.label}</strong><small>${card.sub}</small>
      </button>`,
        )
        .join("");

      $("upcomingList").innerHTML =
        events
          .slice(0, 4)
          .map((row) => renderAppointment(row, false))
          .join("") || '<p class="coach-empty">Todavía no hay citas agendadas.</p>';
      $("coachClientList").innerHTML =
        all
          .slice(0, 5)
          .map((client) => {
            const status = stateOf(client, today);
            return `<div class="coach-row"><button class="coach-row-main" type="button" data-open-client="${esc(client.id)}" data-open-date="${today}">
          ${directory.avatarMarkup(client, "small-avatar")}
          <span class="coach-row-name"><strong>${esc(client.name)}</strong><small>${client.isSample ? "Perfil de muestra" : "Ver seguimiento"}</small></span>
          <span class="day-status ${status}">${statusText[status]}</span>
        </button></div>`;
          })
          .join("") ||
        '<p class="coach-empty">Crea un cliente para empezar a seguir sus mediciones.</p>';
    }

    function renderAgenda() {
      const filter = $("agendaFilter").value;
      const rows = appointments();
      const results =
        filter === "upcoming"
          ? upcoming(rows)
          : filter === "past"
            ? rows.filter(({ appointment }) => appointment.date < today).reverse()
            : rows;
      $("agendaList").innerHTML =
        results.map((row) => renderAppointment(row, true)).join("") ||
        '<p class="coach-empty">No hay citas para este período.</p>';
    }

    function renderGoals() {
      $("overallGoals").innerHTML =
        clients()
          .map((client) => {
            const { total, reached } = targetSummary(client);
            return `<button class="panel overall-goal-card" type="button" data-open-client="${esc(client.id)}" data-open-section="objetivos">
          <div class="client-card-top">${directory.avatarMarkup(client)}
            <div class="client-card-name"><strong>${esc(client.name)}</strong><span>${total ? `${reached} de ${total} metas alcanzadas` : "Sin objetivos todavía"}${client.isSample ? " · Perfil de muestra" : ""}</span></div>
            <span class="client-arrow" aria-hidden="true">${icon("chevron")}</span>
          </div>
          <div class="goal-bar"><div style="width:${total ? (reached / total) * 100 : 0}%"></div></div>
          <span class="text-link">${total ? "Ver objetivos" : "Añadir objetivo"} ↗</span>
        </button>`;
          })
          .join("") ||
        '<div class="panel coach-empty">Los objetivos aparecerán cuando añadas clientes.</div>';
    }

    function showError(message) {
      $("appointmentError").textContent = message;
      $("appointmentError").hidden = !message;
    }

    function openEditor(client = null, appointment = null) {
      const all = clients();
      if (!all.length) {
        toast("Crea un cliente para agendar su primera cita.");
        directory.openEditor();
        return;
      }
      editing = appointment ? { clientId: client.id, appointment } : null;
      $("appointmentForm").reset();
      $("appointmentClient").replaceChildren(...all.map((row) => new Option(row.name, row.id)));
      $("appointmentClient").value = client?.id ?? all[0].id;
      $("appointmentClient").disabled = !!editing;
      $("appointmentDate").value = appointment?.date || today;
      $("appointmentTime").value = appointment?.time || "";
      $("appointmentName").value = appointment?.title || "";
      $("appointmentTitle").textContent = appointment ? "Editar cita" : "Agendar cita";
      $("deleteAppointment").hidden = !appointment;
      showError("");
      dialog.showModal();
    }

    $("agendaFilter").onchange = renderAgenda;
    $("closeAppointment").onclick = $("cancelAppointment").onclick = () => dialog.close();
    $("appointmentForm").onsubmit = (event) => {
      event.preventDefault();
      const client = directory.get($("appointmentClient").value);
      const date = $("appointmentDate").value;
      if (!client || !validDate(date)) {
        showError("Selecciona un cliente y una fecha válida.");
        return;
      }
      const appointment = {
        id: editing?.appointment.id ?? (crypto.randomUUID?.() || String(Date.now())),
        date,
        time: $("appointmentTime").value,
        title: $("appointmentName").value.trim() || "Medición de seguimiento",
      };
      const items = [
        ...client.data.appointments.filter((item) => item.id !== appointment.id),
        appointment,
      ];
      if (!directory.persist({ ...client, data: { ...client.data, appointments: items } })) return;
      dialog.close();
      renderAgenda();
      renderHome();
      toast(editing ? "Cita actualizada" : "Cita agendada");
    };

    $("deleteAppointment").onclick = () => {
      const client = directory.get(editing?.clientId);
      if (!client || !confirm("¿Eliminar esta cita?")) return;
      const items = client.data.appointments.filter((item) => item.id !== editing.appointment.id);
      if (!directory.persist({ ...client, data: { ...client.data, appointments: items } })) return;
      dialog.close();
      renderAgenda();
      renderHome();
      toast("Cita eliminada");
    };

    for (const section of [$("view-general"), $("view-agenda"), $("view-metas")]) {
      section.addEventListener("click", (event) => {
        const card = event.target.closest("[data-open-client]");
        if (card) {
          const client = directory.get(card.dataset.openClient);
          if (client) openClient(client, card.dataset.openDate, card.dataset.openSection);
        }
        const edit = event.target.closest("[data-edit-appointment]");
        if (edit) {
          const client = directory.get(edit.dataset.appointmentClient);
          const appointment = client?.data.appointments.find(
            (item) => item.id === edit.dataset.editAppointment,
          );
          if (appointment) openEditor(client, appointment);
        }
      });
    }

    return { renderHome, renderAgenda, renderGoals, openEditor };
  };
})();
