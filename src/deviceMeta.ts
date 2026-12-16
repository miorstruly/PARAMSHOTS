// Look and feel for each phone model. The database holds the name, colour, storage, branch, inclusions and rates;
// the photo and camera/spec chips below are not stored there, so a NEW model needs an entry here (it works without one,
// it just shows the generic photo and no chips).
import ip17pm from "./assets/ip17pm.webp";
import heroBg from "./assets/hero-bg.jpg";
import { modelKey } from "./publicData";

export type DeviceMeta = { image: string; badge?: string; cameras: string[]; specs: string[] };

const META: Record<string, DeviceMeta> = {
  [modelKey("iPhone 17 Pro Max")]: {
    image: ip17pm,
    badge: "Most Popular",
    cameras: ["Triple 48MP Rear Camera", "18MP Center Stage Front Camera", "Up to 4K Dolby Vision recording at 60 fps"],
    specs: ["6.9\" Super Retina XDR", "A19 Pro Chip", "Pro Camera System", "USB-C"],
  },
};

const GENERIC: DeviceMeta = { image: heroBg, cameras: [], specs: [] };

export const metaFor = (deviceName: string): DeviceMeta => META[modelKey(deviceName)] ?? GENERIC;
