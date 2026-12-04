import React, { useState, useEffect, useRef } from 'react';
import { MagnifyingGlass as Search } from '@phosphor-icons/react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../overlay/dotted-dialog';

// Simple cn utility function for className merging
const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ');
};

interface CommandDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

interface CommandProps {
  className?: string;
  children: React.ReactNode;
  onValueChange?: (value: string) => void;
}

interface CommandInputProps {
  placeholder?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

interface CommandListProps {
  className?: string;
  children: React.ReactNode;
}

interface CommandGroupProps {
  heading?: string;
  className?: string;
  children: React.ReactNode;
}

interface CommandItemProps {
  value?: string;
  onSelect?: (value: string) => void;
  className?: string;
  children: React.ReactNode;
  disabled?: boolean;
}

interface CommandEmptyProps {
  children: React.ReactNode;
  className?: string;
}

interface CommandShortcutProps {
  className?: string;
  children: React.ReactNode;
}

const CommandContext = React.createContext<{
  search: string;
  setSearch: (search: string) => void;
  onValueChange?: (value: string) => void;
}>({
  search: '',
  setSearch: () => {},
});

export const Command: React.FC<CommandProps> = ({ className, children, onValueChange }) => {
  const [search, setSearch] = useState('');

  const handleSearchChange = (newSearch: string) => {
    setSearch(newSearch);
    onValueChange?.(newSearch);
  };

  return (
    <CommandContext.Provider value={{ search, setSearch: handleSearchChange, onValueChange }}>
      <div className={cn(
        "flex h-full w-full flex-col overflow-hidden rounded-lg bg-card text-foreground",
        className
      )}>
        {children}
      </div>
    </CommandContext.Provider>
  );
};

export const CommandDialog: React.FC<CommandDialogProps> = ({ open, onOpenChange, children }) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 max-w-md">
        <DialogTitle className="sr-only">Command Palette</DialogTitle>
        <DialogDescription className="sr-only">Search commands and actions</DialogDescription>
        <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-normal [&_[cmdk-group-heading]]:text-muted-foreground">
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  );
};

export const CommandInput: React.FC<CommandInputProps> = ({ 
  placeholder = "Type a command or search...", 
  value, 
  onValueChange,
  className 
}) => {
  const { search, setSearch } = React.useContext(CommandContext);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const currentValue = value !== undefined ? value : search;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (onValueChange) {
      onValueChange(newValue);
    } else {
      setSearch(newValue);
    }
  };

  return (
    <div className="flex items-center border-b border-border px-3">
      <Search size={16} className="me-2 text-muted-foreground" />
      <input
        ref={inputRef}
        value={currentValue}
        onChange={handleChange}
        placeholder={placeholder}
        className={cn(
          "flex h-10 w-full rounded-lg bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
      />
    </div>
  );
};

export const CommandList: React.FC<CommandListProps> = ({ className, children }) => {
  return (
    <div className={cn("max-h-64 overflow-y-auto overflow-x-hidden", className)}>
      {children}
    </div>
  );
};

export const CommandEmpty: React.FC<CommandEmptyProps> = ({ children, className }) => {
  return (
    <div className={cn("py-4 text-center text-sm text-muted-foreground", className)}>
      {children}
    </div>
  );
};

export const CommandGroup: React.FC<CommandGroupProps> = ({ heading, className, children }) => {
  return (
    <div className={cn("overflow-hidden p-1 text-foreground", className)}>
      {heading && (
        <div className="px-2 py-1.5 text-xs font-normal text-muted-foreground">
          {heading}
        </div>
      )}
      {children}
    </div>
  );
};

export const CommandItem: React.FC<CommandItemProps> = ({ 
  value, 
  onSelect, 
  className, 
  children, 
  disabled = false 
}) => {
  const handleClick = () => {
    if (!disabled && onSelect && value) {
      onSelect(value);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "relative flex cursor-default select-none items-center gap-2 rounded-md px-2 py-1 text-sm outline-none transition-colors",
        disabled 
          ? "pointer-events-none opacity-50" 
          : "hover:bg-accent focus:bg-accent cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  );
};

export const CommandShortcut: React.FC<CommandShortcutProps> = ({ className, children }) => {
  return (
    <kbd className={cn(
      "ml-auto inline-flex h-5 max-h-full items-center rounded border border-border bg-muted px-1 font-mono text-[0.625rem] font-normal text-muted-foreground",
      className
    )}>
      {children}
    </kbd>
  );
};

export const CommandSeparator: React.FC<{ className?: string }> = ({ className }) => {
  return <div className={cn("-mx-1 h-px bg-border", className)} />;
};
