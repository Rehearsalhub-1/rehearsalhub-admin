import React from 'react';
import { View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';
import { useAdminStore } from '../stores/adminStore';

import LoginScreen          from '../screens/LoginScreen';
import DashboardScreen      from '../screens/DashboardScreen';
import SubmittedSongsScreen from '../screens/SubmittedSongsScreen';
import ScheduleScreen       from '../screens/ScheduleScreen';
import MembersScreen        from '../screens/MembersScreen';
import ProgramsScreen       from '../screens/ProgramsScreen';
import PraiseNightScreen    from '../screens/PraiseNightScreen';
import MoreScreen           from '../screens/MoreScreen';
import NotificationsScreen  from '../screens/NotificationsScreen';
import CategoriesScreen     from '../screens/CategoriesScreen';
import MasterLibraryScreen  from '../screens/MasterLibraryScreen';
import AttendanceScreen     from '../screens/AttendanceScreen';
import ChurchesScreen       from '../screens/ChurchesScreen';
import SongDetailScreen     from '../screens/SongDetailScreen';
import AnalyticsScreen      from '../screens/AnalyticsScreen';
import CalendarScreen       from '../screens/CalendarScreen';
import MediaLibraryScreen   from '../screens/MediaLibraryScreen';
import SupportChatScreen    from '../screens/SupportChatScreen';
import ProgramSongsScreen  from '../screens/ProgramSongsScreen';
import GeofenceScreen      from '../screens/GeofenceScreen';
import ModePickerScreen     from '../screens/ModePickerScreen';
import RestrictedHeader     from '../components/RestrictedHeader';
import RestrictedNoticeScreen from '../components/RestrictedNoticeScreen';
import { withErrorBoundary } from '../components/ScreenErrorBoundary';

// Safe wrapped variants for all full-page screens
const SafeLoginScreen          = withErrorBoundary(LoginScreen,          'LoginScreen');
const SafeModePickerScreen     = withErrorBoundary(ModePickerScreen,     'ModePickerScreen');
const SafeDashboardScreen      = withErrorBoundary(DashboardScreen,      'DashboardScreen');
const SafeAttendanceScreen     = withErrorBoundary(AttendanceScreen,     'AttendanceScreen');
const SafeProgramsScreen       = withErrorBoundary(ProgramsScreen,       'ProgramsScreen');
const SafeMembersScreen        = withErrorBoundary(MembersScreen,        'MembersScreen');
const SafeMoreScreen           = withErrorBoundary(MoreScreen,           'MoreScreen');
const SafeSubmittedSongsScreen = withErrorBoundary(SubmittedSongsScreen, 'SubmittedSongsScreen');
const SafeScheduleScreen       = withErrorBoundary(ScheduleScreen,       'ScheduleScreen');
const SafeChurchesScreen       = withErrorBoundary(ChurchesScreen,       'ChurchesScreen');
const SafeSongDetailScreen     = withErrorBoundary(SongDetailScreen,     'SongDetailScreen');
const SafeProgramSongsScreen   = withErrorBoundary(ProgramSongsScreen,   'ProgramSongsScreen');
const SafeAnalyticsScreen      = withErrorBoundary(AnalyticsScreen,      'AnalyticsScreen');
const SafeCalendarScreen       = withErrorBoundary(CalendarScreen,       'CalendarScreen');
const SafeMediaLibraryScreen   = withErrorBoundary(MediaLibraryScreen,   'MediaLibraryScreen');
const SafeSupportChatScreen    = withErrorBoundary(SupportChatScreen,    'SupportChatScreen');
const SafeMasterLibraryScreen  = withErrorBoundary(MasterLibraryScreen,  'MasterLibraryScreen');
const SafeNotificationsScreen  = withErrorBoundary(NotificationsScreen,  'NotificationsScreen');
const SafeCategoriesScreen     = withErrorBoundary(CategoriesScreen,     'CategoriesScreen');
const SafeGeofenceScreen       = withErrorBoundary(GeofenceScreen,       'GeofenceScreen');
const SafePraiseNightScreen    = withErrorBoundary(PraiseNightScreen,    'PraiseNightScreen');

function withScreenGuard<P extends object>(
  Component: React.ComponentType<P>,
  requiredScreen: string,
  screenLabel: string
) {
  return function GuardedScreen(props: P) {
    const session = useAdminStore((s) => s.session);
    const adminScreens = session?.adminScreens;
    if (adminScreens && adminScreens.length > 0) {
      const isAllowed =
        adminScreens.includes(requiredScreen) ||
        (requiredScreen === 'programs' && (adminScreens.includes('programs') || adminScreens.includes('praise_night'))) ||
        (requiredScreen === 'schedule' && (adminScreens.includes('schedule') || adminScreens.includes('calendar'))) ||
        (requiredScreen === 'submitted_songs' && adminScreens.includes('submitted_songs'));
      if (!isAllowed) {
        return <RestrictedNoticeScreen screenName={screenLabel} allowedScreens={adminScreens} />;
      }
    }
    return <Component {...props} />;
  };
}

const GuardedProgramsScreen       = withScreenGuard(SafeProgramsScreen,       'programs',        'Programs');
const GuardedProgramSongsScreen   = withScreenGuard(SafeProgramSongsScreen,   'programs',        'Program Songs');
const GuardedPraiseNightScreen    = withScreenGuard(SafePraiseNightScreen,    'programs',        'Praise Night');
const GuardedAttendanceScreen     = withScreenGuard(SafeAttendanceScreen,     'attendance',      'Attendance');
const GuardedScheduleScreen       = withScreenGuard(SafeScheduleScreen,       'schedule',        'Schedule');
const GuardedCalendarScreen       = withScreenGuard(SafeCalendarScreen,       'schedule',        'Calendar');
const GuardedSubmittedSongsScreen = withScreenGuard(SafeSubmittedSongsScreen, 'submitted_songs', 'Submitted Songs');
const GuardedMembersScreen        = withScreenGuard(SafeMembersScreen,        'members',         'Members Directory');
const GuardedChurchesScreen       = withScreenGuard(SafeChurchesScreen,       'churches',        'Churches & Groups');
const GuardedNotificationsScreen  = withScreenGuard(SafeNotificationsScreen,  'notifications',   'Broadcasts');
const GuardedCategoriesScreen     = withScreenGuard(SafeCategoriesScreen,     'categories',      'Categories');
const GuardedGeofenceScreen       = withScreenGuard(SafeGeofenceScreen,       'geofence',        'Geofence');

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

function MainTabs() {
  const session = useAdminStore((s) => s.session);
  const adminScreens = session?.adminScreens;
  const isRestricted = Array.isArray(adminScreens) && adminScreens.length > 0;
  const isSingle = isRestricted && adminScreens.length === 1;

  // Unrestricted Full Admin experience (zero changes, 100% backward compatible)
  if (!isRestricted) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background }}>
        <Tab.Navigator
          initialRouteName="Dashboard"
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: Colors.tabBar,
              borderTopColor: Colors.tabBorder,
              borderTopWidth: 1,
              height: 62,
              paddingBottom: 8,
              paddingTop: 6,
            },
            tabBarActiveTintColor:   Colors.tabActive,
            tabBarInactiveTintColor: Colors.tabInactive,
            tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
          }}
        >
          <Tab.Screen
            name="Dashboard"
            component={SafeDashboardScreen}
            options={{
              tabBarLabel: 'Dashboard',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'grid' : 'grid-outline'} size={size || 22} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="AttendanceTab"
            component={SafeAttendanceScreen}
            options={{
              tabBarLabel: 'Attendance',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'calendar-number' : 'calendar-number-outline'} size={size || 22} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="Programs"
            component={SafeProgramsScreen}
            options={{
              tabBarLabel: 'Programs',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'musical-notes' : 'musical-notes-outline'} size={size || 22} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="Members"
            component={SafeMembersScreen}
            options={{
              tabBarLabel: 'Members',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'people' : 'people-outline'} size={size || 22} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="More"
            component={SafeMoreScreen}
            options={{
              tabBarLabel: 'More',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'ellipsis-horizontal' : 'ellipsis-horizontal-outline'} size={size || 22} color={color} />
              ),
            }}
          />
        </Tab.Navigator>
      </View>
    );
  }

  // Determine initial route for restricted users
  const getInitialRoute = () => {
    if (adminScreens.includes('attendance')) return 'AttendanceTab';
    if (adminScreens.includes('programs')) return 'ProgramsTab';
    if (adminScreens.includes('master_library')) return 'MasterLibraryTab';
    if (adminScreens.includes('media')) return 'MediaTab';
    if (adminScreens.includes('schedule')) return 'ScheduleTab';
    if (adminScreens.includes('submitted_songs')) return 'SubmittedSongsTab';
    if (adminScreens.includes('members')) return 'MembersTab';
    if (adminScreens.includes('notifications')) return 'NotificationsTab';
    if (adminScreens.includes('churches')) return 'ChurchesTab';
    if (adminScreens.includes('geofence')) return 'GeofenceTab';
    return 'AttendanceTab';
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <RestrictedHeader />
      <Tab.Navigator
        initialRouteName={getInitialRoute()}
        screenOptions={{
          headerShown: false,
          tabBarStyle: isSingle
            ? { display: 'none' }
            : {
                backgroundColor: Colors.tabBar,
                borderTopColor: Colors.tabBorder,
                borderTopWidth: 1,
                height: 62,
                paddingBottom: 8,
                paddingTop: 6,
              },
          tabBarActiveTintColor:   Colors.tabActive,
          tabBarInactiveTintColor: Colors.tabInactive,
          tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        }}
      >
        {adminScreens.includes('attendance') && (
          <Tab.Screen
            name="AttendanceTab"
            component={SafeAttendanceScreen}
            options={{
              tabBarLabel: 'Attendance',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'calendar-number' : 'calendar-number-outline'} size={size || 22} color={color} />
              ),
            }}
          />
        )}

        {adminScreens.includes('programs') && (
          <Tab.Screen
            name="ProgramsTab"
            component={SafeProgramsScreen}
            options={{
              tabBarLabel: 'Programs',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'musical-notes' : 'musical-notes-outline'} size={size || 22} color={color} />
              ),
            }}
          />
        )}

        {adminScreens.includes('master_library') && (
          <Tab.Screen
            name="MasterLibraryTab"
            component={SafeMasterLibraryScreen}
            options={{
              tabBarLabel: 'Master Lib',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'library' : 'library-outline'} size={size || 22} color={color} />
              ),
            }}
          />
        )}

        {adminScreens.includes('media') && (
          <Tab.Screen
            name="MediaTab"
            component={SafeMediaLibraryScreen}
            options={{
              tabBarLabel: 'Media',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'film' : 'film-outline'} size={size || 22} color={color} />
              ),
            }}
          />
        )}

        {adminScreens.includes('schedule') && (
          <Tab.Screen
            name="ScheduleTab"
            component={SafeScheduleScreen}
            options={{
              tabBarLabel: 'Schedule',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={size || 22} color={color} />
              ),
            }}
          />
        )}

        {adminScreens.includes('submitted_songs') && (
          <Tab.Screen
            name="SubmittedSongsTab"
            component={SafeSubmittedSongsScreen}
            options={{
              tabBarLabel: 'Submissions',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'file-tray-full' : 'file-tray-full-outline'} size={size || 22} color={color} />
              ),
            }}
          />
        )}

        {adminScreens.includes('members') && (
          <Tab.Screen
            name="MembersTab"
            component={SafeMembersScreen}
            options={{
              tabBarLabel: 'Members',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'people' : 'people-outline'} size={size || 22} color={color} />
              ),
            }}
          />
        )}

        {adminScreens.includes('notifications') && (
          <Tab.Screen
            name="NotificationsTab"
            component={SafeNotificationsScreen}
            options={{
              tabBarLabel: 'Broadcasts',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'notifications' : 'notifications-outline'} size={size || 22} color={color} />
              ),
            }}
          />
        )}

        {adminScreens.includes('churches') && (
          <Tab.Screen
            name="ChurchesTab"
            component={SafeChurchesScreen}
            options={{
              tabBarLabel: 'Churches',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'business' : 'business-outline'} size={size || 22} color={color} />
              ),
            }}
          />
        )}

        {adminScreens.includes('geofence') && (
          <Tab.Screen
            name="GeofenceTab"
            component={SafeGeofenceScreen}
            options={{
              tabBarLabel: 'Geofence',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'navigate' : 'navigate-outline'} size={size || 22} color={color} />
              ),
            }}
          />
        )}
      </Tab.Navigator>
    </View>
  );
}

