import {
  Utensils,
  Plane,
  ShoppingBag,
  Home,
  HeartPulse,
  Film,
  MoreHorizontal,
  Banknote,
  Smartphone,
  CreditCard,
} from 'lucide-react';

export const CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Rent',
  'Health',
  'Entertainment',
  'Others',
];

export const PAYMENT_METHODS = ['UPI', 'Card', 'Cash'];

export const CATEGORY_META = {
  Food: {
    color: '#F97316',
    bgLight: 'bg-orange-50 text-orange-600 ring-orange-200/70',
    bgDark: 'dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/25',
    icon: Utensils,
    description: 'Meals, groceries & cafes',
  },
  Travel: {
    color: '#0EA5E9',
    bgLight: 'bg-sky-50 text-sky-600 ring-sky-200/70',
    bgDark: 'dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/25',
    icon: Plane,
    description: 'Commute, fuel & trips',
  },
  Shopping: {
    color: '#8B5CF6',
    bgLight: 'bg-violet-50 text-violet-600 ring-violet-200/70',
    bgDark: 'dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/25',
    icon: ShoppingBag,
    description: 'Apparel, tech & lifestyle',
  },
  Rent: {
    color: '#6366F1',
    bgLight: 'bg-indigo-50 text-indigo-600 ring-indigo-200/70',
    bgDark: 'dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/25',
    icon: Home,
    description: 'Housing & lease payments',
  },
  Health: {
    color: '#10B981',
    bgLight: 'bg-emerald-50 text-emerald-600 ring-emerald-200/70',
    bgDark: 'dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25',
    icon: HeartPulse,
    description: 'Medical, gym & wellness',
  },
  Entertainment: {
    color: '#EC4899',
    bgLight: 'bg-pink-50 text-pink-600 ring-pink-200/70',
    bgDark: 'dark:bg-pink-500/15 dark:text-pink-300 dark:ring-pink-500/25',
    icon: Film,
    description: 'Movies, music & outings',
  },
  Others: {
    color: '#64748B',
    bgLight: 'bg-slate-100 text-slate-600 ring-slate-200/80',
    bgDark: 'dark:bg-slate-500/15 dark:text-slate-300 dark:ring-slate-500/25',
    icon: MoreHorizontal,
    description: 'Bills, utilities & misc',
  },
};

export const PAYMENT_META = {
  UPI: {
    icon: Smartphone,
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  },
  Card: {
    icon: CreditCard,
    badge: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  },
  Cash: {
    icon: Banknote,
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
};

export const getCategoryMeta = (category) =>
  CATEGORY_META[category] || CATEGORY_META.Others;
