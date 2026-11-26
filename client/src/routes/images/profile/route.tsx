import { createFileRoute } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { KeyRound, Palette, Trash2, User } from "lucide-react";
import { BlurFade } from "@/components/blur-fade";
import { ErrorState } from "@/routes/images/_lib/components/error-state";
import { PageHeading } from "@/routes/images/_lib/components/page-heading";
import { Card } from "@/components/ui/card";
import { AppTabs } from "@/components/common/app-tabs";
import { profileQueryOptions, useProfile } from "./_lib/api/hook";
import Appearance from "./_lib/components/appearance";
import AvatarUpload from "./_lib/components/avatarUpload";
import DeleteAccount from "./_lib/components/deleteAccount";
import Password from "./_lib/components/password";
import Profile from "./_lib/components/profile";

export const Route = createFileRoute("/images/profile")({
  loader: ({ context }) => context.queryClient.ensureQueryData(profileQueryOptions),
  errorComponent: ProfileError,
  component: ProfileDetails,
});

const primarytabs = [
  {
    tabstrigger: "Profile",
    value: "profile",
    icon: User,
    description: "Update the name shown across your gallery.",
    data: <Profile />,
  },
  {
    tabstrigger: "Appearance",
    value: "appearance",
    icon: Palette,
    description: "Choose light or dark mode for the whole app.",
    data: <Appearance />,
  },
  {
    tabstrigger: "Password",
    value: "password",
    icon: KeyRound,
    description: "Use at least 8 characters. Other sessions will be signed out.",
    data: <Password />,
  },
  {
    tabstrigger: "Delete Account",
    value: "deleteAccount",
    icon: Trash2,
    description: "Permanently delete your account. This can't be undone.",
    data: <DeleteAccount />,
  },
];

function ProfileError({ error }: ErrorComponentProps) {
  return <ErrorState message={`Couldn't load your profile: ${error instanceof Error ? error.message : String(error)}`} />;
}

function ProfileDetails() {
  const { data: user } = useProfile();

  return (
    <BlurFade delay={0.25 * 0.05} className="max-w-3xl space-y-6">
      <PageHeading
        title="Profile"
        subtitle="Manage your account details, appearance and security."
      />

      <Card className="px-6">
        <AvatarUpload name={user.name} email={user.email} image={user.image} />
      </Card>

      <AppTabs
        className="gap-4"
        listClassName="h-10 w-full"
        triggerClassName="px-3"
        tabs={primarytabs.map((item) => ({
          value: item.value,
          icon: item.icon,
          label: <span className="sr-only sm:not-sr-only">{item.tabstrigger}</span>,
          content: (
            <Card className="gap-5 px-6">
              <div className="space-y-1">
                <h2 className="font-semibold">{item.tabstrigger}</h2>
                <p className="text-sm text-muted-foreground">
                  {item.description}
                </p>
              </div>
              {item.data}
            </Card>
          ),
        }))}
      />
    </BlurFade>
  );
}