export default function AppNavigator({ initialRoute = 'Login' }: { initialRoute?: string }) {
  return (
    <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={SafeLoginScreen} />
      <Stack.Screen name="ModePicker" component={SafeModePickerScreen} />
      <Stack.Screen name="MainTabs" component={MainTabs} />

      <Stack.Screen name="Programs" component={GuardedProgramsScreen} />
      <Stack.Screen name="Program" component={GuardedProgramsScreen} />
      <Stack.Screen name="PraiseNight" component={GuardedPraiseNightScreen} />
      <Stack.Screen name="SubmittedSongs" component={GuardedSubmittedSongsScreen} />
      <Stack.Screen name="Songs" component={GuardedSubmittedSongsScreen} />
      <Stack.Screen name="Schedule" component={GuardedScheduleScreen} />
      <Stack.Screen name="Attendance" component={GuardedAttendanceScreen} />
      <Stack.Screen name="Churches" component={GuardedChurchesScreen} />
      <Stack.Screen name="SongDetail" component={SafeSongDetailScreen} />
      <Stack.Screen name="ProgramSongs" component={GuardedProgramSongsScreen} />
      <Stack.Screen name="Analytics" component={SafeAnalyticsScreen} />
      <Stack.Screen name="Calendar" component={GuardedCalendarScreen} />
      <Stack.Screen name="MediaLibrary" component={SafeMediaLibraryScreen} />
      <Stack.Screen name="Media" component={SafeMediaLibraryScreen} />
      <Stack.Screen name="SupportChat" component={SafeSupportChatScreen} />
      <Stack.Screen name="MasterLibrary" component={SafeMasterLibraryScreen} />
      <Stack.Screen name="Notifications" component={GuardedNotificationsScreen} />
      <Stack.Screen name="Categories" component={GuardedCategoriesScreen} />
      <Stack.Screen name="Geofence" component={GuardedGeofenceScreen} />
    </Stack.Navigator>
  );
}
