import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import ChevronLeft from './icons/chevron-left.svg?react';
import Close from './icons/close.svg?react';
import Search from './icons/search.svg?react';

export interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  onSearch: () => void;
  onBack?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  'data-cy'?: string;
}

const iconButton =
  'flex cursor-pointer rounded-sm p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

export function SearchField({
  value,
  onChange,
  onClear,
  onSearch,
  onBack,
  placeholder = 'Search',
  ...props
}: SearchFieldProps) {
  return (
    <div data-slot="search-field" className="relative flex w-full items-center">
      {onBack && (
        <button
          type="button"
          aria-label="Close search"
          className={cn(iconButton, 'absolute left-1.5')}
          onClick={onBack}
        >
          <ChevronLeft className="size-4" />
        </button>
      )}
      <Input
        {...props}
        type="search"
        variant={onBack ? 'searchWithBack' : 'search'}
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <div className="absolute right-1.5 flex items-center">
        {value && (
          <button type="button" aria-label="Clear search" className={iconButton} onClick={onClear}>
            <Close className="size-3.5" />
          </button>
        )}
        <button type="button" aria-label="Search" className={iconButton} onClick={onSearch}>
          <Search className="size-4" />
        </button>
      </div>
    </div>
  );
}
