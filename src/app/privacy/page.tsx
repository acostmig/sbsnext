import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/utils";

export const metadata = buildMetadata({
  title: "Privacy at SBSNext",
  description:
    "What sbsnext.com collects when you chat with our assistant or contact us, who handles it, and how to have it deleted.",
  path: "/privacy/",
});

const sections = [
  {
    title: "When you chat with our AI assistant",
    body: [
      "We save the conversation so we can see what people need and correct wrong answers. That includes anything you type, so please don't share passwords or confidential details.",
      "Each chat is deleted automatically 90 days after its last message. Once a week we also email ourselves a summary of what people asked, with email addresses and phone numbers removed.",
      "If you ask the assistant to put you in touch with us, it emails us your contact details and a short description of the problem.",
    ],
  },
  {
    title: "How we link your chats",
    body: [
      "The first time you chat or send us a message, we save a random ID in your browser. It tells us which chats came from the same browser. It isn't created if you only read the site, and we don't use it for ads.",
      "If you then contact us, through the assistant or the contact form, we link your chats from that browser to you, so we know what you've already asked. The email we get shows when each of your recent chats took place and how it started.",
      "Clearing this site's data in your browser removes the ID. Your next chat gets a new one.",
    ],
  },
  {
    title: "When you send us a message",
    body: [
      "The contact form emails us what you enter: your name, email, message, and your phone number and company if you add them. We use it to reply to you, and it stays in our email like any other message.",
    ],
  },
  {
    title: "When you visit the site",
    body: [
      "We use Google Ads to see whether our ads lead to people contacting us. Google may set cookies and receive details such as your IP address and the page you're on. You can block those cookies in your browser and still use the whole site.",
      "The companies that run our site and assistant also log technical details, such as IP addresses, to keep them secure and working.",
    ],
  },
  {
    title: "Who else handles it",
    body: [
      "OpenAI writes the assistant's answers and our weekly summary, and Cloudflare's AI steps in for the answers when OpenAI is unavailable. Cloudflare also stores the chats. Resend delivers our email, and GitHub hosts the site. We don't sell your information.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <article className="container-tight py-20 md:py-28">
      <div className="max-w-2xl">
        <h1 className="text-4xl md:text-5xl">Privacy</h1>
        <p className="mt-5 text-lg text-muted-foreground leading-relaxed">
          What we collect on this site, why, and how to have it deleted.
        </p>
        {sections.map((s) => (
          <section key={s.title} className="mt-12">
            <h2 className="text-2xl">{s.title}</h2>
            {s.body.map((text) => (
              <p key={text} className="mt-4 text-muted-foreground leading-relaxed">
                {text}
              </p>
            ))}
          </section>
        ))}
        <section className="mt-12">
          <h2 className="text-2xl">Seeing or deleting your information</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            Email{" "}
            <a href={`mailto:${SITE.email}`} className="underline hover:text-foreground">
              {SITE.email}
            </a>
            . If you never gave us your contact details, tell us roughly when you
            chatted and what it was about, so we can find it.
          </p>
        </section>
        <p className="mt-12 text-sm text-muted-foreground">
          {SITE.legal}, New Jersey. Last updated December 29, 2026.
        </p>
      </div>
    </article>
  );
}
