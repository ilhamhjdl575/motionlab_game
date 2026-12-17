import { STAGES, StageId } from "@/app/lib/stages";
import { LabPlayer } from "@/app/components/LabPlayer";

export function generateStaticParams() {
  return STAGES.map((stage) => ({
    stage: String(stage.id),
  }));
}

interface LabStagePageProps {
  params: Promise<{ stage: string }>;
}

export default async function LabStagePage({ params }: LabStagePageProps) {
  const { stage } = await params;
  const parsed = Number(stage);
  const stageId: StageId =
    parsed === 2 ? 2 : parsed === 3 ? 3 : 1;

  return <LabPlayer initialStage={stageId} />;
}
