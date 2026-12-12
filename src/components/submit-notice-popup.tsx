"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, LazyMotion, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocale } from "@/components/locale/locale-provider";
import SadFace from "@/components/sad-face";

export type SubmitNotice = { title: string; detail?: string };

export default function SubmitNoticePopup({
  notice,
  onClose,
}: {
  notice: SubmitNotice | null;
  onClose: () => void;
}) {
  const { t } = useLocale();
  // motion animates from JavaScript, so the CSS reduced-motion rule doesn't reach it.
  const still = useReducedMotion();
  const rise = (delay: number) => ({
    initial: still ? false : ({ opacity: 0, y: 12 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.25 },
  });

  return (
    <DialogPrimitive.Root
      open={notice !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <LazyMotion features={domAnimation} strict>
        <AnimatePresence>
          {notice && (
            <DialogPrimitive.Portal forceMount>
              <DialogPrimitive.Overlay forceMount asChild>
                <m.div
                  className="modal-backdrop fixed inset-0 z-50"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
              </DialogPrimitive.Overlay>
              <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
                <DialogPrimitive.Content
                  forceMount
                  asChild
                  role="alertdialog"
                  {...(notice.detail ? {} : { "aria-describedby": undefined })}
                >
                  <m.div
                    className="pointer-events-auto w-full max-w-md rounded-2xl text-center text-ink outline-none"
                    initial={{ opacity: 0, ...(still ? {} : { scale: 0.7, y: 40 }) }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, ...(still ? {} : { scale: 0.9, y: 16 }) }}
                    transition={{ type: "spring", stiffness: 360, damping: 24 }}
                  >
                    <Card
                      glassVariant="frosted"
                      className="glass-overlay-panel p-6 shadow-xl"
                    >
                      <div className="relative mx-auto h-20 w-20">
                        {!still && (
                          <m.span
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full border-2 border-[#E9A93B]"
                            initial={{ opacity: 0, scale: 1 }}
                            animate={{ opacity: [0, 0.6, 0], scale: [1, 1.3, 1.7] }}
                            transition={{ delay: 0.3, duration: 0.9, repeat: 1 }}
                          />
                        )}
                        <m.div
                          className="h-20 w-20"
                          initial={still ? false : { scale: 0, rotate: 0 }}
                          animate={
                            still
                              ? undefined
                              : { scale: 1, rotate: [0, -10, 8, -4, 0] }
                          }
                          transition={{
                            scale: { type: "spring", stiffness: 300, damping: 14, delay: 0.1 },
                            rotate: { delay: 0.3, duration: 0.8 },
                          }}
                        >
                          <SadFace still={Boolean(still)} />
                        </m.div>
                      </div>
                      <m.div {...rise(0.18)}>
                        <DialogPrimitive.Title className="mt-4 text-lg font-semibold">
                          {notice.title}
                        </DialogPrimitive.Title>
                        {notice.detail && (
                          <DialogPrimitive.Description className="mt-2 text-sm leading-6 text-ink/75">
                            {notice.detail}
                          </DialogPrimitive.Description>
                        )}
                      </m.div>
                      <m.div {...rise(0.26)}>
                        <DialogPrimitive.Close asChild>
                          <Button className="mt-6 min-h-11 w-full">{t("close")}</Button>
                        </DialogPrimitive.Close>
                      </m.div>
                    </Card>
                  </m.div>
                </DialogPrimitive.Content>
              </div>
            </DialogPrimitive.Portal>
          )}
        </AnimatePresence>
      </LazyMotion>
    </DialogPrimitive.Root>
  );
}
