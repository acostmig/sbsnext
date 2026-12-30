/**
 * Company facts shown on the site. The chatbot reads this file too
 * (worker/src/system-prompt.ts), so an edit here updates both.
 */
export const work = [
  {
    client: "NBA",
    result: "Test automation for iOS, Android, and web in under 5 months",
    detail:
      "Built the automated tests and the CI/CD pipeline behind the streaming apps, as the NBA moved them from contractors to its own team.",
  },
  {
    client: "biBERK (Berkshire Hathaway)",
    result: "200+ rating scenarios tested automatically",
    detail:
      "AI helped generate the test cases for an insurance rating engine that spans 20+ API calls. They went straight into the team's Azure DevOps.",
  },
  {
    client: "Hitachi Solutions",
    result: "Solution architecture for Fortune 500 clients",
    detail:
      "Led teams and designed systems for clients including John Deere and Berkshire Hathaway companies.",
  },
];

export const homeFaqs = [
  {
    q: "What does SBSNext do?",
    a: "We help teams ship software that works. We track down what's breaking, build the tests and reviews that catch problems before release, and set up analytics that show how customers use your product and which ones need attention.",
  },
  {
    q: "Can you check code that AI wrote?",
    a: "Yes. We review it, test it, and help your team set up a process that keeps up with how much of it there is.",
  },
  {
    q: "Will we have to change our tools?",
    a: "Usually not. We work with what you already have, and only suggest a change when it fixes a real problem.",
  },
  {
    q: "Who will we work with?",
    a: "Miguel Acosta-Quinones leads every project, and brings in other engineers when the work needs them. There's no account-manager layer, so you get answers from someone who has seen the code.",
  },
  {
    q: "Do you work with startups or enterprises?",
    a: "Both. If we're not the right fit, we'll say so early.",
  },
  {
    q: "Where are you based?",
    a: "New Jersey. We work remotely with clients across the United States and Canada, in English and Spanish.",
  },
];

export const qaPlayer =
  "QA Player is our testing product. It uses AI to write browser tests, runs them, and shows exactly where they fail. We deal with the same releases, bugs, and AI mistakes our clients do.";

export const principles = [
  {
    title: "No account-manager layer.",
    text: "You always deal with Miguel directly, even when other engineers join the project. Nobody junior is learning on your budget.",
  },
  {
    title: "We pick what fits.",
    text: "We'll work with the tools you already have, and only suggest a change when it fixes a real problem. If we do, we'll tell you why and what it costs you to switch.",
  },
  {
    title: "We build our own software too.",
    text: qaPlayer,
    link: { label: "Try QA Player", href: "https://qaplayer.com" },
  },
  {
    title: "We finish.",
    text: "We've seen plenty of half-delivered pilots, so we start with one real problem and see it through to production. If we're not the right fit, we'll say so early.",
  },
];
