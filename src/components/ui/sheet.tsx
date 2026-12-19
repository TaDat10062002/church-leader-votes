"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { useLocale } from "@/components/locale/locale-provider";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

export const SheetPortal = DialogPrimitive.Portal;

export const SheetOverlay = forwardRef<
  ElementRef<typeof DialogPrimitive.Overlay>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(function SheetOverlay({ className, ...props }, ref) {
  return <DialogPrimitive.Overlay ref={ref} className={cn("modal-backdrop fixed inset-0 z-50", className)} {...props} />;
});

type SheetContentProps = ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left";
};

const sideClasses: Record<NonNullable<SheetContentProps["side"]>, string> = {
  top: "inset-x-0 top-0 border-b data-[state=closed]:-translate-y-full",
  right: "sheet-right inset-y-0 right-0 h-full w-[min(28rem,calc(100vw-2rem))] border-l data-[state=closed]:translate-x-full",
  bottom: "inset-x-0 bottom-0 border-t data-[state=closed]:translate-y-full",
  left: "inset-y-0 left-0 h-full w-[min(28rem,calc(100vw-2rem))] border-r data-[state=closed]:-translate-x-full",
};

export const SheetContent = forwardRef<
  ElementRef<typeof DialogPrimitive.Content>,
  SheetContentProps
>(function SheetContent({ side = "right", className, children, ...props }, ref) {
  const { t } = useLocale();
  return (
    <DialogPrimitive.Portal>
      <SheetOverlay />
      <DialogPrimitive.Content
        asChild
        ref={ref}
        className={cn(
          "fixed z-50 flex flex-col gap-4 border p-6 text-ink shadow-xl outline-none transition-transform duration-300 ease-in-out data-[state=open]:translate-x-0 data-[state=open]:translate-y-0",
          sideClasses[side],
          className,
        )}
        {...props}
      >
        <Card className="rounded-none">
        {/* The glass pane never scrolls (its glass would be clipped); its content scrolls inside it. The
            glass of the buttons in it draws past them, so the content clips that instead of scrolling to it. */}
        <div className="-mx-3 min-h-0 flex-1 overflow-y-auto">
          <div className="flex flex-col gap-4 overflow-clip px-3 pb-2">{children}</div>
        </div>
        <DialogPrimitive.Close asChild><IconButton size="md" material="tinted" className="absolute right-4 top-4 bg-white" aria-label={t("close")}>
          <X size={18} />
        </IconButton></DialogPrimitive.Close>
        </Card>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
});

export function SheetHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1.5 pr-10", className)} {...props} />;
}

export function SheetFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-auto flex flex-col gap-2 sm:flex-row sm:justify-end", className)} {...props} />;
}

export const SheetTitle = forwardRef<
  ElementRef<typeof DialogPrimitive.Title>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(function SheetTitle({ className, ...props }, ref) {
  return <DialogPrimitive.Title ref={ref} className={cn("text-lg font-semibold text-ink", className)} {...props} />;
});

export const SheetDescription = forwardRef<
  ElementRef<typeof DialogPrimitive.Description>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(function SheetDescription({ className, ...props }, ref) {
  return <DialogPrimitive.Description ref={ref} className={cn("text-sm text-ink/60", className)} {...props} />;
});
