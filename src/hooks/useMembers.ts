import { useState, useCallback, useEffect } from 'react';
import { apiClient } from '../lib/apiClient';
import { useAdminStore } from '../stores/adminStore';
import { api } from '../services/api';
import { customAlert } from '../context/AlertContext';

export interface Member {
  id: string;
  membershipId?: string;
  first_name: string;
  last_name: string;
  email: string;
  username?: string;
  alias?: string;
  phone?: string;
  church?: string;
  designation?: string;
  zoneId?: string;
  zoneName?: string;
  role: 'member' | 'zone_admin' | 'zone_coordinator' | 'church_admin' | 'church_coordinator' | 'hq_admin';
  isAdmin?: boolean;
  is_active: boolean;
  can_access_ongoing?: boolean;
  can_access_pre_rehearsal?: boolean;
  canAnnotate?: boolean;
  canSeeArchive?: boolean;
  can_access_archive?: boolean;
  adminScreens?: string[];
  hiddenFeatures?: Record<string, boolean>;
  pending_hq_approval?: boolean;
  created_at?: string;
  profile_image_url?: string;
}

function shapeRaw(u: any, churchName?: string): Member {
  const userObj = u.user || u.profile || {};
  const rawRoleStr = (u.rawRole || u.role || userObj.role || 'member').toLowerCase();
  const isAdmin = Boolean(
    u.isAdmin ||
    rawRoleStr.includes('admin') ||
    rawRoleStr.includes('coord') ||
    rawRoleStr === 'org_admin' ||
    rawRoleStr === 'group_admin'
  );
  const role: Member['role'] = isAdmin
    ? (rawRoleStr.includes('church') || rawRoleStr === 'group_admin' ? 'church_admin'
      : rawRoleStr.includes('hq') ? 'hq_admin'
      : 'zone_admin')
    : 'member';

  const rawFirstName =
    u.firstName ||
    u.first_name ||
    userObj.firstName ||
    userObj.first_name ||
    (u.displayName ? u.displayName.split(' ')[0] : '') ||
    (u.userName ? u.userName.split(' ')[0] : '') ||
    (u.name ? u.name.split(' ')[0] : '') ||
    (userObj.name ? userObj.name.split(' ')[0] : '');

  const rawLastName =
    u.lastName ||
    u.last_name ||
    userObj.lastName ||
    userObj.last_name ||
    (u.displayName ? u.displayName.split(' ').slice(1).join(' ') : '') ||
    (u.userName ? u.userName.split(' ').slice(1).join(' ') : '') ||
    (u.name ? u.name.split(' ').slice(1).join(' ') : '') ||
    (userObj.name ? userObj.name.split(' ').slice(1).join(' ') : '');

  const rawEmail =
    u.email ||
    u.userEmail ||
    userObj.email ||
    userObj.userEmail ||
    '';
  const email = rawEmail.includes('placeholder.rehearsalhub.com') ? '' : rawEmail;

  let first_name = (rawFirstName || '').trim();
  let last_name = (rawLastName || '').trim();

  if (!first_name && !last_name) {
    if (email) {
      const handle = email.split('@')[0];
      const cleaned = handle.replace(/[._-]+/g, ' ').replace(/\d+$/, '').trim();
      const formatted = cleaned
        ? cleaned.split(' ').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')
        : handle;
      const parts = formatted.split(' ');
      first_name = parts[0] || formatted;
      last_name = parts.slice(1).join(' ');
    } else {
      const shortId = (u.userId || userObj.id || u.id || '').slice(-4).toUpperCase();
      first_name = 'Choir';
      last_name = `Member (${shortId})`;
    }
  }

  return {
    id: u.userId || userObj.id || u.id,
    membershipId: u.id || u.membershipId,
    first_name,
    last_name,
    email,
    username: u.username || userObj.username || '',
    alias: u.alias || userObj.alias || '',
    phone: u.phone || userObj.phone || '',
    church:
      churchName ||
      u.church ||
      u.churchName ||
      u.group?.name ||
      u.subgroup?.name ||
      u.subGroup?.name ||
      userObj.group?.name ||
      '',
    designation: u.voicePart || u.designation || userObj.voicePart || userObj.designation || '',
    zoneId: u.organizationId || u.zoneId || '',
    zoneName: u.organization?.name || u.zoneName || '',
    role,
    isAdmin,
    is_active:
      u.status !== 'INACTIVE' &&
      u.status !== 'inactive' &&
      u.is_active !== false &&
      u.isActive !== false,
    can_access_ongoing: u.can_access_ongoing !== false && u.canAccessOngoing !== false,
    can_access_pre_rehearsal: Boolean(u.can_access_pre_rehearsal || u.canAccessPreRehearsal),
    canAnnotate: Boolean(u.canAnnotate || u.can_annotate),
    canSeeArchive: Boolean(u.canSeeArchive || u.canAccessArchive || u.can_access_archive),
    can_access_archive: Boolean(u.canSeeArchive || u.canAccessArchive || u.can_access_archive),
    adminScreens: Array.isArray(u.adminScreens)
      ? u.adminScreens
      : (Array.isArray(userObj.adminScreens) ? userObj.adminScreens : []),
    hiddenFeatures: u.hiddenFeatures,
    pending_hq_approval: false,
    created_at: u.joinedAt || u.createdAt || u.created_at,
    profile_image_url:
      u.avatarUrl ||
      u.profile_image_url ||
      userObj.avatarUrl ||
      userObj.profile_image_url ||
      '',
  };
}

