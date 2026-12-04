import type { Collection } from '@/lib/api/collections';

export function CollectionHeader({ collection }: { collection: Collection }) {
  return <header className="relative flex h-[52px] shrink-0 items-center px-6">
    <span className="ui-control-copy min-w-0 truncate translate-y-px text-foreground">{collection.name}</span>
  </header>;
}
