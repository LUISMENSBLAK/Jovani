import { experiences } from "../data/catalog";
import { type Lang } from "../data/company";
import { decodeBrief, type Category } from "../data/offers";
import { local, path } from "../data/pages";

const lang = document.documentElement.lang as Lang;
const t = local(lang);
const form = document.querySelector<HTMLFormElement>("#planner")!;
const fullName = form.querySelector<HTMLInputElement>("#plan-name")!;
const email = form.querySelector<HTMLInputElement>("#plan-email")!;
const project = form.querySelector<HTMLSelectElement>("#plan-type")!;
const destination = form.querySelector<HTMLSelectElement>("#plan-destination")!;
const notes = form.querySelector<HTMLTextAreaElement>("#plan-notes")!;
const consent = form.querySelector<HTMLInputElement>("#plan-consent")!;
const submit = form.querySelector<HTMLButtonElement>("[data-plan-submit]")!;
const error = form.querySelector<HTMLElement>("#plan-error")!;
const briefPanel = form.querySelector<HTMLDetailsElement>("[data-planner-brief]")!;
const prepared = form.querySelector<HTMLElement>("[data-plan-prepared]")!;
const emailDraft = prepared.querySelector<HTMLAnchorElement>("[data-plan-email]");
const fields = [fullName, email, project, destination, notes, consent];
const params = new URLSearchParams(location.search);
let brief = decodeBrief(params.get("brief"));
let draftText = "";

const categoryType: Record<Category, string> = {
  movilidad: "transportacion",
  reuniones: "corporativo",
  produccion: "corporativo",
  hospitalidad: "a-medida",
  mesa: "gastronomia",
  cultura: "experiencias",
  naturaleza: "experiencias",
  celebraciones: "celebracion",
};
const serviceTypes: Record<string, string> = {
  privadas: "experiencias",
  entretenimiento: "a-medida",
};

function selectValue(field: HTMLSelectElement, value: string) {
  if ([...field.options].some((option) => option.value === value)) field.value = value;
}

function catalogueItems() {
  return brief.map(({ state, offer }) => state.name[lang] + " — " + offer.title[lang]);
}

function renderBrief() {
  briefPanel.hidden = brief.length === 0;
  briefPanel.querySelector("ul")!.replaceChildren(
    ...catalogueItems().map((item) => {
      const row = document.createElement("li");
      row.textContent = item;
      return row;
    }),
  );
}

const state = params.get("state") || brief[0]?.state.id;
if (state) selectValue(destination, "state:" + state);
selectValue(destination, params.get("destination") ?? destination.value);
const briefType = brief.length ? categoryType[brief[0].offer.category] : "";
const service = params.get("service");
selectValue(project, briefType);
if (service) selectValue(project, serviceTypes[service] ?? service);
const experience = experiences.find(({ id }) => id === params.get("experience"));
notes.value = (experience?.name[lang] || params.get("interest") || "").slice(0, notes.maxLength);
renderBrief();

const languageDraftKey = "mx-signature-language-draft";
const oppositeLang = lang === "es" ? "en" : "es";
try {
  const saved = sessionStorage.getItem(languageDraftKey);
  sessionStorage.removeItem(languageDraftKey);
  if (saved) {
    const draft = JSON.parse(saved) as {
      version?: number;
      fields: { name: string; value: string; checked?: boolean }[];
    };
    for (const field of fields) {
      const stored = draft.fields.find((item) => item.name === field.name);
      if (!stored) continue;
      if (field === consent) consent.checked = draft.version === 3 && Boolean(stored.checked);
      else if (field instanceof HTMLSelectElement) selectValue(field, stored.value);
      else field.value = stored.value.slice(0, field.maxLength);
    }
    const previousType = draft.fields.find((item) => item.name === "types" && item.checked);
    if (previousType) selectValue(project, previousType.value);
  }
} catch {
  // A language switch still works without access to session storage.
}

const languageLink = document.querySelector<HTMLAnchorElement>('.language a[hreflang="' + oppositeLang + '"]');
function syncLanguageLink() {
  if (!languageLink) return;
  const localized = new URL(path(oppositeLang, "disena"), location.origin);
  localized.search = location.search;
  languageLink.href = localized.href;
}

syncLanguageLink();
languageLink?.addEventListener("click", () => {
  try {
    sessionStorage.setItem(languageDraftKey, JSON.stringify({
      version: 3,
      fields: fields.map(({ name, value }) =>
        name === consent.name ? { name, value, checked: consent.checked } : { name, value },
      ),
    }));
  } catch {
    // The URL still carries preselected services and catalogue items.
  }
});

function firstIssue() {
  return fields.find((field) => !field.validity.valid ||
    ((field === fullName || field === notes) && !field.value.trim())
  );
}

function renderReadiness() {
  submit.dataset.ready = String(!firstIssue());
}

function clearError() {
  const invalid = form.querySelector("[aria-invalid]");
  invalid?.removeAttribute("aria-invalid");
  invalid?.removeAttribute("aria-errormessage");
  error.hidden = true;
}

form.addEventListener("input", () => {
  clearError();
  prepared.hidden = true;
  renderReadiness();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();
  const issue = firstIssue();
  if (issue) {
    const messages = {
      fullName: t("Escribe tu nombre completo.", "Enter your full name."),
      email: t("Escribe un correo electrónico válido.", "Enter a valid email address."),
      type: t("Selecciona el tipo de proyecto.", "Select a project type."),
      notes: t("Cuéntanos qué necesitas para tu proyecto.", "Tell us what you need for your project."),
      consent: t("Marca la casilla para poder preparar tu solicitud.", "Tick the box to prepare your enquiry."),
    };
    error.textContent = messages[issue.name as keyof typeof messages];
    error.hidden = false;
    issue.setAttribute("aria-invalid", "true");
    issue.setAttribute("aria-errormessage", error.id);
    issue.focus();
    return;
  }

  const subject = t("Solicitud para México Signature", "Mexico Signature enquiry");
  const items = catalogueItems();
  const body = [
    t("Nombre", "Name") + " — " + fullName.value.trim(),
    t("Correo", "Email") + " — " + email.value.trim(),
    t("Tipo de proyecto", "Project type") + " — " + project.selectedOptions[0].text,
    t("Destino", "Destination") + " — " + destination.selectedOptions[0].text,
    "",
    notes.value.trim(),
    ...(items.length ? ["", t("Selección del catálogo", "Catalogue selection"), ...items] : []),
  ].join("\r\n");
  draftText = subject + "\r\n\r\n" + body;
  prepared.hidden = false;
  if (emailDraft) {
    const recipient = encodeURIComponent(form.dataset.email!).replace("%40", "@");
    emailDraft.href = "mailto:" + recipient + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    emailDraft.click();
  }
});

prepared.querySelector<HTMLButtonElement>("[data-download]")!.addEventListener("click", () => {
  const file = URL.createObjectURL(new Blob([draftText], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = file;
  link.download = t("solicitud-mexico-signature.txt", "mexico-signature-enquiry.txt");
  link.click();
  setTimeout(() => URL.revokeObjectURL(file), 1000);
});

prepared.querySelector<HTMLButtonElement>("[data-plan-reset]")!.addEventListener("click", () => {
  form.reset();
  brief = [];
  draftText = "";
  renderBrief();
  briefPanel.open = false;
  clearError();
  prepared.hidden = true;
  if (location.search) history.replaceState(null, "", location.pathname);
  syncLanguageLink();
  renderReadiness();
  fullName.focus();
});

renderReadiness();
submit.disabled = false;
