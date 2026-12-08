import {
  BarChart3,
  BookOpen,
  CalendarDays,
  FlaskConical,
  Home,
  LayoutGrid,
  Library,
  type LucideIcon,
  Network,
  Repeat,
  Settings,
  Timer,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  phase?: string;
};

export const primaryNav: NavItem[] = [
  { title: "Home", href: "/", icon: Home },
  { title: "Schedule", href: "/schedule", icon: CalendarDays },
  { title: "Timer", href: "/timer", icon: Timer },
  { title: "Academy", href: "/academy", icon: BookOpen },
  { title: "More", href: "/more", icon: LayoutGrid },
];

export const moreNav: NavItem[] = [
  {
    title: "Research Laboratory",
    href: "/research",
    icon: FlaskConical,
    description: "Structured academic research projects",
  },
  {
    title: "Timeline Explorer",
    href: "/timeline",
    icon: Network,
    description: "Historical events with honest dating",
  },
  {
    title: "Knowledge Library",
    href: "/library",
    icon: Library,
    description: "Notes, links, and knowledge graph",
  },
  {
    title: "Revision Centre",
    href: "/revision",
    icon: Repeat,
    description: "Flashcards and spaced repetition",
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    description: "Study hours and progress reports",
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    description: "Profile, theme, and preferences",
  },
];

export const desktopNav: NavItem[] = [
  ...primaryNav.filter((item) => item.href !== "/more"),
  ...moreNav,
];
