import { ArticleFeedSkeleton } from "@/components/skeletons/article-card-skeleton";
import { TopicChipsSkeleton } from "@/components/skeletons/topic-chips-skeleton";

export default function HomeLoading() {
  return (
    <div>
      <TopicChipsSkeleton />
      <ArticleFeedSkeleton count={5} />
    </div>
  );
}
