import type { Metadata } from "next";
import { Guide } from "@/components/guide";

export const metadata: Metadata = {
  title: "Panduan",
  description: "Panduan sintaks Boolean, opsi diagram, tabel kebenaran, dan ekspor Logic Gates Maker.",
};

export default function GuidePage() {
  return <Guide />;
}
