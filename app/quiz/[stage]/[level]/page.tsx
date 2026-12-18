import { LEVELS } from "@/app/lib/quests";
import { STAGES, toStageId } from "@/app/lib/stages";
import { QuizPlayer } from "@/app/components/QuizPlayer";

export function generateStaticParams() {
  return STAGES.flatMap((stage) =>
    LEVELS[stage.id].map((_, i) => ({
      stage: String(stage.id),
      level: String(i + 1),
    }))
  );
}

interface QuizPageProps {
  params: Promise<{ stage: string; level: string }>;
}

export default async function QuizLevelPage({ params }: QuizPageProps) {
  const { stage, level } = await params;
  const stageId = toStageId(stage);
  const levelIdx = Math.min(Math.max(Number(level) - 1 || 0, 0), LEVELS[stageId].length - 1);
  return <QuizPlayer stage={stageId} level={levelIdx} />;
}
