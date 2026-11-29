/**
 * Everything written on the page lives here.
 * Swap this sample profile for the real person and the whole site updates.
 */

export const profile = {
  firstName: "Mira",
  lastName: "Sloane",
  initials: "MS",
  role: "Software engineer",
  intro:
    "I build interfaces that feel alive, and the systems underneath that keep them that way.",
  availability: "Open to new projects from January",
  email: "hello@example.com",
  links: [
    { label: "GitHub", href: "https://github.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
  ],
  demoNote:
    "Sample portfolio. Mira Sloane, her employers, projects and figures are invented for demonstration.",
};

export type ShapeId = "interfaces" | "systems" | "intelligence";

export const disciplines: { id: ShapeId; name: string; blurb: string }[] = [
  {
    id: "interfaces",
    name: "Interfaces",
    blurb: "Design systems, motion and accessibility in React and TypeScript.",
  },
  {
    id: "systems",
    name: "Systems",
    blurb: "Real-time services and event pipelines that stay calm under load.",
  },
  {
    id: "intelligence",
    name: "Intelligence",
    blurb: "Machine learning features that run quickly and explain themselves.",
  },
];

/** Strings are plain text. Objects become pressable phrases with a note. */
const statement: (string | { term: string; note: string; project?: ProjectId })[] = [
  "For six years I have worked where design meets infrastructure. I like the problems that need both: a ",
  {
    term: "cursor",
    note: "Speed is a design decision. Your own move is drawn instantly and agreed with the server afterwards.",
  },
  " that moves smoothly because the ",
  {
    term: "sync engine",
    note: "Two people can edit the same shape while offline and still end up with the same board.",
    project: "lumen",
  },
  " is right, a ",
  {
    term: "dashboard",
    note: "If an on-call engineer has to study a legend to find the fault, the screen has failed.",
    project: "tidepool",
  },
  " that is readable because the ",
  {
    term: "data model",
    note: "Names and relationships that match reality save more time than any clever query.",
  },
  " is honest.",
];

export const about: {
  statement: typeof statement;
  utcOffset: number;
  now: { label: string; value: string; clock?: boolean }[];
} = {
  statement,
  utcOffset: 5,
  now: [
    { label: "Building", value: "A local-first sync layer for creative tools" },
    { label: "Learning", value: "WebGPU compute shaders" },
    { label: "Giving back", value: "Mentoring early-career women in tech" },
    { label: "Based", value: "Remote, working from UTC+5", clock: true },
  ],
};

export type ProjectId = "lumen" | "tidepool" | "murmur" | "prism";

export type Project = {
  id: ProjectId;
  name: string;
  kind: string;
  summary: string;
  role: string;
  result: string;
  tools: string[];
  hint: string;
  study: {
    problem: string;
    approach: string[];
    metric: string;
    before: { value: number; label: string };
    after: { value: number; label: string };
  };
};

export const projects: Project[] = [
  {
    id: "lumen",
    name: "Lumen",
    kind: "Multiplayer whiteboard",
    summary:
      "A shared canvas where a whole team can sketch at once, even on patchy connections. Edits merge without conflicts and replay when you reconnect.",
    role: "Lead engineer for the sync engine and canvas renderer",
    result: "Median sync delay cut from 340 ms to 60 ms",
    tools: ["TypeScript", "CRDTs", "WebSockets", "Canvas"],
    hint: "Drag any note around the board.",
    study: {
      problem: "Teams lost work whenever two people moved the same shape, or someone’s train went into a tunnel.",
      approach: [
        "Replaced last-write-wins saving with conflict-free data types.",
        "Drew local edits immediately and queued them while offline.",
        "Redrew only the regions of the canvas that had changed.",
      ],
      metric: "Median sync delay",
      before: { value: 340, label: "340 ms" },
      after: { value: 60, label: "60 ms" },
    },
  },
  {
    id: "tidepool",
    name: "Tidepool",
    kind: "Event pipeline monitor",
    summary:
      "A live map of how events travel between services, so on-call engineers can see where traffic is stuck before customers notice.",
    role: "Built the stream processor and the topology view",
    result: "Time to find a failing service down from 25 minutes to 4",
    tools: ["Go", "Kafka", "ClickHouse", "Kubernetes"],
    hint: "Take a region offline and watch traffic reroute.",
    study: {
      problem: "When events backed up, engineers opened a dozen dashboards to work out which service was to blame.",
      approach: [
        "Traced every event from ingest to storage.",
        "Aggregated the stream every few seconds instead of every few minutes.",
        "Drew the services as one live map that highlights the slow link.",
      ],
      metric: "Time to find a failing service",
      before: { value: 25, label: "25 minutes" },
      after: { value: 4, label: "4 minutes" },
    },
  },
  {
    id: "murmur",
    name: "Murmur",
    kind: "On-device live captions",
    summary:
      "Captions for calls and lectures that run entirely on the listener's device, so private conversations never leave it.",
    role: "Model optimisation and the caption interface",
    result: "Speech model shrunk to 38 MB with usable accuracy",
    tools: ["Python", "ONNX", "WebAssembly", "Web Audio"],
    hint: "Pause the stream or enlarge the captions.",
    study: {
      problem: "Caption tools sent private audio to a server and failed on weak connections.",
      approach: [
        "Quantised and pruned the speech model.",
        "Ran inference in a background worker with WebAssembly.",
        "Tested caption timing and sizing with hard-of-hearing students.",
      ],
      metric: "Model download size",
      before: { value: 290, label: "290 MB" },
      after: { value: 38, label: "38 MB" },
    },
  },
  {
    id: "prism",
    name: "Prism",
    kind: "Open-source design system",
    summary:
      "Accessible components that take a single brand colour and derive a complete theme, with contrast kept readable along the way.",
    role: "Creator and maintainer",
    result: "Adopted by 14 product teams in its first year",
    tools: ["React", "TypeScript", "Design tokens", "Storybook"],
    hint: "Move the sliders to re-theme the components.",
    study: {
      problem: "Every new product restyled the same components by hand, and contrast bugs crept back each time.",
      approach: [
        "Derived full colour scales from a single brand value.",
        "Checked contrast automatically on every change.",
        "Documented each component with keyboard and screen reader behaviour.",
      ],
      metric: "Time to theme a new product",
      before: { value: 10, label: "10 days" },
      after: { value: 1, label: "1 day" },
    },
  },
];

export const layers: {
  id: string;
  name: string;
  summary: string;
  tools: string[];
  usedIn: ProjectId[];
}[] = [
  {
    id: "interface",
    name: "Interface",
    summary: "What people see and touch. Fast, accessible and pleasant to use.",
    tools: ["React", "Next.js", "TypeScript", "CSS", "Canvas and WebGL", "Web Audio"],
    usedIn: ["lumen", "murmur", "prism"],
  },
  {
    id: "services",
    name: "Services",
    summary: "APIs and real-time transport that connect people to their data.",
    tools: ["Node.js", "Go", "GraphQL", "gRPC", "WebSockets"],
    usedIn: ["lumen", "tidepool"],
  },
  {
    id: "data",
    name: "Data and models",
    summary: "Storage, streams and the models that learn from them.",
    tools: ["PostgreSQL", "Redis", "Kafka", "ClickHouse", "Python", "ONNX"],
    usedIn: ["tidepool", "murmur"],
  },
  {
    id: "platform",
    name: "Platform",
    summary: "The ground everything stands on: delivery, monitoring and recovery.",
    tools: ["AWS", "Vercel", "Docker", "Kubernetes", "Terraform", "OpenTelemetry"],
    usedIn: ["tidepool", "prism"],
  },
];

/** Newest first, like `git log`. `lane: "side"` draws the entry on a branch. */
export const journey: {
  when: string;
  title: string;
  place: string;
  detail: string;
  lane: "main" | "side";
  hash: string;
  added: string[];
  removed: string[];
}[] = [
  {
    when: "2024 to now",
    title: "Senior software engineer",
    hash: "a3f9c1e",
    added: ["Technical leadership", "Sync architecture", "Hiring interviews"],
    removed: ["Solo heroics"],
    place: "Northlight Labs",
    detail: "Leading the real-time collaboration team of five engineers.",
    lane: "main",
  },
  {
    when: "2024",
    title: "Released Prism as open source",
    hash: "7bd20aa",
    added: ["Public documentation", "Community reviews", "Release discipline"],
    removed: ["One-off component copies"],
    place: "Side branch",
    detail: "Turned an internal component kit into a public design system.",
    lane: "side",
  },
  {
    when: "2022 to 2024",
    title: "Software engineer",
    hash: "5e81f4b",
    added: ["Go services", "Kafka pipelines", "On-call practice"],
    removed: ["Polling every ten seconds"],
    place: "Kitefield",
    detail: "Moved a polling dashboard to an event-driven pipeline.",
    lane: "main",
  },
  {
    when: "2022",
    title: "Started mentoring",
    hash: "c09d5f2",
    added: ["Weekly code reviews", "Mock interviews"],
    removed: ["Keeping notes to myself"],
    place: "Side branch",
    detail: "Weekly code reviews and interview practice for new developers.",
    lane: "side",
  },
  {
    when: "2020 to 2022",
    title: "Frontend developer",
    hash: "2a6e9d7",
    added: ["React and TypeScript", "Client workshops", "Performance budgets"],
    removed: ["Guessing what users need"],
    place: "Paperboat Studio",
    detail: "Shipped marketing sites and web apps for a dozen clients.",
    lane: "main",
  },
  {
    when: "2016 to 2020",
    title: "BSc in Computer Science",
    hash: "0000001",
    added: ["Algorithms", "Accessibility research", "First shipped project"],
    removed: [],
    place: "University",
    detail: "Final-year project on captioning for hard-of-hearing students.",
    lane: "main",
  },
];

export const sections = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "stack", label: "Stack" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
];

