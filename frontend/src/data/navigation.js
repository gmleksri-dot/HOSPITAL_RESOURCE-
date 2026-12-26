import {
  Activity,
  BarChart3,
  BedDouble,
  CalendarClock,
  HeartPulse,
  LayoutDashboard,
  Stethoscope,
  Users,
  Wrench,
} from 'lucide-react';

export const NAV_GROUPS = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        path: '/',
        label: 'Dashboard',
        title: 'Dashboard',
        group: 'Overview',
        icon: LayoutDashboard,
        end: true,
      },
    ],
  },
  {
    id: 'clinical',
    label: 'Clinical Operations',
    items: [
      {
        path: '/patients',
        label: 'Patients',
        title: 'Patients',
        group: 'Clinical Operations',
        icon: Users,
      },
      {
        path: '/emergency',
        label: 'Emergency Department',
        title: 'Emergency Department',
        group: 'Clinical Operations',
        icon: HeartPulse,
      },
      {
        path: '/beds',
        label: 'Bed Management',
        title: 'Bed Management',
        group: 'Clinical Operations',
        icon: BedDouble,
      },
      {
        path: '/doctors',
        label: 'Doctors',
        title: 'Doctors',
        group: 'Clinical Operations',
        icon: Stethoscope,
      },
    ],
  },
  {
    id: 'surgical',
    label: 'Surgical Operations',
    items: [
      {
        path: '/theatres',
        label: 'Operation Theatres',
        title: 'Operation Theatres',
        group: 'Surgical Operations',
        icon: Activity,
      },
      {
        path: '/surgeries',
        label: 'Surgery Schedule',
        title: 'Surgery Schedule',
        group: 'Surgical Operations',
        icon: CalendarClock,
      },
      {
        path: '/equipment',
        label: 'Equipment',
        title: 'Equipment',
        group: 'Surgical Operations',
        icon: Wrench,
      },
    ],
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    items: [
      {
        path: '/reports',
        label: 'Reports and Analytics',
        title: 'Reports and Analytics',
        group: 'Intelligence',
        icon: BarChart3,
      },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

export function getRouteMeta(pathname) {
  const exact = ALL_NAV_ITEMS.find((item) => item.path === pathname);
  if (exact) return exact;
  return {
    path: pathname,
    label: 'Not Found',
    title: 'Page Not Found',
    group: 'System',
  };
}
