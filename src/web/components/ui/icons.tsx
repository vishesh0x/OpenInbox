// Every icon the app shows comes from here. Where an animated icon from react-useanimations matches
// the glyph, it is used (it plays when its button, link or row is hovered or focused); the rest are
// the same static icons as before. Swapping one is a one-line change below.
import { useSyncExternalStore, type ComponentType, type CSSProperties } from 'react';
import UseAnimations, { type Animation, type Interaction } from 'react-useanimations';
import activity from 'react-useanimations/lib/activity';
import alertOctagon from 'react-useanimations/lib/alertOctagon';
import alertTriangle from 'react-useanimations/lib/alertTriangle';
import archive from 'react-useanimations/lib/archive';
import arrowLeft from 'react-useanimations/lib/arrowLeft';
import atSign from 'react-useanimations/lib/atSign';
import check from 'react-useanimations/lib/check';
import chevronDown from 'react-useanimations/lib/chevronDown';
import chevronRight from 'react-useanimations/lib/chevronRight';
import clock from 'react-useanimations/lib/clock';
import cloud from 'react-useanimations/lib/cloud';
import copy from 'react-useanimations/lib/copy';
import cornerUpRight from 'react-useanimations/lib/cornerUpRight';
import download from 'react-useanimations/lib/download';
import edit from 'react-useanimations/lib/edit';
import edit2 from 'react-useanimations/lib/edit2';
import edit3 from 'react-useanimations/lib/edit3';
import externalLink from 'react-useanimations/lib/externalLink';
import filter from 'react-useanimations/lib/filter';
import globe from 'react-useanimations/lib/globe';
import hardDrive from 'react-useanimations/lib/hardDrive';
import inbox from 'react-useanimations/lib/inbox';
import info from 'react-useanimations/lib/info';
import key from 'react-useanimations/lib/key';
import layers from 'react-useanimations/lib/layers';
import loading from 'react-useanimations/lib/loading';
import lock from 'react-useanimations/lib/lock';
import logIn from 'react-useanimations/lib/logIn';
import logOut from 'react-useanimations/lib/logOut';
import mail from 'react-useanimations/lib/mail';
import menu from 'react-useanimations/lib/menu';
import monitor from 'react-useanimations/lib/monitor';
import moon from 'react-useanimations/lib/moon';
import moreHorizontal from 'react-useanimations/lib/moreHorizontal';
import paperclip from 'react-useanimations/lib/paperclip';
import refresh from 'react-useanimations/lib/refresh';
import rotateCw from 'react-useanimations/lib/rotateCw';
import send from 'react-useanimations/lib/send';
import settings from 'react-useanimations/lib/settings';
import shield from 'react-useanimations/lib/shield';
import shieldOff from 'react-useanimations/lib/shieldOff';
import star from 'react-useanimations/lib/star';
import sun from 'react-useanimations/lib/sun';
import tag from 'react-useanimations/lib/tag';
import tool from 'react-useanimations/lib/tool';
import trash from 'react-useanimations/lib/trash';
import trash2 from 'react-useanimations/lib/trash2';
import user from 'react-useanimations/lib/user';
import userCheck from 'react-useanimations/lib/userCheck';
import userPlus from 'react-useanimations/lib/userPlus';
import users from 'react-useanimations/lib/users';

export { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Ban, Bell, Bold, CalendarClock, Check, CheckCheck, ChevronUp, CircleAlert, CircleDashed, CircleX, Command, CornerDownLeft, Crown, Database, Eye, EyeOff, File, FileArchive, FileImage, FileSpreadsheet, FileText, FileUp, Gauge, ImageOff, ImageUp, Italic, Keyboard, Laptop, LayoutGrid, Link, List, ListChecks, ListOrdered, MailOpen, Mails, Maximize2, Minimize2, Minus, MonitorSmartphone, Palette, PartyPopper, Plug, Plus, Quote, Reply, ReplyAll, Rocket, Search, SearchX, SendHorizontal, ShieldCheck, Sparkles, Star, StickyNote, Underline, Waypoints, Webhook, X } from 'lucide-react';

