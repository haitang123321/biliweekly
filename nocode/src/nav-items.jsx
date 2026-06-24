import { BarChart3, HomeIcon } from 'lucide-react';

export const navItems = [
  {
    title: 'Home',
    to: '/',
    icon: <HomeIcon className="h-4 w-4" />,
  },
  {
    title: 'Statistics',
    to: '/statistics',
    icon: <BarChart3 className="h-4 w-4" />,
  },
];
