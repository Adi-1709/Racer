import { JournalClient } from "@/components/routes/JournalClient";
import { JOURNAL_ARTICLES } from "@/lib/site-data";

export function generateStaticParams() {
  return JOURNAL_ARTICLES.map((a) => ({ slug: a.slug }));
}

export default async function StorySlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <JournalClient initialSlug={slug} />;
}
