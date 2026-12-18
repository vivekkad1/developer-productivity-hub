import React from "react";
import { cn } from "@/lib/utils";

export interface IconProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: number | string;
  strokeWidth?: number;
  fill?: boolean;
}

export type IconComponent = React.ForwardRefExoticComponent<
  IconProps & React.RefAttributes<HTMLSpanElement>
>;

export interface GoogleIconProps extends IconProps {
  name: string;
  grade?: number;
  opticalSize?: number;
}

export const GoogleIcon = React.forwardRef<HTMLSpanElement, GoogleIconProps>(
  (
    {
      name,
      size,
      strokeWidth,
      fill = false,
      grade = 0,
      opticalSize = 24,
      className,
      style,
      ...props
    },
    ref
  ) => {
    const weight = strokeWidth
      ? Math.min(700, Math.max(100, Math.round(strokeWidth * 150)))
      : 400;

    const sizeStyle: React.CSSProperties =
      size !== undefined
        ? {
            fontSize: typeof size === "number" ? `${size}px` : size,
            width: typeof size === "number" ? `${size}px` : size,
            height: typeof size === "number" ? `${size}px` : size,
          }
        : {};

    const fontVariationSettings = [
      `'FILL' ${fill ? 1 : 0}`,
      `'wght' ${weight}`,
      `'GRAD' ${grade}`,
      `'opsz' ${opticalSize}`,
    ].join(", ");

    return (
      <span
        ref={ref}
        className={cn(
          "material-symbols-outlined select-none inline-flex items-center justify-center leading-none",
          className
        )}
        style={{
          fontVariationSettings,
          ...sizeStyle,
          ...style,
        }}
        aria-hidden="true"
        {...props}
      >
        {name}
      </span>
    );
  }
);
GoogleIcon.displayName = "GoogleIcon";

function createIcon(name: string, extraClassName?: string): IconComponent {
  const Component = React.forwardRef<HTMLSpanElement, IconProps>((props, ref) => (
    <GoogleIcon ref={ref} name={name} className={cn(extraClassName, props.className)} {...props} />
  ));
  Component.displayName = `GoogleIcon_${name}`;
  return Component;
}

// 100% Google Font Icons (Material Symbols) mapping
export const Activity = createIcon("monitoring");
export const ArrowRight = createIcon("arrow_forward");
export const ArrowUpRight = createIcon("arrow_outward");
export const Award = createIcon("military_tech");
export const BookMarked = createIcon("bookmark_added");
export const BookOpen = createIcon("menu_book");
export const Bookmark = createIcon("bookmark");
export const Briefcase = createIcon("work");
export const Calendar = createIcon("calendar_month");
export const Check = createIcon("check");
export const CheckCheck = createIcon("done_all");
export const CheckCircle2 = createIcon("check_circle");
export const CheckSquare = createIcon("check_box");
export const ChevronRight = createIcon("chevron_right");
export const ChevronDown = createIcon("expand_more");
export const ChevronUp = createIcon("expand_less");
export const Circle = createIcon("radio_button_unchecked");
export const Clock = createIcon("schedule");
export const Code2 = createIcon("code");
export const Coffee = createIcon("coffee");
export const Compass = createIcon("explore");
export const Copy = createIcon("content_copy");
export const ExternalLink = createIcon("open_in_new");
export const Eye = createIcon("visibility");
export const EyeOff = createIcon("visibility_off");
export const Filter = createIcon("filter_alt");
export const Flame = createIcon("local_fire_department");
export const FolderGit2 = createIcon("folder");
export const GitBranch = createIcon("fork_right");
export const GitFork = createIcon("alt_route");
export const Github = createIcon("code");
export const Hash = createIcon("tag");
export const Heart = createIcon("favorite");
export const Home = createIcon("home");
export const LayoutDashboard = createIcon("dashboard");
export const ListTodo = createIcon("checklist");
export const Loader2 = createIcon("progress_activity");
export const Lock = createIcon("lock");
export const LogIn = createIcon("login");
export const LogOut = createIcon("logout");
export const Mail = createIcon("mail");
export const MapPin = createIcon("location_on");
export const Menu = createIcon("menu");
export const MessageSquare = createIcon("chat_bubble");
export const Moon = createIcon("dark_mode");
export const Newspaper = createIcon("newspaper");
export const Palette = createIcon("palette");
export const PanelLeft = createIcon("menu_open");
export const PanelLeftClose = createIcon("menu_open");
export const Pause = createIcon("pause");
export const Percent = createIcon("percent");
export const Play = createIcon("play_arrow");
export const Plus = createIcon("add");
export const RefreshCw = createIcon("refresh");
export const Repeat2 = createIcon("repeat");
export const Rocket = createIcon("rocket_launch");
export const RotateCcw = createIcon("restart_alt");
export const Search = createIcon("search");
export const Send = createIcon("send");
export const Settings = createIcon("settings");
export const Share2 = createIcon("share");
export const ShieldAlert = createIcon("security");
export const ShieldCheck = createIcon("verified_user");
export const Star = createIcon("star");
export const StickyNote = createIcon("sticky_note_2");
export const Sun = createIcon("light_mode");
export const Tag = createIcon("label");
export const Target = createIcon("track_changes");
export const Terminal = createIcon("terminal");
export const Trash2 = createIcon("delete");
export const TrendingUp = createIcon("trending_up");
export const Trophy = createIcon("trophy");
export const User = createIcon("person");
export const UserCheck = createIcon("how_to_reg");
export const UserPlus = createIcon("person_add");
export const Users = createIcon("group");
export const Volume2 = createIcon("volume_up");
export const VolumeX = createIcon("volume_off");
export const X = createIcon("close");
export const Zap = createIcon("bolt");

// Additional utilities
export const SlidersHorizontal = createIcon("tune");
export const Sliders = createIcon("tune");
export const Info = createIcon("info");
export const AlertCircle = createIcon("error");
export const AlertTriangle = createIcon("warning");
export const HelpCircle = createIcon("help");
export const Bell = createIcon("notifications");
export const FileText = createIcon("description");
export const Download = createIcon("download");
export const Upload = createIcon("upload");
export const Link = createIcon("link");
export const Sparkles = createIcon("auto_awesome");
export const Globe = createIcon("public");
export const Building = createIcon("apartment");

// Type compatibility
export type LucideProps = IconProps;
export type LucideIcon = IconComponent;
