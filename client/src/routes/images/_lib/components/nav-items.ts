import { Images, Trash2, User } from "lucide-react";

export const NAV_ITEMS = [
  { label: "Gallery", to: "/images", icon: Images },
  { label: "Bin", to: "/images/bin", icon: Trash2 },
] as const;

// Reached from the account block at the bottom of the sidebar, not the nav list.
export const PROFILE_ITEM = {
  label: "Profile",
  to: "/images/profile",
  icon: User,
} as const;
