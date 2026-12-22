import { notFound } from "next/navigation";
import { CHALLENGE_LABS, findChallengeLab } from "@/app/lib/challengeLabs";
import { ChallengePlayer } from "@/app/components/ChallengePlayer";

export function generateStaticParams() {
  return CHALLENGE_LABS.map((l) => ({ lab: l.slug }));
}

export const dynamicParams = false;

interface ChallengePageProps {
  params: Promise<{ lab: string }>;
}

export default async function ChallengeLabPage({ params }: ChallengePageProps) {
  const { lab } = await params;
  const info = findChallengeLab(lab);
  if (!info) notFound();
  return <ChallengePlayer lab={info} />;
}
