import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Workbench } from "@/components/workbench/workbench";
import { limits } from "@/lib/logic/types";

export async function generateMetadata({ searchParams }: PageProps<"/">): Promise<Metadata> {
  const { f, n, o } = await searchParams;
  const expression = typeof f === "string" && f.length <= limits.characters ? f.replace(/\s+/g, " ").trim() : "";
  const short = expression.length > 86 ? `${expression.slice(0, 85)}…` : expression;
  const title = short ? `${short} | Logic Gates Maker` : "Logic Gates Maker";
  const description = "Buat diagram gerbang logika dan tabel kebenaran dari ekspresi Boolean.";
  const query = new URLSearchParams();
  if (expression && typeof f === "string") query.set("f", f);
  if (typeof n === "string" && n.length <= 10) query.set("n", n);
  if (typeof o === "string" && o.length <= 50) query.set("o", o);
  const image = { url: `/og${query.size ? `?${query}` : ""}`, width: 1200, height: 630, alt: title };
  return {
    title: { absolute: title }, description,
    openGraph: { title, description, type: "website", locale: "id_ID", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

async function RequestMetadata() {
  await connection();
  return null;
}

export default function Home() {
  return <><Workbench /><Suspense fallback={null}><RequestMetadata /></Suspense></>;
}
