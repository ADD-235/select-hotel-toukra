import type { Metadata } from "next";
import { getGallery } from "@/lib/data";
import { GalleryGrid } from "@/components/gallery-grid";
import { SectionTitle } from "@/components/photo";

export const metadata: Metadata = {
  title: "Galerie",
  description: "Découvrez en photos le Select Hôtel Toukra : chambres, jardin, restaurant, salle de réunion et façade.",
  alternates: { canonical: "/galerie" },
};
export const revalidate = 60;

export default async function GaleriePage() {
  const images = await getGallery();
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <SectionTitle eyebrow="Galerie" title="L'hôtel en images" />
      <GalleryGrid images={images} />
    </div>
  );
}
