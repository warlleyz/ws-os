import type { Metadata } from "next";
import { BootScreen } from "../../components/system/boot-screen";

export const metadata: Metadata = {
  title: "Ambiente virtual | warlleys.dev",
  robots: {
    index: false,
    follow: false
  }
};

export default function OsEntryPage() {
  return <BootScreen />;
}
