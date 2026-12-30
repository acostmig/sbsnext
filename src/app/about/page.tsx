import Script from "next/script";
import { Github, Linkedin, Mail, Phone } from "lucide-react";
import { ContactDialog } from "@/components/contact-dialog";
import { Button } from "@/components/ui/button";
import { principles } from "@/content/company";
import {
  breadcrumbSchema,
  buildMetadata,
  jsonLdScript,
  personSchema,
} from "@/lib/seo";
import { SITE } from "@/lib/utils";

export const metadata = buildMetadata({
  title: "About Miguel Acosta-Quinones and SBSNext",
  description:
    "SBSNext is a small engineering firm led by Miguel Acosta-Quinones, who built the test systems behind NBA streaming and Berkshire Hathaway's biBERK.",
  path: "/about/",
  keywords: [
    "Miguel Acosta-Quinones",
    "SBSNext founder",
    "Senior software engineer",
    "AI engineering consulting",
    "Test automation architect",
    "Software quality consulting",
  ],
});

export default function AboutPage() {
  return (
    <>
      <Script
        id="ld-about-breadcrumb"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={jsonLdScript(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About", path: "/about/" },
          ]),
        )}
      />
      <Script
        id="ld-about-person"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={jsonLdScript(personSchema())}
      />
      <section className="hero-gradient border-b border-border">
        <div className="container-tight py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="text-sm font-medium text-accent">About</div>
            <h1 className="mt-2 text-4xl md:text-5xl font-semibold tracking-tight">
              We're the engineers you'd hire
              <br />
              <span className="text-muted-foreground">if you could find us.</span>
            </h1>
            <p className="mt-5 text-lg text-muted-foreground leading-relaxed">
              SBSNext is a small engineering firm founded by Miguel
              Acosta-Quinones — the person teams call when releases keep breaking or
              an AI project has stalled. Miguel leads every project, and brings in
              other engineers when the work needs them.
            </p>
          </div>
        </div>
      </section>

      <section className="container-tight py-16 md:py-20 grid gap-12 md:grid-cols-5">
        <div className="md:col-span-3 prose-custom">
          <h2 className="text-2xl mb-4">How we work</h2>
          {principles.map((p) => (
            <p key={p.title} className="mt-4">
              <strong>{p.title}</strong> {p.text}
              {p.link && (
                <>
                  {" "}
                  <a href={p.link.href} className="underline">
                    {p.link.label}
                  </a>
                  .
                </>
              )}
            </p>
          ))}
        </div>

        <aside className="md:col-span-2">
          <div className="rounded-lg border border-border p-6">
            <div className="text-sm font-semibold">Track record</div>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li>
                <strong className="text-foreground">NBA</strong> — Test automation and CI/CD for the
                iOS, Android, and web streaming apps, built in under 5 months.
              </li>
              <li>
                <strong className="text-foreground">biBERK (Berkshire Hathaway)</strong>{" "}
                — Automated 200+ rating scenarios across 20+ API calls, with
                AI helping generate the test cases.
              </li>
              <li>
                <strong className="text-foreground">Hitachi Solutions</strong>{" "}
                — Architected solutions for Fortune 500 clients including John
                Deere and Berkshire Hathaway companies.
              </li>
              <li>
                <strong className="text-foreground">Medical Mutual of Ohio, Centric Consulting, Gemini</strong>{" "}
                — Quality engineering and delivery leadership at scale.
              </li>
            </ul>
          </div>
        </aside>
      </section>

      <section className="container-tight pb-20">
        <div className="rounded-xl border border-border bg-muted/40 p-8 md:p-12">
          <h2 className="text-2xl md:text-3xl">Get in touch</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <a href={`mailto:${SITE.email}`} className="flex items-center gap-3 text-sm hover:text-accent">
              <Mail className="h-4 w-4" /> {SITE.email}
            </a>
            <a href={SITE.phoneHref} className="flex items-center gap-3 text-sm hover:text-accent">
              <Phone className="h-4 w-4" /> {SITE.phone}
            </a>
            <a href={SITE.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm hover:text-accent">
              <Linkedin className="h-4 w-4" /> LinkedIn
            </a>
            <a href={SITE.github} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm hover:text-accent">
              <Github className="h-4 w-4" /> GitHub
            </a>
          </div>
          <div className="mt-8">
            <ContactDialog trigger={<Button size="lg">Send us a message</Button>} />
          </div>
        </div>
      </section>
    </>
  );
}
