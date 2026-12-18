import { LEVELS } from "@/app/lib/quests";
import { STAGES, toStageId } from "@/app/lib/stages";
import { LabPlayer } from "@/app/components/LabPlayer";

export function generateStaticParams() {
  return STAGES.flatMap((stage) =>
    LEVELS[stage.id].map((_, i) => ({
      stage: String(stage.id),
      level: String(i + 1),
    }))
  );
}

interface LabPageProps {
  params: Promise<{ stage: string; level: string }>;
}

export default async function LabLevelPage({ params }: LabPageProps) {
  const { stage, level } = await params;
  const stageId = toStageId(stage);
  const levelIdx = Math.min(Math.max(Number(level) - 1 || 0, 0), LEVELS[stageId].length - 1);
  return <LabPlayer stage={stageId} level={levelIdx} />;
}
