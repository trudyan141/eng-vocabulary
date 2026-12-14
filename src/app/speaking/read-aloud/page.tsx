import ReadAloudWorkspace from '@/components/read-aloud/ReadAloudWorkspace';

export default async function ReadAloudPage({
  searchParams,
}: {
  searchParams: Promise<{ passage?: string }>;
}) {
  const params = await searchParams;
  return <ReadAloudWorkspace initialPassageId={params.passage} />;
}
