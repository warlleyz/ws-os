import type { Metadata } from "next";
import { BootScreen } from "../../components/system/boot-screen";

export const metadata: Metadata = {
  title: "Sobre Mim | warlleys.dev",
  robots: {
    index: false,
    follow: false
  }
};

export default function AboutMeEntryPage() {
  return <BootScreen initialDestination="about-me" />;
}