// Props the app's icons accept (the lucide ones it uses): a class for size and colour, and a label.
// Animated icons are drawn by size classes like the static ones were; `strokeWidth` has no effect on them.
export interface IconProps {
  className?: string;
  style?: CSSProperties;
  'aria-label'?: string;
  strokeWidth?: number | string;
  /** Play once when it appears (for the icon in a success toast). Skipped under reduced motion. */
  playOnMount?: boolean;
}

// Any icon from this module, animated or not, as long as it takes a class: for lists of icons.
export type IconComponent = ComponentType<{ className?: string }>;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const subscribe = (onChange: () => void) => {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};
function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, reducedMotion, () => false);
}

// The size is left to CSS (the app's h-4 w-4 classes and parent rules), not set inline by the player.
// `data-ua-reach` lets the whole button, link or row trigger the hover animation (see index.css).
const unsized: CSSProperties = { display: 'block', width: undefined, height: undefined };

function make(animation: Animation, interaction: Interaction = 'hover') {
  return function AnimatedIcon({ className, style, 'aria-label': label, playOnMount }: IconProps) {
    const calm = useReducedMotion();
    return (
      <UseAnimations
        animation={animation}
        interaction={playOnMount ? 'click-replay' : interaction}
        autoplay={playOnMount && !calm ? true : undefined}
        loop={false}
        className={className}
        aria-label={label}
        style={{ ...unsized, ...style }}
        data-ua-reach=""
      />
    );
  };
}

export const Activity = make(activity);
export const AlarmClock = make(clock);
export const Archive = make(archive);
export const ArrowLeft = make(arrowLeft);
export const AtSign = make(atSign);
export const ChevronDown = make(chevronDown);
export const ChevronRight = make(chevronRight);
export const CircleCheck = make(check);
export const Clock = make(clock);
export const Cloud = make(cloud);
export const Copy = make(copy);
export const Download = make(download);
export const Ellipsis = make(moreHorizontal);
export const ExternalLink = make(externalLink);
export const Forward = make(cornerUpRight);
export const Funnel = make(filter);
export const Globe = make(globe);
export const HardDrive = make(hardDrive);
export const Inbox = make(inbox);
export const Info = make(info);
export const Key = make(key);
export const KeyRound = make(key);
export const Layers = make(layers);
export const Lock = make(lock);
export const LogIn = make(logIn);
export const LogOut = make(logOut);
export const Mail = make(mail);
export const Menu = make(menu);
export const Monitor = make(monitor);
export const Moon = make(moon);
export const OctagonAlert = make(alertOctagon);
export const Paperclip = make(paperclip);
export const PenLine = make(edit3);
export const Pencil = make(edit2);
export const RefreshCw = make(refresh);
export const RotateCw = make(rotateCw);
export const Send = make(send);
export const Settings = make(settings);
export const Shield = make(shield);
export const ShieldOff = make(shieldOff);
export const SquarePen = make(edit);
export const Sun = make(sun);
export const Tag = make(tag);
export const Trash = make(trash);
export const Trash2 = make(trash2);
export const TriangleAlert = make(alertTriangle);
export const UserCheck = make(userCheck);
export const UserPlus = make(userPlus);
export const UserRound = make(user);
export const UsersRound = make(users);
export const Wrench = make(tool);

// A loader: it runs by itself, and still runs under reduced motion because it signals that work is
// going on. Callers used to spin the static icon with a class; the animation turns by itself.
export function LoaderCircle({ className, style, 'aria-label': label }: IconProps) {
  return (
    <UseAnimations
      animation={loading}
      interaction="loop"
      autoplay
      loop
      className={className?.replace(/\banimate-spin\b/g, '').trim()}
      aria-label={label}
      style={{ ...unsized, ...style }}
    />
  );
}

// A star that fills when its thread is starred and empties when it is not. It follows `starred`
// (the button around it does the toggling), so it also animates when the star changes elsewhere.
export function StarToggle({ starred, className }: { starred: boolean; className?: string }) {
  const amber = 'oklch(0.78 0.16 78)';
  return (
    <UseAnimations
      animation={star}
      interaction="click-toggle"
      active={starred}
      strokeColor={starred ? amber : undefined}
      fillColor={starred ? amber : undefined}
      className={className}
      style={unsized}
    />
  );
}
