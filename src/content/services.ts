export type ServiceItem = {
  title: string;
  text: string;
};

export type ServiceSection = {
  id: string;
  title: string;
  /** One line for the home page. */
  summary: string;
  description: string;
  serviceType: string;
  content: ServiceItem[];
};

export type Offer = {
  id: string;
  title: string;
  pitch: string;
  deliverables: string[];
};

/** The three things we lead with, in the same order as the headline text. */
export const offers: Offer[] = [
  {
    id: "support-section",
    title: "Find bugs faster",
    pitch:
      "We trace a problem through your code, data, and logs until we can explain it, then we fix the cause. We can also set up AI so your own team can investigate the same way.",
    deliverables: [
      "The cause, explained in plain English",
      "A fix, and a test so it stays fixed",
      "A debugging workflow your team can run",
      "Ongoing production support if you need it",
    ],
  },
  {
    id: "test-section",
    title: "Catch problems before release",
    pitch:
      "We build the tests and code reviews that stop bad changes from reaching your customers, including the ones AI wrote.",
    deliverables: [
      "Automated tests for your key user journeys",
      "Senior review of AI-written code",
      "Load tests that find your limit and what's causing it",
      "Repairs for test suites nobody trusts",
    ],
  },
  {
    id: "data-section",
    title: "See what's really happening",
    pitch:
      "We set up analytics and monitoring that show what's failing, what's slow, and what your customers actually use.",
    deliverables: [
      "How customers actually use your product",
      "Feedback on your AI's answers, tracked over time",
      "A health score for each customer account, so you see who's at risk",
      "Alerts when something breaks",
    ],
  },
];

/** Everything else, listed under "We also do". */
export const services: ServiceSection[] = [
  {
    id: "analytics-section",
    title: "Customer Analytics",
    summary: "Know who's getting value, and who's about to leave.",
    description:
      "We build the tracking that shows how customers use your product, what they think of it, and which accounts need attention.",
    serviceType: "Customer and Product Analytics",
    content: [
      {
        title: "Behavior tracking",
        text: "Which features people use, where they give up, and what changed after your last release.",
      },
      {
        title: "Feedback on your AI",
        text: "Customers rate an answer right where they read it. You see which ones fail and what to fix first.",
      },
      {
        title: "Account health scores",
        text: "One score per customer, built from how they use the product and what they tell you, so your team can step in before they leave.",
      },
      {
        title: "Reports and alerts",
        text: "The numbers your team needs each week, checked for errors, and a message when one moves the wrong way.",
      },
    ],
  },
  {
    id: "dev-section",
    title: "Software & Internal Tools",
    summary: "Replace the spreadsheet everyone is afraid to touch.",
    description:
      "We build tools for your own team and products for your customers.",
    serviceType: "Custom Software Development",
    content: [
      {
        title: "Internal tools",
        text: "Software that fits the way your team already works. Routine jobs take minutes, and nobody has to wait for an engineer.",
      },
      {
        title: "Web apps and APIs",
        text: "Customer-facing products and the systems behind them, built to be easy to change later.",
      },
      {
        title: "Code you can keep",
        text: "You own the code, and it comes with tests and documentation. Your team can maintain it without us.",
      },
    ],
  },
  {
    id: "ai-section",
    title: "Custom AI",
    summary: "Assistants and agents built for one job.",
    description:
      "AI built for your staff or your product. If you don't need AI, we'll tell you.",
    serviceType: "Artificial Intelligence Engineering",
    content: [
      {
        title: "Assistants",
        text: "They search your documents, tickets, and databases. Every answer links to its source, so people can check it.",
      },
      {
        title: "Agents",
        text: "They work through a multi-step job in the systems you already use, and stop for a person's approval where you want one.",
      },
      {
        title: "AI for your engineers",
        text: "We set up the AI coding tools you already pay for to follow your codebase and your standards, then train your team.",
      },
      {
        title: "AI quality evaluation",
        text: "We test how often your AI gets it right and show you where it fails, so you know whether it's ready to launch.",
      },
    ],
  },
  {
    id: "cloud-section",
    title: "Cloud & DevOps",
    summary: "Make releases boring.",
    description:
      "We set up your cloud and automate your releases, so shipping a change is no longer an event.",
    serviceType: "Cloud and DevOps Engineering",
    content: [
      {
        title: "Delivery pipelines",
        text: "Every change is built, tested, and released the same way, with no manual steps to forget.",
      },
      {
        title: "Cloud environments",
        text: "Setups that fit your budget and compliance rules. They're defined in code, so you can see what changed and when.",
      },
    ],
  },
  {
    id: "delivery-section",
    title: "Technical Writing & Coordination",
    summary: "Keep everyone on the same page.",
    description:
      "Projects stall when people can't follow what's going on. We explain it clearly and keep the work moving.",
    serviceType: "Technical Writing and Project Coordination",
    content: [
      {
        title: "Technical writing",
        text: "Documentation written by engineers who understand the system, in language your customers can follow.",
      },
      {
        title: "Project coordination",
        text: "An engineer runs the project, so your technical questions get answered on the spot.",
      },
    ],
  },
];

export const tools =
  "Playwright, .NET, AWS, and Azure";

export const otherClients =
  "Medical Mutual of Ohio, Centric Consulting, and Gemini";
