/**
 * Canonical admin screen identifiers shared across Mobile Admin navigation
 * and member access-control modals. Kept in sync with `rehearsalhub-api`.
 */
export const AVAILABLE_ADMIN_SCREENS = [
  { id: 'attendance', label: 'Attendance', desc: 'Clock-in, scanner & QR codes', icon: 'calendar-number' },
  { id: 'programs', label: 'Programs', desc: 'Setlists, songs & running order', icon: 'musical-notes' },
  { id: 'master_library', label: 'Master Library', desc: 'Master song library & audio stems', icon: 'library' },
  { id: 'media', label: 'Media', desc: 'Upload & manage media files', icon: 'film' },
  { id: 'schedule', label: 'Schedule', desc: 'Rehearsal timetable & calendar', icon: 'calendar' },
  { id: 'submitted_songs', label: 'Submissions', desc: 'Review singer song submissions', icon: 'file-tray-full' },
  { id: 'members', label: 'Members', desc: 'Choir directory & feature passes', icon: 'people' },
  { id: 'notifications', label: 'Broadcasts', desc: 'Push notifications & announcements', icon: 'notifications' },
  { id: 'churches', label: 'Churches', desc: 'Manage church choir groups', icon: 'business' },
  { id: 'geofence', label: 'Geofence', desc: 'Location radius & coordinates', icon: 'navigate' },
] as const;

export type AdminScreenId = (typeof AVAILABLE_ADMIN_SCREENS)[number]['id'];

