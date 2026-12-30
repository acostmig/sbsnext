"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { API_URL, SITE } from "@/lib/utils";
import { visitorId } from "@/lib/visitor";

export function ContactDialog({
  trigger,
  open,
  onOpenChange,
  message,
}: {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (o: boolean) => void;
  /** Starting text for the message box. */
  message?: string;
}) {
  const [submitting, setSubmitting] = useState(false);
  // Set when sending fails: an email draft holding everything they typed.
  const [draftHref, setDraftHref] = useState<string | null>(null);
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;
  const setOpen = (isControlled ? onOpenChange : undefined) ?? setInternalOpen;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setDraftHref(null);
    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name") || ""),
      organization: String(form.get("organization") || ""),
      email: String(form.get("email") || ""),
      phone: String(form.get("phone") || ""),
      message: String(form.get("message") || ""),
      visitor: visitorId(),
    };
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) throw new Error(await res.text());
      toast.success("Thanks! We'll reach out shortly.");
      (e.target as HTMLFormElement).reset();
      setOpen(false);
      // Google Ads conversion
      if (typeof window !== "undefined" && (window as any).gtag) {
        (window as any).gtag("event", "conversion", {
          send_to: "AW-16881455634/9ycFCM3ZwZ8aEJKk2vE-",
        });
      }
    } catch (err) {
      console.error(err);
      const body = [
        payload.message,
        payload.name,
        payload.organization,
        payload.phone,
      ]
        .filter(Boolean)
        .join("\n");
      setDraftHref(
        `mailto:${SITE.email}?subject=${encodeURIComponent(`Inquiry from ${payload.name}`)}&body=${encodeURIComponent(body)}`,
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>What do you need solved?</DialogTitle>
          <DialogDescription>
            A sentence or two is plenty. We'll reply within one business day.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-3">
          <div className="grid gap-1.5">
            <label htmlFor="name" className="text-sm font-medium">Name</label>
            <Input id="name" name="name" required autoComplete="name" />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="organization" className="text-sm font-medium">Organization</label>
            <Input id="organization" name="organization" autoComplete="organization" />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="email" className="text-sm font-medium">Email</label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="phone" className="text-sm font-medium">Phone (optional)</label>
            <Input id="phone" name="phone" type="tel" autoComplete="tel" />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="message" className="text-sm font-medium">Message (optional)</label>
            <Textarea
              id="message"
              name="message"
              rows={4}
              defaultValue={message}
            />
          </div>
          {draftHref && (
            <p role="alert" className="text-sm text-destructive">
              That didn't send. Try again, or{" "}
              <a href={draftHref} className="font-medium underline">
                send it from your own email
              </a>
              . We've filled it in for you.
            </p>
          )}
          <Button type="submit" disabled={submitting} size="lg" className="mt-2">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Sending…
              </>
            ) : (
              "Send message"
            )}
          </Button>
          <p className="text-xs text-muted-foreground">
            We'll also see any chats you've had with our assistant from this
            browser.{" "}
            <a href="/privacy/" target="_blank" rel="noreferrer" className="underline hover:text-foreground">
              Privacy
            </a>
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
