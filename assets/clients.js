(() => {
  "use strict";

  const prefix = "fitbody3d-client-v1:";
  const genders = { female: "Mujer", male: "Hombre", other: "Otro", "": "Sin indicar" };
  const defaultPhotos = {
    female: "./assets/default-female.webp",
    male: "./assets/default-male.webp",
  };
  const avatarSource = (photo, gender) => {
    if (
      photo === "./assets/sample-avatar.webp" ||
      /^data:image\/(?:webp|png|jpeg);base64,/i.test(photo)
    ) {
      return photo;
    }
    return defaultPhotos[gender] || "";
  };
  const initials = (name) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => Array.from(word)[0] || "")
      .join("")
      .toUpperCase();
  const searchable = (text) =>
    text
      .toLocaleLowerCase("es")
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "");
  const latestWeight = (client) =>
    client.data.entries.filter((row) => row.peso).sort((a, b) => b.date.localeCompare(a.date))[0]
      ?.peso ?? client.weight;

  function showAvatar(image, text, name, photo) {
    image.hidden = !photo;
    text.hidden = !!photo;
    text.textContent = initials(name);
    if (photo && image.getAttribute("src") !== photo) image.src = photo;
    if (!photo) image.removeAttribute("src");
  }

  async function preparePhoto(file) {
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      throw new Error("Selecciona una imagen JPG, PNG, WebP o AVIF.");
    }
    if (file.size > 20 * 1024 * 1024) throw new Error("Selecciona una imagen de menos de 20 MB.");
    const image = await createImageBitmap(file);
    try {
      const size = Math.min(288, image.width, image.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const croppedSize = Math.min(image.width, image.height);
      canvas
        .getContext("2d")
        .drawImage(
          image,
          (image.width - croppedSize) / 2,
          (image.height - croppedSize) / 2,
          croppedSize,
          croppedSize,
          0,
          0,
          size,
          size,
        );
      return canvas.toDataURL("image/webp", 0.85);
    } finally {
      image.close();
    }
  }

  window.createClientDirectory = function createClientDirectory({
    $,
    icon,
    escape,
    nfmt,
    fmtDate,
    today,
    normalizeState,
    emptyState,
    loadLegacy,
    onOpen,
    onUpdate,
    onRemove,
    toast,
    sample,
  }) {
    const dialog = $("clientDialog");
    const form = $("clientForm");
    const file = $("clientPhoto");
    const saveButton = $("saveClient");
    const clients = new Map();
    const savedVersions = new Map();
    let editing = null;
    let draftPhoto = "";
    let photoRequest = 0;

    function migrateAvailable() {
      const legacy = loadLegacy();
      if ([...clients.values()].some((client) => client.legacyAssigned)) return null;
      return legacy.entries.length ||
        Object.keys(legacy.goals).length ||
        Object.keys(legacy.training).length
        ? legacy
        : null;
    }

    function readClients() {
      try {
        const storedClients = new Map();
        const versions = new Map();
        for (let index = 0; index < localStorage.length; index++) {
          const key = localStorage.key(index);
          if (!key?.startsWith(prefix)) continue;
          const raw = localStorage.getItem(key);
          try {
            const client = JSON.parse(raw);
            if (key !== prefix + client.id || typeof client.name !== "string") continue;
            client.data = normalizeState(client.data);
            storedClients.set(client.id, client);
            versions.set(client.id, raw);
          } catch {
            // Keep valid profiles available if a single local record is damaged.
          }
        }
        clients.clear();
        savedVersions.clear();
        for (const [id, client] of storedClients) clients.set(id, client);
        for (const [id, raw] of versions) savedVersions.set(id, raw);
      } catch {
        // The directory still opens when the browser blocks local storage.
      }
    }

    function refresh() {
      readClients();
      const marker = "fitbody3d-sample-v1";
      try {
        if (localStorage.getItem(marker)) return;
        if (!clients.has(sample.id) && write(sample)) return;
        localStorage.setItem(marker, "1");
      } catch {
        if (!clients.has(sample.id)) clients.set(sample.id, sample);
      }
    }

    function write(client) {
      try {
        const key = prefix + client.id;
        if (localStorage.getItem(key) !== (savedVersions.get(client.id) ?? null)) {
          return "El perfil cambió en otra pestaña. Vuelve a Clientes y abre el perfil otra vez.";
        }
        const raw = JSON.stringify(client);
        localStorage.setItem(key, raw);
        clients.set(client.id, client);
        savedVersions.set(client.id, raw);
        return "";
      } catch {
        return "No se pudo guardar en este navegador. Comprueba el espacio y los permisos de almacenamiento.";
      }
    }

    function card(client) {
      const latest = [
        ...client.data.entries.map((row) => row.date),
        ...Object.keys(client.data.checkins).filter((date) => client.data.checkins[date] === "measured"),
      ]
        .sort()
        .at(-1);
      const weight = latestWeight(client);
      const measuredToday =
        client.data.entries.some((row) => row.date === today) ||
        client.data.checkins[today] === "measured";
      const missedToday = client.data.checkins[today] === "missed" && !measuredToday;
      const status = measuredToday ? "Medido hoy" : missedToday ? "No medido hoy" : "";
      const button = document.createElement("button");
      button.className = "panel client-card";
      button.type = "button";
      button.dataset.clientId = client.id;
      button.innerHTML = `
        <div class="client-card-top">
          <div class="client-avatar"><img alt="" hidden><span></span></div>
          <div class="client-card-name"><strong>${escape(client.name)}</strong><span>${genders[client.gender] || "Sin indicar"}${client.isSample ? " · Perfil de muestra" : ""}</span></div>
          <span class="client-arrow" aria-hidden="true">${icon("chevron")}</span>
        </div>
        <dl class="client-card-facts">
          <div><dt>Estatura</dt><dd>${client.height ? nfmt(client.height) + " cm" : "—"}</dd></div>
          <div><dt>Peso registrado</dt><dd>${weight ? nfmt(weight) + " kg" : "—"}</dd></div>
          <div><dt>Última medición</dt><dd>${latest ? escape(fmtDate(latest, { day: "numeric", month: "short" })) : "—"}</dd></div>
        </dl>
        ${status ? `<div class="client-card-status ${measuredToday ? "measured" : "missed"}">${status}</div>` : ""}
      `;
      const avatar = button.querySelector(".client-avatar");
      showAvatar(
        avatar.querySelector("img"),
        avatar.querySelector("span"),
        client.name,
        avatarSource(client.photo, client.gender),
      );
      return button;
    }

    function render() {
      const query = searchable($("clientSearch").value.trim());
      const matches = [...clients.values()]
        .filter((client) => searchable(client.name).includes(query))
        .sort((a, b) => a.name.localeCompare(b.name, "es"));
      $("clientsToolbar").hidden = clients.size === 0;
      $("clientsCount").textContent =
        `${matches.length} ${matches.length === 1 ? "cliente" : "clientes"}`;
      $("clientsGrid").replaceChildren(...matches.map(card));
      $("clientsEmpty").hidden = matches.length > 0;
      $("createFirstClient").hidden = clients.size > 0;
      $("clientsEmptyTitle").textContent = clients.size ? "Sin coincidencias" : "Crea tu primer perfil";
      $("clientsEmptyText").textContent = clients.size
        ? "Prueba con otro nombre."
        : "Añade el nombre de tu cliente para empezar a registrar sus mediciones.";
      $("legacyNotice").hidden = !migrateAvailable();
    }

    function showError(message) {
      $("clientError").textContent = message;
      $("clientError").hidden = !message;
    }

    function updatePreview() {
      const displayPhoto = avatarSource(draftPhoto, $("clientGender").value);
      showAvatar($("clientPhotoPreview"), $("clientPhotoInitials"), $("clientName").value, displayPhoto);
      if (!displayPhoto && !$("clientName").value.trim())
        $("clientPhotoInitials").innerHTML = icon("users");
      $("chooseClientPhoto").setAttribute(
        "aria-label",
        draftPhoto ? "Cambiar foto del cliente" : "Añadir foto del cliente",
      );
      $("photoBadge").innerHTML = icon(draftPhoto ? "edit" : "plus");
      $("clientPhotoAction").textContent = draftPhoto ? "Cambiar foto" : "Subir foto";
      $("clientPhotoHint").textContent = draftPhoto
        ? "Foto del perfil"
        : displayPhoto
          ? "Foto de referencia · Puedes subir una propia"
          : "Opcional · JPG, PNG, WebP o AVIF";
      $("removeClientPhoto").hidden = !draftPhoto;
    }

    function openEditor(client = null) {
      editing = client;
      ++photoRequest;
      form.reset();
      saveButton.disabled = false;
      showError("");
      $("clientDialogTitle").textContent = client ? "Editar perfil" : "Nuevo cliente";
      $("clientName").value = client?.name || "";
      $("clientGender").value = client?.gender || "";
      $("clientHeight").value = client?.height ?? "";
      $("clientWeight").value = client?.weight ?? "";
      $("deleteClient").hidden = !client;
      $("legacyChoice").hidden = !!client || !migrateAvailable();
      draftPhoto = client?.photo || "";
      updatePreview();
      dialog.showModal();
    }

    $("clientSearch").addEventListener("input", render);
    $("clientsGrid").addEventListener("click", (event) => {
      const card = event.target.closest("[data-client-id]");
      if (card) onOpen(clients.get(card.dataset.clientId));
    });
    $("createClient").onclick = $("createFirstClient").onclick = () => openEditor();
    document
      .querySelectorAll("[data-new-client]")
      .forEach((button) => (button.onclick = () => openEditor()));
    $("closeClientDialog").onclick = $("cancelClient").onclick = () => dialog.close();
    $("clientName").addEventListener("input", updatePreview);
    $("clientGender").addEventListener("change", updatePreview);
    $("chooseClientPhoto").onclick = $("chooseClientPhotoText").onclick = () => file.click();
    $("removeClientPhoto").onclick = () => {
      ++photoRequest;
      file.value = "";
      draftPhoto = "";
      saveButton.disabled = false;
      updatePreview();
      showError("");
    };
    file.addEventListener("change", async () => {
      if (!file.files[0]) return;
      const request = ++photoRequest;
      saveButton.disabled = true;
      showError("");
      try {
        const photo = await preparePhoto(file.files[0]);
        if (request !== photoRequest || !dialog.open) return;
        draftPhoto = photo;
        updatePreview();
      } catch (error) {
        if (request === photoRequest && dialog.open) {
          showError(error instanceof DOMException ? "No se pudo abrir la imagen." : error.message);
          file.value = "";
        }
      } finally {
        if (request === photoRequest) saveButton.disabled = false;
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (saveButton.disabled) return;
      const name = $("clientName").value.trim();
      if (!name) {
        showError("Escribe el nombre del cliente.");
        $("clientName").focus();
        return;
      }
      const legacy = !editing && $("assignLegacy").checked ? migrateAvailable() : null;
      const client = {
        id:
          editing?.id ||
          (crypto.randomUUID?.() ?? `cliente-${Date.now()}-${Math.random().toString(36).slice(2)}`),
        name,
        gender: $("clientGender").value,
        height: $("clientHeight").valueAsNumber || null,
        weight: $("clientWeight").valueAsNumber || null,
        photo: draftPhoto,
        model: editing?.model || "",
        isSample: editing?.isSample || false,
        legacyAssigned: editing?.legacyAssigned || !!legacy,
        data: editing?.data || legacy || emptyState(),
      };
      const error = write(client);
      if (error) {
        showError(error);
        return;
      }
      dialog.close();
      if (editing) onUpdate(client);
      else onOpen(client);
      toast(editing ? "Perfil actualizado" : "Cliente creado");
    });

    $("deleteClient").onclick = () => {
      if (!editing || !confirm(`¿Eliminar a ${editing.name} y todo su seguimiento de este navegador?`))
        return;
      try {
        const key = prefix + editing.id;
        if (localStorage.getItem(key) !== savedVersions.get(editing.id)) {
          showError("El perfil cambió en otra pestaña. Vuelve a abrirlo antes de eliminarlo.");
          return;
        }
        localStorage.removeItem(key);
        clients.delete(editing.id);
        savedVersions.delete(editing.id);
        dialog.close();
        onRemove();
        toast("Perfil eliminado");
      } catch {
        showError("El navegador bloqueó la eliminación del perfil.");
      }
    };

    return {
      openEditor,
      refresh,
      get: (id) => clients.get(id),
      all: () => [...clients.values()],
      avatarMarkup(client, className = "") {
        const photo = avatarSource(client.photo, client.gender);
        return `<span class="client-avatar ${className}">${
          photo
            ? `<img src="${escape(photo)}" alt="" decoding="async">`
            : `<span>${escape(initials(client.name))}</span>`
        }</span>`;
      },
      show() {
        render();
      },
      persist(client) {
        const error = write(client);
        if (error) toast(error, "error");
        return !error;
      },
      renderProfile(client) {
        $("dashboardTitle").textContent = client.name;
        $("profileLabel").textContent = client.isSample ? "Perfil de muestra" : "Perfil del cliente";
        showAvatar(
          $("profilePhoto"),
          $("profileInitials"),
          client.name,
          avatarSource(client.photo, client.gender),
        );
        const weight = latestWeight(client);
        const facts = [
          ["Género", genders[client.gender] || "Sin indicar"],
          ["Estatura", client.height ? nfmt(client.height) + " cm" : "—"],
          ["Peso actual", weight ? nfmt(weight) + " kg" : "—"],
        ];
        $("profileFacts").innerHTML = facts
          .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
          .join("");
      },
    };
  };
})();
