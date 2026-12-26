import type { OfferImage } from "../data/offer-photos";

type LocalPhoto = Omit<OfferImage, "alt"> & { alt: string };

export function mountOfferPhotos(dialog: HTMLDialogElement, spanish: boolean) {
  const img = dialog.querySelector<HTMLImageElement>("[data-offer-photo]")!;
  const nav = dialog.querySelector<HTMLElement>("[data-offer-photo-nav]")!;
  const caption = dialog.querySelector<HTMLElement>("[data-offer-photo-description]")!;
  const credit = dialog.querySelector<HTMLAnchorElement>("[data-offer-photo-credit]")!;
  const license = dialog.querySelector<HTMLAnchorElement>("[data-offer-photo-license]")!;
  const full = dialog.querySelector<HTMLAnchorElement>("[data-offer-photo-full]")!;
  const original = dialog.querySelector<HTMLAnchorElement>("[data-offer-photo-original]")!;
  let images: LocalPhoto[] = [];
  let active = 0;

  img.addEventListener("load", () => {
    img.toggleAttribute("data-portrait", img.naturalHeight > img.naturalWidth);
  });

  function show(index: number) {
    if (!images.length) return;
    active = (index + images.length) % images.length;
    const photo = images[active];
    img.toggleAttribute("data-portrait", photo.height > photo.width);
    img.src = photo.preview;
    img.alt = photo.alt;
    caption.textContent = photo.alt + (photo.representative ? (spanish ? " · Foto de referencia" : " · Reference photo") : "");
    credit.textContent = photo.author;
    credit.href = photo.source;
    license.textContent = photo.license;
    license.href = photo.licenseURL;
    full.href = photo.high;
    original.href = photo.original || photo.source;
    full.title = photo.width && photo.height
      ? [photo.width, photo.height].join(" × ") + " px"
      : (spanish ? "Ver fotografía ampliada" : "View enlarged photograph");
    nav.querySelectorAll("button").forEach((button, i) => button.setAttribute("aria-pressed", String(i === active)));
  }

  nav.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(active + (event.key === "ArrowRight" ? 1 : -1));
    nav.querySelectorAll("button")[active]?.focus();
  });

  return (record: HTMLElement) => {
    images = JSON.parse(record.dataset.offerImages || "[]") as LocalPhoto[];
    nav.hidden = images.length < 2;
    nav.replaceChildren(...images.map((photo, index) => {
      const button = document.createElement("button");
      const thumbnail = document.createElement("img");
      button.type = "button";
      button.setAttribute("aria-label", photo.alt);
      button.addEventListener("click", () => show(index));
      thumbnail.src = photo.thumbnail;
      thumbnail.alt = "";
      button.append(thumbnail);
      return button;
    }));
    show(0);
  };
}
