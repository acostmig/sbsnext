import { ArrowRight } from "lucide-react";
import Script from "next/script";
import Link from "next/link";
import { ContactDialog } from "@/components/contact-dialog";
import { Hero } from "@/components/hero";
import { OfferList } from "@/components/offer-list";
import { Button } from "@/components/ui/button";
import { homeFaqs, qaPlayer, work } from "@/content/company";
import { otherClients, services } from "@/content/services";
import {
  breadcrumbSchema,
  buildMetadata,
  faqSchema,
  jsonLdScript,
} from "@/lib/seo";
import { SITE } from "@/lib/utils";

export const metadata = buildMetadata({
  title: `${SITE.name}: ${SITE.tagline}`,
  description: SITE.description,
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <Script
        id="ld-home-breadcrumb"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={jsonLdScript(
          breadcrumbSchema([{ name: "Home", path: "/" }]),
        )}
      />
      <Script
        id="ld-home-faq"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={jsonLdScript(faqSchema(homeFaqs))}
      />

      <Hero />

      <section
        aria-labelledby="work-heading"
        className="container-tight pb-20 md:pb-28"
      >
        <h2 id="work-heading" className="text-3xl md:text-4xl">
          Work Miguel has led
        </h2>
        <ul className="mt-10 border-t border-border list-none">
          {work.map((w) => (
            <li
              key={w.client}
              className="grid gap-2 border-b border-border py-8 md:grid-cols-3 md:gap-10"
            >
              <div className="font-medium text-accent">{w.client}</div>
              <div className="md:col-span-2">
                <h3 className="text-xl md:text-2xl">{w.result}</h3>
                <p className="mt-2 max-w-xl text-muted-foreground leading-relaxed">
                  {w.detail}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-muted-foreground">
          He has also worked with {otherClients}.
        </p>
      </section>

      <section
        aria-labelledby="product-heading"
        className="bg-accent text-accent-foreground"
      >
        <div className="container-tight py-20 md:py-24">
          <h2 id="product-heading" className="text-3xl md:text-5xl">
            We build our own software too
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">
            {qaPlayer}
          </p>
          <Button asChild variant="outline" size="lg" className="mt-8 text-foreground">
            <a href={SITE.qaPlayer}>
              Try QA Player <ArrowRight className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </section>

      <section
        aria-labelledby="offers-heading"
        className="container-tight py-20 md:py-28"
      >
        <h2 id="offers-heading" className="mb-10 text-3xl md:text-4xl">
          How we can help
        </h2>
        <OfferList />
      </section>

      <section
        aria-labelledby="services-heading"
        className="container-tight pb-20 md:pb-28 grid gap-10 md:grid-cols-3"
      >
        <h2 id="services-heading" className="text-3xl md:text-4xl">
          We also do
        </h2>
        <ul className="md:col-span-2 border-t border-border list-none">
          {services.map((s) => (
            <li key={s.id} className="border-b border-border">
              <Link
                href={`/services/#${s.id}`}
                className="group flex items-center justify-between gap-6 py-5"
              >
                <span>
                  <span className="block text-lg font-semibold group-hover:text-accent">
                    {s.title}
                  </span>
                  <span className="mt-1 block text-muted-foreground">
                    {s.summary}
                  </span>
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-accent"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="faq-heading"
        className="border-t border-border"
      >
        <div className="container-tight py-20 md:py-24">
          <h2 id="faq-heading" className="text-3xl md:text-4xl">
            Common questions
          </h2>
          <div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {homeFaqs.map((item) => (
              <article key={item.q}>
                <h3 className="font-semibold">{item.q}</h3>
                <p className="mt-2 text-muted-foreground leading-relaxed">
                  {item.a}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted/40 border-t border-border -mb-24">
        <div className="container-tight py-20 md:py-24">
          <h2 className="text-3xl md:text-4xl">What keeps breaking?</h2>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground leading-relaxed">
            Tell us in a sentence or two. We'll reply within one business day.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <ContactDialog trigger={<Button size="lg">Talk to Miguel</Button>} />
            <Button asChild variant="outline" size="lg">
              <Link href="/chat/">Ask our AI assistant</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
