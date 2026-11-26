import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type AppTab = {
  value: string;
  label: ReactNode;
  content: ReactNode;
  icon?: LucideIcon;
};

type AppTabsProps = {
  tabs: AppTab[];
  defaultValue?: string;
  className?: string;
  listClassName?: string;
  triggerClassName?: string;
};

export const AppTabs = ({
  tabs,
  defaultValue = tabs[0]?.value,
  className,
  listClassName,
  triggerClassName,
}: AppTabsProps) => (
  <Tabs defaultValue={defaultValue} className={className}>
    <TabsList className={listClassName}>
      {tabs.map(({ value, label, icon: Icon }) => (
        <TabsTrigger key={value} value={value} className={triggerClassName}>
          {Icon && <Icon />}
          {label}
        </TabsTrigger>
      ))}
    </TabsList>
    {tabs.map(({ value, content }) => (
      <TabsContent key={value} value={value}>
        {content}
      </TabsContent>
    ))}
  </Tabs>
);
