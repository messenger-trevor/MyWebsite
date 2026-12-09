// Site-wide content. Project content lives in src/content/projects/.
export const site = {
  name: "Trevor Messenger",
  title: "Trevor Messenger",
  description:
    "Trevor Messenger is a technical project manager who bridges clients and engineering teams.",
  github: "https://github.com/messenger-trevor",
  linkedin: "https://www.linkedin.com/in/trevor-messenger/",
  status: "OPEN TO OFFERS",
  location: "REMOTE",
  /** Total save slots on the memory card. */
  memoryBlocks: 12,
  /** Work grid shows empty slots until this many cards are filled. */
  workSlots: 4,
  /**
   * Where the contact form posts. Left empty until the form backend moves off
   * AWS (phase 2). While empty, the JS flow shows the sent state without
   * sending anything and logs a warning in the console.
   */
  formEndpoint: "",
};

export type NavId = "home" | "work" | "about" | "contact";

export const nav: { id: NavId; label: string; href: string }[] = [
  { id: "home", label: "Index", href: "/" },
  { id: "work", label: "Work", href: "/work" },
  { id: "about", label: "About", href: "/about" },
  { id: "contact", label: "Contact", href: "/contact" },
];

export const about = {
  heading: ["A talented", "yapper."],
  paragraphs: [
    "I started my career as a software engineer, but along the way my manager was struggling to fill a specific role and pulled me aside. He told me he was having a hard time finding someone with technical knowledge who also presents well to clients, and that I was, in his words, \u201ca talented yapper.\u201d He was right, though he was quoting my own words from my interview years earlier.",
    "I stepped into that role, and today I\u2019m a technical project manager who wears many hats, Scrum Master among them. I run project intake for several engineering teams, turn what clients need into requirements the team can build, and help guide everyone toward solutions that are solidly feasible. I pride myself on not being a neutral go-between, but an ally to both sides.",
  ],
  specs: [
    { label: "ROLE", value: "TECH PM" },
    { label: "FOCUS", value: "LEADERSHIP" },
    { label: "BACKGROUND", value: "SOFTWARE ENGINEER" },
    { label: "LOCATION", value: "REMOTE" },
    { label: "STATUS", value: "OPEN TO OFFERS" },
  ],
  toolkit: [
    "Agile / Scrum",
    "Requirements gathering",
    "Azure DevOps",
    "ClickUp",
    "Smartsheet",
    "C# / .NET",
    "SQL",
    "CI/CD",
    "Azure",
    "Agentic AI (Claude, Cursor)",
  ],
};
