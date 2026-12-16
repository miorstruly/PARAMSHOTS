// Look and feel for each phone model. The database holds the name, colour, storage, branch, inclusions and rates;
// the photos and camera/spec chips below are not stored there. A NEW model works without an entry (generic photo, no chips);
// add one here to give it its own photo and chips.
// All phone photos are the same size (1200x900, phone centred on white) so the cards line up. Keep new photos in that format.
import ip17pm from "./assets/phone-silver.webp";
import deepBlue from "./assets/phone-deep-blue.webp";
import heroBg from "./assets/hero-bg.jpg";
import { modelKey } from "./publicData";

export type DeviceMeta = { image: string; badge?: string; cameras: string[]; specs: string[] };

type ModelMeta = { image: string; /** Photo per colour (by colour name, letters only, lowercase). Falls back to `image`. */ colorImages?: Record<string, string>; badge?: string; cameras: string[]; specs: string[] };

const META: Record<string, ModelMeta> = {
  [modelKey("iPhone 17 Pro Max")]: {
    image: ip17pm,
    colorImages: { silver: ip17pm, deepblue: deepBlue },
    badge: "Most Popular",
    cameras: ["Triple 48MP Rear Camera", "18MP Center Stage Front Camera", "Up to 4K Dolby Vision recording at 60 fps"],
    specs: ["6.9\" Super Retina XDR", "A19 Pro Chip", "Pro Camera System", "USB-C"],
  },
};

const GENERIC: DeviceMeta = { image: heroBg, cameras: [], specs: [] };

export function metaFor(deviceName: string, color = ""): DeviceMeta {
  const m = META[modelKey(deviceName)];
  if (!m) return GENERIC;
  return { image: m.colorImages?.[modelKey(color)] ?? m.image, badge: m.badge, cameras: m.cameras, specs: m.specs };
}
