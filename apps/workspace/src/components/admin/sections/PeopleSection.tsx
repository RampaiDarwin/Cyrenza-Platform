'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  X,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  Loader2,
  Users,
  Mail,
  Clock,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { orgApi } from '@/lib/api/org';
import type { OrgUser, Invitation } from '@/lib/api/org';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function timeAgo(dateString: string): string {
  const now = Date.now();
  const then = new Date(dateString).getTime();
  const diffMs = now - then;
  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(diffMs / 86400000);
  const months = Math.floor(days / 30);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return `${months} month${months === 1 ? '' : 's'} ago`;
}

function getInitials(email: string): string {
  const name = email.split('@')[0] ?? '';
  const parts = name.split(/[._-]/);
  if (parts.length >= 2) {
    return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

const ROLE_BADGE: Record<string, string> = {
  owner: 'bg-purple-500/10 text-purple-500',
  admin: 'bg-blue-500/10 text-blue-500',
  member: 'bg-muted text-muted-foreground',
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function PeopleSection() {
  // Data
  const [users, setUsers] = useState<OrgUser[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);

  // Loading / submitting
  const [isLoading, setIsLoading] = useState(true);
  const [isInviting, setIsInviting] = useState(false);

  // Invite form
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'member'>('member');
  const [bulkEmails, setBulkEmails] = useState('');

  // Remove modal
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [removeUserId, setRemoveUserId] = useState<string | null>(null);

  // Actions dropdown
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [showRoleSubmenu, setShowRoleSubmenu] = useState(false);

  // Toast
  const [toast, setToast] = useState<string | null>(null);

  // ---------------------------------------------------------------------------
  // Data fetching
  // ---------------------------------------------------------------------------

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [u, inv] = await Promise.all([
        orgApi.listUsers(),
        orgApi.listInvitations('pending'),
      ]);
      setUsers(Array.isArray(u) ? u : []);
      setInvitations(Array.isArray(inv) ? inv : []);
    } catch {
      // silently handle — data stays empty
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ---------------------------------------------------------------------------
  // Toast helper
  // ---------------------------------------------------------------------------

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleSingleInvite = async () => {
    if (!inviteEmail.trim()) return;
    setIsInviting(true);
    try {
      await orgApi.createInvitation({ email: inviteEmail.trim(), role: inviteRole });
      showToast('Invitation sent');
      setInviteEmail('');
      setShowInviteForm(false);
      await fetchData();
    } catch {
      showToast('Failed to send invitation');
    } finally {
      setIsInviting(false);
    }
  };

  const parsedBulkEmails = bulkEmails
    .split(/[\n,;]+/)
    .map((e) => e.trim())
    .filter((e) => e.length > 0);

  const handleBulkInvite = async () => {
    if (parsedBulkEmails.length === 0) return;
    setIsInviting(true);
    try {
      const res = await orgApi.bulkInvite({ emails: parsedBulkEmails, role: inviteRole });
      showToast(`${res.total_invited} invitation${res.total_invited === 1 ? '' : 's'} sent`);
      setBulkEmails('');
      setShowInviteForm(false);
      setBulkMode(false);
      await fetchData();
    } catch {
      showToast('Failed to send invitations');
    } finally {
      setIsInviting(false);
    }
  };

  const handleCancelInvitation = async (id: string) => {
    try {
      await orgApi.cancelInvitation(id);
      showToast('Invitation cancelled');
      await fetchData();
    } catch {
      showToast('Failed to cancel invitation');
    }
  };

  const handleChangeRole = async (userId: string, role: 'admin' | 'member') => {
    try {
      await orgApi.updateUserRole(userId, role);
      showToast('Role updated');
      setOpenDropdownId(null);
      setShowRoleSubmenu(false);
      await fetchData();
    } catch {
      showToast('Failed to update role');
    }
  };

  const handleRemoveUser = async () => {
    if (!removeUserId) return;
    try {
      await orgApi.removeUser(removeUserId);
      showToast('User removed');
      setShowRemoveModal(false);
      setRemoveUserId(null);
      await fetchData();
    } catch {
      showToast('Failed to remove user');
    }
  };

  const removeTarget = users.find((u) => u.user_id === removeUserId);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* ------------------------------------------------------------------ */}
      {/* Header */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">People</h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            {users.length} member{users.length === 1 ? '' : 's'}
          </p>
        </div>
        <button
          onClick={() => {
            setShowInviteForm((v) => !v);
            setBulkMode(false);
          }}
          className="px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 rounded-md inline-flex items-center gap-1.5"
        >
          {showInviteForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          {showInviteForm ? 'Cancel' : 'Invite'}
        </button>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Invite Form */}
      {/* ------------------------------------------------------------------ */}
      <AnimatePresence>
        {showInviteForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 border bg-card border-border space-y-4">
              <h4 className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
                {bulkMode ? 'Bulk Invite' : 'Send Invitation'}
              </h4>

              {!bulkMode ? (
                /* Single invite */
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      placeholder="colleague@company.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSingleInvite()}
                      className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                  <div className="w-32">
                    <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
                      Role
                    </label>
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as 'admin' | 'member')}
                      className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground"
                    >
                      <option value="member">Member</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <button
                    onClick={handleSingleInvite}
                    disabled={isInviting || !inviteEmail.trim()}
                    className={cn(
                      'px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap',
                      (isInviting || !inviteEmail.trim()) && 'opacity-50 cursor-not-allowed',
                    )}
                  >
                    {isInviting && <Loader2 className="w-3 h-3 animate-spin" />}
                    Send Invite
                  </button>
                </div>
              ) : (
                /* Bulk invite */
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
                      Emails (one per line, or comma-separated)
                    </label>
                    <textarea
                      rows={5}
                      placeholder={'alice@company.com\nbob@company.com\ncharlie@company.com'}
                      value={bulkEmails}
                      onChange={(e) => setBulkEmails(e.target.value)}
                      className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground resize-none"
                    />
                  </div>
                  <div className="flex items-end gap-3">
                    <div className="w-32">
                      <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
                        Role
                      </label>
                      <select
                        value={inviteRole}
                        onChange={(e) => setInviteRole(e.target.value as 'admin' | 'member')}
                        className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground"
                      >
                        <option value="member">Member</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <button
                      onClick={handleBulkInvite}
                      disabled={isInviting || parsedBulkEmails.length === 0}
                      className={cn(
                        'px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap',
                        (isInviting || parsedBulkEmails.length === 0) && 'opacity-50 cursor-not-allowed',
                      )}
                    >
                      {isInviting && <Loader2 className="w-3 h-3 animate-spin" />}
                      Send {parsedBulkEmails.length} Invite{parsedBulkEmails.length === 1 ? '' : 's'}
                    </button>
                  </div>
                </div>
              )}

              <button
                onClick={() => setBulkMode((v) => !v)}
                className="text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground"
              >
                {bulkMode ? 'Single invite' : 'Or bulk invite'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ------------------------------------------------------------------ */}
      {/* Pending Invitations */}
      {/* ------------------------------------------------------------------ */}
      {invitations.length > 0 && (
        <div className="p-6 border bg-amber-500/5 border-amber-500/20 space-y-3">
          <h4 className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4 flex items-center gap-2">
            <Mail className="w-4 h-4 text-amber-500" />
            Pending Invitations
          </h4>
          {invitations.map((inv) => (
            <div
              key={inv.id}
              className="flex items-center justify-between py-2 border-b border-border/30 last:border-0"
            >
              <div className="flex items-center gap-3">
                <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                  {inv.email}
                </span>
                <span
                  className={cn(
                    'px-2 py-0.5 text-[10px] font-normal tracking-[-0.025em] rounded-full',
                    ROLE_BADGE[inv.role] ?? ROLE_BADGE.member,
                  )}
                >
                  {inv.role}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  expires {timeAgo(inv.expires_at)}
                </span>
                <button
                  onClick={() => handleCancelInvitation(inv.id)}
                  className="text-xs font-normal tracking-[-0.025em] text-red-500 hover:text-red-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Active Users Table */}
      {/* ------------------------------------------------------------------ */}
      <div className="p-6 border bg-card border-border">
        <h4 className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
          Active Users
        </h4>

        {/* Table header */}
        <div className="grid grid-cols-[1fr_100px_80px_120px_48px] gap-4 pb-2 border-b border-border mb-2">
          <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">User</span>
          <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">Role</span>
          <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">Status</span>
          <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">Last Active</span>
          <span />
        </div>

        {/* Table rows */}
        {users.map((user) => (
          <div
            key={user.user_id}
            className="grid grid-cols-[1fr_100px_80px_120px_48px] gap-4 items-center py-3 border-b border-border/50 last:border-0"
          >
            {/* User */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                <span className="text-xs font-normal tracking-[-0.025em] text-foreground">
                  {getInitials(user.email)}
                </span>
              </div>
              <span className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
                {user.email}
              </span>
            </div>

            {/* Role badge */}
            <span
              className={cn(
                'px-2 py-0.5 text-[10px] font-normal tracking-[-0.025em] rounded-full w-fit',
                ROLE_BADGE[user.role] ?? ROLE_BADGE.member,
              )}
            >
              {user.role}
            </span>

            {/* Status */}
            <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground capitalize">
              {user.status}
            </span>

            {/* Last Active */}
            <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              {user.last_login_at ? timeAgo(user.last_login_at) : 'Never'}
            </span>

            {/* Actions */}
            <div className="relative">
              {user.role !== 'owner' ? (
                <>
                  <button
                    onClick={() => {
                      setOpenDropdownId(openDropdownId === user.user_id ? null : user.user_id);
                      setShowRoleSubmenu(false);
                    }}
                    className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>

                  {openDropdownId === user.user_id && (
                    <>
                      {/* Backdrop to close */}
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => {
                          setOpenDropdownId(null);
                          setShowRoleSubmenu(false);
                        }}
                      />
                      <div className="dropdown-reveal absolute right-0 top-full mt-1 z-50 w-44 bg-card border border-border rounded-md shadow-lg py-1">
                        {/* Change Role */}
                        <button
                          onClick={() => setShowRoleSubmenu((v) => !v)}
                          className="w-full flex items-center justify-between px-3 py-2 text-xs font-normal tracking-[-0.025em] text-foreground hover:bg-muted"
                        >
                          Change Role
                          {showRoleSubmenu ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                        {showRoleSubmenu && (
                          <div className="border-t border-border/50 py-1">
                            {(['admin', 'member'] as const).map((r) => (
                              <button
                                key={r}
                                onClick={() => handleChangeRole(user.user_id, r)}
                                className={cn(
                                  'w-full text-left px-6 py-1.5 text-xs font-normal tracking-[-0.025em] hover:bg-muted',
                                  user.role === r
                                    ? 'text-muted-foreground'
                                    : 'text-foreground',
                                )}
                                disabled={user.role === r}
                              >
                                {r.charAt(0).toUpperCase() + r.slice(1)}
                                {user.role === r && ' (current)'}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Remove */}
                        <button
                          onClick={() => {
                            setRemoveUserId(user.user_id);
                            setShowRemoveModal(true);
                            setOpenDropdownId(null);
                            setShowRoleSubmenu(false);
                          }}
                          className="w-full text-left px-3 py-2 text-xs font-normal tracking-[-0.025em] text-red-500 hover:text-red-600 hover:bg-muted"
                        >
                          Remove
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <span className="w-4" />
              )}
            </div>
          </div>
        ))}

        {users.length === 0 && (
          <p className="py-8 text-center text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            No users found
          </p>
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Remove Confirmation Modal */}
      {/* ------------------------------------------------------------------ */}
      <AnimatePresence>
        {showRemoveModal && removeTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
            onClick={() => setShowRemoveModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-6 border bg-card border-border w-full max-w-sm space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h4 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                Remove {removeTarget.email}?
              </h4>
              <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                They will lose access to all workspaces. This can be undone by re-inviting them.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowRemoveModal(false)}
                  className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground border border-border rounded-md"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRemoveUser}
                  className="px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-red-500 text-white hover:bg-red-600 rounded-md"
                >
                  Remove
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ------------------------------------------------------------------ */}
      {/* Toast */}
      {/* ------------------------------------------------------------------ */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background rounded-md shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
