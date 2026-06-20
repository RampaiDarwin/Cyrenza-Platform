/**
 * UI Components Index
 * 
 * Organized exports from the UI component library.
 * Components are organized into subfolders but re-exported here.
 */

// ============================================================================
// PRIMITIVES
// ============================================================================
export { Button, buttonVariants, type ButtonProps } from './primitives/button';
export { Input } from './primitives/input';
export { Textarea } from './primitives/textarea';
export { Checkbox } from './primitives/checkbox';
export { Switch } from './primitives/switch';
export { Label } from './primitives/label';
export { Separator } from './primitives/separator';
export { Progress } from './primitives/progress';
export { Badge, type BadgeProps } from './primitives/badge';
export { badgeVariants, type BadgeVariants } from './primitives/badge-variants';
export { Skeleton } from './primitives/skeleton';

// ============================================================================
// OVERLAY
// ============================================================================
export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from './overlay/dotted-dialog';

export { Popover, PopoverTrigger, PopoverContent } from './overlay/popover';

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from './overlay/dropdown-menu';

export { Tooltip, tooltipVariants } from './overlay/tooltip';
export { ConfirmDeleteModal } from './overlay/confirm-delete-modal';
export { CreateTaskModal } from './overlay/create-task-modal';

// ============================================================================
// NAVIGATION
// ============================================================================
export { Tabs, TabsList, TabsTrigger, TabsContent } from './navigation/tabs';
export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from './navigation/accordion';

// ============================================================================
// DATA DISPLAY
// ============================================================================
export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
} from './data-display/card';
export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from './data-display/table';

// ============================================================================
// FEEDBACK
// ============================================================================
export { Alert, AlertTitle, AlertDescription } from './feedback/alert';
export {
  NotificationProvider,
  useNotifications,
  type Notification,
  type NotificationType,
} from './feedback/notification-system';
export { DotLoader } from './feedback/dot-loader';
export { StreamingText } from './feedback/streaming-text';
export { EmptyState, type EmptyStateProps } from './feedback/empty-state';
export { ErrorState, type ErrorStateProps } from './feedback/error-state';

// ============================================================================
// COMMAND
// ============================================================================
export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
} from './command/command';
export { CommandPalette } from './command/command-palette';

// ============================================================================
// CHAT
// ============================================================================
export { AnimatedAIChat } from './chat/chat-input';

// ============================================================================
// FORMS
// ============================================================================
export { FormField } from './forms/form';
export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
} from './forms/select';
