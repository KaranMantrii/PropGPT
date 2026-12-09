import {
  Activity,
  GraduationCap,
  Bus,
  ShoppingBag,
  Trees,
  Layers
} from 'lucide-react';

export const CATEGORY_CONFIG = {
  all: {
    label: 'All',
    color: '#FF1744',
    bg: 'rgba(255, 23, 68, 0.12)',
    border: 'rgba(255, 23, 68, 0.35)',
    icon: Layers
  },
  healthcare: {
    label: 'Healthcare',
    color: '#EF4444',
    bg: 'rgba(239, 68, 68, 0.12)',
    border: 'rgba(239, 68, 68, 0.3)',
    icon: Activity
  },
  education: {
    label: 'Education',
    color: '#3B82F6',
    bg: 'rgba(59, 130, 246, 0.12)',
    border: 'rgba(59, 130, 246, 0.3)',
    icon: GraduationCap
  },
  transportation: {
    label: 'Transport',
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.12)',
    border: 'rgba(245, 158, 11, 0.3)',
    icon: Bus
  },
  shopping: {
    label: 'Shopping',
    color: '#22C55E',
    bg: 'rgba(34, 197, 94, 0.12)',
    border: 'rgba(34, 197, 94, 0.3)',
    icon: ShoppingBag
  },
  recreation: {
    label: 'Recreation',
    color: '#A855F7',
    bg: 'rgba(168, 85, 247, 0.12)',
    border: 'rgba(168, 85, 247, 0.3)',
    icon: Trees
  }
};

