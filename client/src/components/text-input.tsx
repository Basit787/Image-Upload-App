"use client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import type { LucideProps } from "lucide-react";
import * as React from "react";

interface InputProps extends React.ComponentProps<"input"> {
  IconImage?: React.ForwardRefExoticComponent<
    Omit<LucideProps, " ref"> & React.RefAttributes<SVGSVGElement>
  >;
}

const TextInput = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, IconImage, ...props }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const [passwordValue, setPasswordValue] = React.useState("");
    const isPassword = type === "password";

    const togglePasswordVisibility = () => {
      setShowPassword((prev) => !prev);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (isPassword) {
        setPasswordValue(e.target.value);
      }
      if (props.onChange) {
        props.onChange(e);
      }
    };

    return (
      <div
        className={cn(
          "flex h-10 w-full items-center rounded-lg border border-input bg-card shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25 has-[[aria-invalid=true]]:border-destructive",
          className
        )}
      >
        {IconImage && (
          <div className="pl-3 text-muted-foreground flex items-center">
            <IconImage height={16} />
          </div>
        )}
        <input
          type={isPassword && showPassword ? "text" : type}
          ref={ref}
          {...props}
          onChange={handleChange}
          className={cn(
            "h-full w-full bg-transparent px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
            isPassword ? "pr-10" : ""
          )}
        />

        {isPassword && passwordValue.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={togglePasswordVisibility}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="h-full rounded-none text-muted-foreground hover:bg-transparent hover:text-foreground"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </Button>
        )}
      </div>
    );
  }
);

TextInput.displayName = "Input";

export { TextInput };
