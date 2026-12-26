import { test, expect } from "@playwright/test";
import photos from "../src/data/photos.json" with { type: "json" };
import catalogue from "../src/data/offer-photos.json" with { type: "json" };

test("Todos los tamaños fotográficos se decodifican en Chrome", async ({
  page,
}) => {
  await page.goto("/galeria/");
  const images = [
    ...photos,
    ...Object.values(catalogue.files).map((photo) => ({
      id: photo.id,
      files: [photo.thumbnail, photo.preview, photo.high],
    })),
  ];
  for (const photo of images) {
    const widths = await page.evaluate(
      async (urls) =>
        Promise.all(
          urls.map(async (url) => {
            const img = new Image();
            img.src = url;
            await img.decode();
            return img.naturalWidth;
          }),
        ),
      photo.files,
    );
    expect(
      widths.every((width) => width > 0),
      photo.id,
    ).toBe(true);
  }
});
