import type { Metadata } from "next";
import { MusicCatalog } from "@/components/music/MusicCatalog";
import { SiteFooter } from "@/components/night/SiteFooter";
import { getBeats } from "@/lib/data/music";

export const metadata: Metadata = {
  description: "Hip-hop instrumentals by aTwoSaint. Listen to the beats and get a license on Traktrain.",
  alternates: { canonical: "/" },
};

export default async function MusicPage() {
  const beats = await getBeats();
  return (
    <main>
      <MusicCatalog beats={beats} />
      <SiteFooter />
    </main>
  );
}
