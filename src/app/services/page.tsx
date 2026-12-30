import Script from "next/script";
import { ContactDialog } from "@/components/contact-dialog";
import { OfferList } from "@/components/offer-list";
import { Button } from "@/components/ui/button";
import { offers, services, tools } from "@/content/services";
import {
  breadcrumbSchema,
  buildMetadata,
  jsonLdScript,
  serviceSchema,
} from "@/lib/seo";
import { cn, SITE } from "@/lib/utils";

export const metadata = buildMetadata({
  title: "Services: Debugging, Testing, Code Review & Analytics",
  description:
    "Find bugs faster, catch problems before release, and see what's happening in production. Debugging, automated testing, code review, analytics, internal tools, and custom AI.",
  path: "/services/",
  keywords: SITE.keywords,
});

export default function ServicesPage() {
  const serviceJsonLd = [
    ...offers.map((o) => ({ ...o, description: o.pitch, serviceType: o.title })),
    ...services,
  ].map((s) => ({
    id: s.id,
    schema: serviceSchema({
      name: s.title,
      description: s.description,
      path: `/services/#${s.id}`,
      serviceType: s.serviceType,
    }),
  }));

  return (
    <>
      <Script
        id="ld-services-breadcrumb"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={jsonLdScript(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services/" },
          ]),
        )}
      />
      {serviceJsonLd.map(({ id, schema }) => (
        <Script
          key={id}
          id={`ld-service-${id}`}
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={jsonLdScript(schema)}
        />
      ))}

      <section className="hero-gradient border-b border-border">
        <div className="container-tight py-20 md:py-28">
          <div className="max-w-3xl">
            
            <h1 className="mt-2 text-4xl md:text-5xl font-semibold tracking-tight">
              Services
            </h1>
            <p className="mt-5 text-lg text-muted-foreground leading-relaxed">
              Hire us for one project or for ongoing support. We work with{" "}
              {tools}.
            </p>
            <nav aria-label="Services" className="mt-8 flex flex-wrap gap-2">
              {[...offers, ...services].map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="rounded-full border border-border bg-background px-4 py-1.5 text-sm hover:border-foreground/30 transition"
                >
                  {s.title}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="offers-heading"
        className="container-tight py-16 md:py-20"
      >
        <h2 id="offers-heading" className="mb-10 text-3xl md:text-4xl">
          Better software, start to finish
        </h2>
        <OfferList />
      </section>

      {services.map((section, i) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-heading`}
          className={cn(
            "scroll-mt-16",
            i % 2 === 0 && "bg-muted/40 border-y border-border",
          )}
        >
          <div className="container-tight py-16 md:py-20">
            <div className="max-w-2xl">
              <h2
                id={`${section.id}-heading`}
                className="text-3xl md:text-4xl"
              >
                {section.title}
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                {section.description}
              </p>
            </div>
            <div className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
              {section.content.map((item) => (
                <article key={item.title}>
                  <h3 className="font-semibold text-lg">{item.title}</h3>
                  <p className="mt-2 text-muted-foreground leading-relaxed">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="container-tight py-20 md:py-28">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl">What keeps breaking?</h2>
          <p className="mt-4 text-muted-foreground">
            Tell us in a sentence or two. We'll reply within one business day.
          </p>
          <div className="mt-8">
            <ContactDialog
              trigger={<Button size="lg">Send us a message</Button>}
            />
          </div>
        </div>
      </section>
    </>
  );
}
