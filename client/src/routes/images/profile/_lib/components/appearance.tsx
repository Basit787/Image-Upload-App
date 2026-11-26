import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Moon, Sun } from "lucide-react";

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
] as const;

const Appearance = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-3">
      {THEMES.map(({ value, label, icon: Icon }) => (
        <Button
          key={value}
          variant="outline"
          role="radio"
          aria-checked={theme === value}
          onClick={() => setTheme(value)}
          className={cn(
            "h-auto justify-start gap-3 rounded-xl p-4 text-left shadow-none",
            theme === value
              ? "border-primary bg-primary/5 text-foreground ring-1 ring-primary hover:bg-primary/5"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          )}
        >
          <Icon className="size-4" />
          {label} mode
        </Button>
      ))}
    </div>
  );
};

export default Appearance;
