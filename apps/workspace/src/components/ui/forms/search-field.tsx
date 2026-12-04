import type { InputHTMLAttributes } from 'react';
import { MagnifyingGlass as Search } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

export interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> {
  containerClassName?: string;
}

export function SearchField({ containerClassName, ...props }: SearchFieldProps) {
  return (
    <div className={cn('relative w-full', containerClassName)}>
      <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
      <input
        {...props}
        data-workspace-search="true"
        type="text"
        className="w-full border-0 bg-muted py-2 pl-9 pr-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none ring-0 ring-offset-0 placeholder:text-muted-foreground focus:border-transparent focus:outline-none focus:ring-1 focus:ring-border focus:ring-offset-0"
      />
    </div>
  );
}
