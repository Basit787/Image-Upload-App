import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type AppAvatarProps = {
  src?: string | null;
  name?: string;
  className?: string;
  fallbackClassName?: string;
};

export const AppAvatar = ({
  src,
  name,
  className,
  fallbackClassName,
}: AppAvatarProps) => (
  <Avatar className={className}>
    <AvatarImage src={src ?? undefined} alt={name} className="object-cover" />
    <AvatarFallback className={fallbackClassName}>
      {name?.charAt(0).toUpperCase()}
    </AvatarFallback>
  </Avatar>
);
