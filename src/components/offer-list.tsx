import { Check } from "lucide-react";
import { ContactDialog } from "@/components/contact-dialog";
import { Button } from "@/components/ui/button";
import { offers } from "@/content/services";

export function OfferList() {
  return (
    <ul className="list-none border-t border-border">
      {offers.map((offer) => (
        <li
          key={offer.title}
          id={offer.id}
          className="scroll-mt-16 grid gap-6 border-b border-border py-10 md:grid-cols-2 md:gap-12"
        >
          <div>
            <h3 className="text-2xl">{offer.title}</h3>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              {offer.pitch}
            </p>
            <ContactDialog
              message={`I'm interested in: ${offer.title}\n\n`}
              trigger={
                <Button
                  variant="outline"
                  className="mt-6"
                  aria-label={`Ask about: ${offer.title}`}
                >
                  Ask about this
                </Button>
              }
            />
          </div>
          <div>
            <div className="font-medium">What you get</div>
            <ul className="mt-3 list-none space-y-3">
              {offer.deliverables.map((d) => (
                <li key={d} className="flex gap-3">
                  <Check
                    className="mt-1 h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ul>
  );
}
