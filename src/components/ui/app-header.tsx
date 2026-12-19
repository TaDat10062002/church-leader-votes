import type { HTMLAttributes } from "react";
import { ThemeControl } from "@/components/theme/theme-control";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Props = HTMLAttributes<HTMLElement> & {
  /** Classes of the glass row that holds the content (wrapping, gaps); `className` is the sticky header's own (margins). */
  rowClassName?: string;
};

export function AppHeader({ className, rowClassName, children, ...props }: Props) {
  return (
    <header className={cn("sticky top-2 z-40 w-full min-w-0", className)} {...props}>
      <Card look="liquid" className={cn("flex w-full min-w-0 items-center justify-between gap-3 px-3 py-2.5 sm:px-4", rowClassName)}>
        {children}
        <ThemeControl />
      </Card>
    </header>
  );
}
