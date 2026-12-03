import type { Metadata } from "next";
import { Suspense } from "react";
import { Hero } from "@/components/home/Hero";
import { EnterJourney } from "@/components/home/EnterJourney";
import { Destination } from "@/components/home/Destination";
import { Flavours } from "@/components/home/Flavours";
import { MoreThanFood } from "@/components/home/MoreThanFood";
import { Happenings } from "@/components/home/Happenings";
import { LeasingTeaser } from "@/components/home/LeasingTeaser";

export const metadata: Metadata = {
  title: "Terminal 40 — All cravings. One destination.",
  description:
    "Forty outlets, twelve cuisines and one destination: a premium food terminal with two levels of dining, events and units available to let.",
  alternates: { canonical: "/" },
};

/**
 * Homepage, in brief order: 01 arrival, 02 entering the terminal, 03 the destination,
 * 04 flavours, 05 a preview of the 3D model, 06 more than food, 07 what's on, 08 leasing.
 */
export default function HomePage() {
  return (
    <main id="main">
      <Hero />
      <EnterJourney />
      <Destination />
      <Suspense fallback={null}>
        <Flavours />
      </Suspense>
      <MoreThanFood />
      <Happenings />
      <LeasingTeaser />
    </main>
  );
}
