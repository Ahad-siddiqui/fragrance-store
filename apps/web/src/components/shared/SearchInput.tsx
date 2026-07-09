'use client';

// Debounced search box shared by every admin list page.
import { useEffect, useState } from 'react';
import { useDebounce } from '@/hooks/use-debounce';

interface SearchInputProps {
  onSearch: (value: string) => void;
  placeholder?: string;
}

export function SearchInput({ onSearch, placeholder = 'Search…' }: SearchInputProps) {
  const [value, setValue] = useState('');
  const debounced = useDebounce(value, 400);

  useEffect(() => {
    onSearch(debounced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <input
      type="search"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      placeholder={placeholder}
      className="w-full max-w-xs rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
    />
  );
}
