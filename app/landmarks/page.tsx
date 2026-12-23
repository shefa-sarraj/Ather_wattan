import type { Metadata } from "next";
import { LandmarkTable, type TableItem } from "@/components/heritage/LandmarkTable";
import { OldMap, type MapPin } from "@/components/heritage/OldMap";
import styles from "@/components/heritage/table.module.css";
import { getLandmarks, modelOf } from "@/lib/landmarks";
import { LANDMARK_SPOTS } from "@/lib/oldMap";

export const metadata: Metadata = {
  title: "المعالم",
  description: "أبرز المعالم الدينية والتاريخية في المدن الفلسطينية.",
};

export default async function LandmarksPage() {
  const landmarks = new Map((await getLandmarks()).map((landmark) => [landmark.slug, landmark]));

  // معالم المدينة الوحدة على دبوس واحد: دبوس أول معلم فيها
  const pinOfPlace = new Map<string, string>();
  const pins: MapPin[] = [];
  const items: TableItem[] = [];
  for (const [slug, spot] of Object.entries(LANDMARK_SPOTS)) {
    const landmark = landmarks.get(slug);
    if (!landmark) continue;
    if (!pinOfPlace.has(landmark.place)) {
      pinOfPlace.set(landmark.place, slug);
      const [longitude, latitude, side, drop] = spot.where;
      pins.push({ id: slug, longitude, latitude, name: landmark.place, side, drop });
    }
    items.push({ ...landmark, model: modelOf(slug)?.src ?? null, pin: pinOfPlace.get(landmark.place)!, box: spot.box, tie: spot.tie });
  }

  return <LandmarkTable items={items} map={<OldMap pins={pins} className={styles.geo} />} />;
}
