import { ArrowRight, MessageSquare } from "lucide-react";
import Link from "next/link";
import { ContactDialog } from "@/components/contact-dialog";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="hero-gradient">
      <div className="container-tight pt-20 pb-20 md:pt-32 md:pb-28">
        <h1 className="max-w-4xl text-4xl md:text-6xl font-semibold tracking-tight leading-[1.05]">
          For teams tired of{" "}
          <span className="text-accent">broken releases</span> and half-finished
          AI projects.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground leading-relaxed">
          We help you find bugs faster, catch problems before release, and see
          what's really happening in production. We use AI where it helps, set
          it up in the tools you already have, and train your team to run it.
        </p>
        <p className="mt-5 max-w-2xl text-lg font-medium leading-relaxed">
          Led by Miguel Acosta-Quinones, who built the test systems behind NBA
          streaming and Berkshire Hathaway's biBERK.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <ContactDialog
            trigger={
              <Button size="lg">
                Tell us what's breaking <ArrowRight className="h-4 w-4" />
              </Button>
            }
          />
          <Button asChild variant="outline" size="lg">
            <Link href="/chat/">
              <MessageSquare className="h-4 w-4" /> Ask our AI assistant
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
