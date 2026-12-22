import { notFound } from "next/navigation";
import { BossPlayer } from "@/app/components/BossPlayer";

// ไม่นำเข้าจากไฟล์ "use client" (bossStore/bosses) เพราะหน้านี้เป็น server component ที่ต้องรู้รายการตอน build
const IDS = ["1", "2", "3", "4", "5", "6", "final"] as const;
type Id = (typeof IDS)[number];

export function generateStaticParams() {
  return IDS.map((id) => ({ id }));
}

export const dynamicParams = false;

export default async function BossPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(IDS as readonly string[]).includes(id)) notFound();
  return <BossPlayer id={id as Id} />;
}
