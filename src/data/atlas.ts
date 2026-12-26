import places from "./atlas-places.json";
import atlasPhotos from "./atlas-photos.json";
import catalogPhotos from "./offer-photos.json";
import photos from "./photos.json";
import { states } from "./states";

export const atlasEntries = places.map(({ state, photo, points }) => {
  const dedicated = photo.startsWith("atlas:")
    ? atlasPhotos[photo.slice(6) as keyof typeof atlasPhotos]
    : undefined;
  const catalog = catalogPhotos.files[photo as keyof typeof catalogPhotos.files];
  const legacy = photos.find(({ id }) => id === photo);
  const image = dedicated
    ? { ...dedicated, src: dedicated.large }
    : catalog
      ? { ...catalog, src: catalog.preview }
      : { ...legacy!, src: "/fotos/" + photo + "-1440.avif" };

  return { state, name: states.find(({ id }) => id === state)!.name, points, image };
});
