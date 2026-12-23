import { CityAlbum } from "@/components/home/CityAlbum";
import { Doors } from "@/components/home/Doors";
import { Hero } from "@/components/home/Hero";
import { Offer } from "@/components/home/Offer";
import { ShareWall } from "@/components/home/ShareWall";
import { getCities } from "@/lib/cities";
import styles from "./home.module.css";

export default async function Home() {
  const cities = await getCities();
  return (
    <div className={styles.home}>
      <Hero />
      <Offer />
      <Doors />
      <CityAlbum cities={cities} />
      <ShareWall />
    </div>
  );
}
