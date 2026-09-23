/**
 * VaultFileAccessModal
 *
 * Lets an owner/admin change a vault file's access level (v4 April 2026).
 * Three levels: `workspace` (default, all members), `restricted` (only
 * explicitly allowed users), `confidential` (restricted + lock icon).
 * The user picker is only shown when access level is not `workspace`.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, Lock, Shield, Users, Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/overlay/dotted-dialog';
import { useSetFileAccess } from '@/hooks/useVault';
import { useWorkspaceMembers } from '@/hooks/useWorkspaces';
import { useAuthStore, selectCurrentWorkspaceId } from '@/stores/auth/authStore';
import { notify } from '@/lib/notify';
import type { VaultFileAccessLevel } from '@/lib/api/vault';

export interface VaultFileAccessModalProps {
  fileId: string;
  filename: string;
  currentAccessLevel?: VaultFileAccessLevel;
  currentAllowedUsers?: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface AccessOption {
  level: VaultFileAccessLevel;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ACCESS_OPTIONS: AccessOption[] = [
  {
    level: 'workspace',
    label: 'Workspace',
    description: 'All members of this workspace can view this file.',
    icon: Users,
  },
  {
    level: 'restricted',
    label: 'Restricted',
    description: 'Only the users you select below can view this file.',
    icon: Shield,
  },
  {
    level: 'confidential',
    label: 'Confidential',
    description: 'Highly restricted — only the file owner and authorized administrators can view it.',
    icon: Lock,
  },
];

// A stable empty value prevents the reset effect from running on every render
// for workspace-visible files, which normally omit allowed_users.
const EMPTY_ALLOWED_USERS: string[] = [];

export function VaultFileAccessModal({
  fileId,
  filename,
  currentAccessLevel = 'workspace',
  currentAllowedUsers = EMPTY_ALLOWED_USERS,
  open,
  onOpenChange,
}: VaultFileAccessModalProps) {
  const workspaceId = useAuthStore(selectCurrentWorkspaceId);
  const { data: membersData, isLoading: isLoadingMembers } = useWorkspaceMembers(workspaceId ?? '');
  const setAccess = useSetFileAccess();

  const [accessLevel, setAccessLevel] = useState<VaultFileAccessLevel>(currentAccessLevel);
  const [allowedUsers, setAllowedUsers] = useState<Set<string>>(new Set(currentAllowedUsers));

  // Reset local state when the modal re-opens with different props.
  useEffect(() => {
    if (open) {
      setAccessLevel(currentAccessLevel);
      setAllowedUsers(new Set(currentAllowedUsers));
    }
  }, [open, currentAccessLevel, currentAllowedUsers]);

  const members = useMemo(() => membersData?.members ?? [], [membersData]);

  const toggleUser = (userId: string) => {
    setAllowedUsers((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  };

  const needsPicker = accessLevel === 'restricted';

  const handleSave = async () => {
    try {
      await setAccess.mutateAsync({
        fileId,
        request: {
          access_level: accessLevel,
          allowed_users: needsPicker ? Array.from(allowedUsers) : [],
        },
      });
      notify.success(`Access updated for "${filename}".`);
      onOpenChange(false);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to update file access.',
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-4 py-3 border-b border-border">
          <DialogTitle className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
            Share — {filename}
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-[70vh] overflow-y-auto px-4 py-4 space-y-4">
          {/* Access level radios */}
          <div className="space-y-2">
            {ACCESS_OPTIONS.map((option) => {
              const Icon = option.icon;
              const selected = accessLevel === option.level;
              return (
                <button
                  key={option.level}
                  type="button"
                  onClick={() => setAccessLevel(option.level)}
                  className={`ui-control-copy w-full flex items-start gap-3 px-3 py-2.5 rounded border text-left transition-colors ${
                    selected
                      ? 'border-foreground bg-accent'
                      : 'border-border hover:bg-muted/40'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                      selected ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="   text-foreground">
                      {option.label}
                    </p>
                    <p className="   text-muted-foreground mt-0.5">
                      {option.description}
                    </p>
                  </div>
                  {selected && (
                    <Check className="w-3.5 h-3.5 text-foreground flex-shrink-0 mt-1" />
                  )}
                </button>
              );
            })}
          </div>

          {/* User picker — restricted / confidential */}
          {needsPicker && (
            <div className="border-t border-border pt-4">
              <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-2">
                Allowed users
              </p>
              {isLoadingMembers && (
                <div className="flex items-center justify-center gap-2 py-6 text-muted-foreground">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span className="text-xs font-normal tracking-[-0.025em]">Loading members…</span>
                </div>
              )}
              {!isLoadingMembers && members.length === 0 && (
                <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground py-4">
                  No other members in this workspace.
                </p>
              )}
              {!isLoadingMembers && members.length > 0 && (
                <ul className="divide-y divide-border border border-border rounded max-h-[240px] overflow-y-auto">
                  {members.map((member) => {
                    const checked = allowedUsers.has(member.user_id);
                    return (
                      <li key={member.user_id}>
                        <button
                          type="button"
                          onClick={() => toggleUser(member.user_id)}
                          className="ui-control-copy w-full flex items-center gap-3 px-3 py-2 hover:bg-muted/40 transition-colors text-left"
                        >
                          <div
                            className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center flex-shrink-0 ${
                              checked
                                ? 'bg-foreground border-foreground'
                                : 'border-border'
                            }`}
                          >
                            {checked && (
                              <Check className="w-2.5 h-2.5 text-background" strokeWidth={3} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="   text-foreground truncate">
                              {member.name || member.email}
                            </p>
                            <p className="   text-muted-foreground truncate">
                              {member.email} · {member.role}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-border">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={setAccess.isPending}
            className="ui-control-copy px-3 py-1.5    text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={setAccess.isPending}
            className="ui-control-copy inline-flex items-center gap-1.5 px-3 py-1.5    bg-foreground text-background hover:bg-foreground/90 transition-colors disabled:opacity-50"
          >
            {setAccess.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
            Save
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default VaultFileAccessModal;
