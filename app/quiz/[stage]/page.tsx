import { STAGES, StageId } from "@/app/lib/stages";
import { QuizPlayer } from "@/app/components/QuizPlayer";

export function generateStaticParams() {
  return STAGES.map((stage) => ({ stage: String(stage.id) }));
}

interface QuizStagePageProps {
  params: Promise<{ stage: string }>;
}

export default async function QuizStagePage({ params }: QuizStagePageProps) {
  const { stage } = await params;
  const parsed = Number(stage);
  const stageId: StageId = parsed === 2 ? 2 : parsed === 3 ? 3 : 1;

  return <QuizPlayer stage={stageId} />;
}