export function useMembers() {
  const session = useAdminStore(s => s.session);

  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchData = useCallback(
    async (pageToFetch = 1, isRefresh = false) => {
      if (!session) return;

      const baseUrl =
        session.mode === 'church' && session.churchId
          ? `/subgroups/${session.churchId}/members`
          : session.role === 'hq_admin' && (!session.zoneId || session.zoneId === 'hq')
          ? `/members/hq`
          : session.zoneId
          ? `/members/zone/${session.zoneId}`
          : `/members/hq`;

      const separator = baseUrl.includes('?') ? '&' : '?';
      const url = `${baseUrl}${separator}page=${pageToFetch}&limit=50`;

      if (pageToFetch === 1) {
        if (!isRefresh) setLoading(true);
      } else {
        setLoadingMore(true);
      }

      try {
        const res = await apiClient.get<{
          success: boolean;
          data: any[];
          total?: number;
          hasMore?: boolean;
        }>(url).catch(() => null);

        const raw = Array.isArray(res?.data) ? res.data : [];
        const shaped = raw.map(u =>
          shapeRaw(u, session.mode === 'church' ? session.churchName || '' : undefined)
        );

        setMembers(prev => {
          if (pageToFetch === 1) return shaped;
          const existingIds = new Set(prev.map(m => m.id));
          const additions = shaped.filter(m => !existingIds.has(m.id));
          return [...prev, ...additions];
        });

        setPage(pageToFetch);
        setHasMore(res?.hasMore ?? (shaped.length === 50));
        setTotal(res?.total ?? (pageToFetch === 1 ? shaped.length : total));
      } catch (e) {
        console.warn('[useMembers] fetch error:', e);
        if (pageToFetch === 1) setMembers([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [session?.zoneId, session?.churchId, session?.mode, session?.role, total]
  );

  useEffect(() => {
    setMembers([]);
    setPage(1);
    setHasMore(false);
    setLoading(true);
    fetchData(1);
  }, [session?.zoneId, session?.churchId, session?.mode, session?.role]);

  const refetch = useCallback(() => {
    setRefreshing(true);
    fetchData(1, true);
  }, [fetchData]);

  const loadMore = useCallback(() => {
    if (!hasMore || loading || loadingMore || refreshing) return;
    fetchData(page + 1);
  }, [hasMore, loading, loadingMore, refreshing, page, fetchData]);

  const approve = useCallback(async (member: Member) => {
    try {
      await Promise.all([
        api.members.approve(member.id).catch(() => {}),
        api.members.approveAdminRequest(member.id).catch(() => {}),
      ]);
      refetch();
    } catch {}
    customAlert('Approved', `${member.first_name} ${member.last_name} has been approved.`);
  }, [refetch]);

  const reject = useCallback((member: Member) => {
    customAlert(
      'Decline Request',
      `Decline join request from ${member.first_name} ${member.last_name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Decline',
          style: 'destructive',
          onPress: async () => {
            await Promise.all([
               api.members.reject(member.id).catch(() => {}),
              api.members.rejectAdminRequest(member.id).catch(() => {}),
            ]);
            refetch();
          },
        },
      ]
    );
  }, [refetch]);

  const saveMember = useCallback(async (updated: Member, newPassword?: string) => {
    try {
      if (updated.role && updated.role !== 'hq_admin') await api.members.updateRole(updated.id, updated.role);
      await api.members.updateProfile(updated.id, {
        role: updated.role,
        is_active: updated.is_active,
        church: updated.church,
        canSeeArchive: updated.canSeeArchive,
        can_access_archive: updated.can_access_archive,
        can_access_ongoing: updated.can_access_ongoing,
        can_access_pre_rehearsal: updated.can_access_pre_rehearsal,
        canAnnotate: updated.canAnnotate,
        hiddenFeatures: updated.hiddenFeatures,
      }).catch(() => {});
      if (newPassword && newPassword.trim()) {
        await apiClient.post(`/profiles/${encodeURIComponent(updated.id)}/password`, { password: newPassword.trim() }).catch(() => {});
      }
      refetch();
    } catch (err: any) {
      const msg = err?.message || 'Failed to save member';
      console.error('[useMembers] saveMember:', msg);
      customAlert('Save Failed', msg);
    }
  }, [refetch]);

  const removeFromZone = useCallback((id: string) => {
    const target = members.find(m => m.id === id);
    customAlert(
      'Remove Member',
      `Remove ${target?.first_name || 'this member'} from ${session?.mode === 'church' ? 'this church choir' : 'the zone directory'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            if (session?.mode === 'church' && session.churchId) {
              await api.churches.removeMember(session.churchId, id).catch(() => {});
            } else {
              await api.members.removeFromZone(id).catch(() => {});
            }
            refetch();
          },
        },
      ]
    );
  }, [members, session, refetch]);

  return {
    members,
    loading,
    refreshing,
    refetch,
    hasMore,
    loadingMore,
    loadMore,
    total,
    approve,
    reject,
    saveMember,
    removeFromZone,
  };
}
