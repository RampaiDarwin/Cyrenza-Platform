export const DEAL_ENVIRONMENTS = [
  { id: 'brief', label: 'Brief' },
  { id: 'review', label: 'Deal Room' },
  { id: 'analysis', label: 'Analysis' },
  { id: 'decision', label: 'Decision' },
] as const;

export type DealEnvironment = (typeof DEAL_ENVIRONMENTS)[number]['id'];

export function isDealEnvironment(value: string | null): value is DealEnvironment {
  return DEAL_ENVIRONMENTS.some((environment) => environment.id === value);
}

export interface DealRoomWorkArea {
  id: string;
  label: string;
}

export interface DealRoomHeaderState {
  workAreas: DealRoomWorkArea[];
  activeWorkArea: string;
  onWorkAreaChange: (workArea: string) => void;
}
