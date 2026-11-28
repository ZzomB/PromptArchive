import { getPrompts } from '@/lib/notion';
import { PromptCatalog } from '@/components/PromptCatalog';

// Cache with ISR (1 hour) so Notion is not queried on every request
export const revalidate = 3600;

export default async function Home() {
  const prompts = await getPrompts();

  return (
    <div className="w-full flex-grow flex flex-col">
      <PromptCatalog initialPrompts={prompts} />
    </div>
  );
}
