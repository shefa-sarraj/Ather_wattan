import type { Metadata } from "next";
import { CityGate } from "@/components/heritage/CityGate";
import { getCities } from "@/lib/cities";

export const metadata: Metadata = {
  title: "المدن",
  description: "مدن فلسطين: تاريخها وأكلاتها وتراثها وقصصها الشعبية.",
};

export default async function CitiesPage() {
  return <CityGate cities={await getCities()} />;
}