export const briefOptions = {
  needs: ["Web app", "Portfolio or website", "Performance rescue", "Mentoring or a talk"],
  timing: ["This month", "In one to three months", "Just exploring"],
};

/** Things a visitor can discover. Each one reports itself when it happens. */
export const quests = [
  { id: "pulse", title: "Shockwave", hint: "Tap the big sculpture at the top." },
  { id: "sticker", title: "Sticker flinger", hint: "Throw one of the stickers." },
  { id: "mood", title: "Mood swing", hint: "Pick new colours from the palette button." },
  { id: "terminal", title: "Command line", hint: "Run any command in the terminal." },
  { id: "case", title: "Deep dive", hint: "Open a project case study." },
  { id: "bubble", title: "Gravity tester", hint: "Fling a skill bubble in the stack." },
  { id: "commit", title: "Time traveller", hint: "Open a commit in the journey." },
  { id: "bugs", title: "Exterminator", hint: "Squash 8 bugs in one round." },
] as const;

export type QuestId = (typeof quests)[number]["id"];

export const stickers = [
  { text: "works on my machine", tone: "violet", shape: "tag" },
  { text: "ships on Fridays", tone: "orchid", shape: "tag" },
  { text: "a11y first", tone: "aqua", shape: "round" },
  { text: "tea, then deploy", tone: "violet", shape: "burst" },
] as const;
