import {
  Code2,
  Palette,
  FileCode2,
  Terminal,
  Smartphone,
  Layers,
  Layout,
  Database,
  GitBranch,
  PenTool,
  Sparkles,
  Compass,
  Share2,
  Image,
  Film,
  Clapperboard,
  Play,
  Mic,
  Eye,
  Lightbulb,
  GraduationCap,
  MessageSquare,
  Search,
  Globe,
  Briefcase,
  Award,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Code2,
  Palette,
  FileCode2,
  Terminal,
  Smartphone,
  Layers,
  Layout,
  Database,
  GitBranch,
  PenTool,
  Sparkles,
  Compass,
  Share2,
  Image,
  Film,
  Clapperboard,
  Play,
  Mic,
  Eye,
  Lightbulb,
  GraduationCap,
  MessageSquare,
  Search,
  Globe,
  Briefcase,
  Award,
  Wrench,
};

export const AVAILABLE_ICON_NAMES = Object.keys(ICON_MAP);

export function IconByName({
  name,
  className = 'h-5 w-5',
}: {
  name?: string;
  className?: string;
}) {
  const Icon = (name && ICON_MAP[name]) || Code2;
  return <Icon className={className} aria-hidden="true" />;
}
