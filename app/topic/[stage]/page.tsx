import { STAGES, toStageId } from "@/app/lib/stages";
import { TopicLevels } from "@/app/components/TopicLevels";

export function generateStaticParams() {
  return STAGES.map((stage) => ({ stage: String(stage.id) }));
}

interface TopicPageProps {
  params: Promise<{ stage: string }>;
}

export default async function TopicPage({ params }: TopicPageProps) {
  const { stage } = await params;
  const stageId = toStageId(stage);
  return <TopicLevels stage={stageId} />;
}
