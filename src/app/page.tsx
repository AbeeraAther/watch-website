import { Collection } from "@/components/Collection";
import { Craft } from "@/components/Craft";
import { Details } from "@/components/Details";
import { Hero } from "@/components/Hero";
import { Inside } from "@/components/Inside";
import { Worn } from "@/components/Worn";

export default function Home() {
  return (
    <main>
      <Hero />
      <Inside />
      <Craft />
      <Collection />
      <Worn />
      <Details />
    </main>
  );
}
