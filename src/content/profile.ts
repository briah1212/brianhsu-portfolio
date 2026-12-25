// Every fact about Brian, for the website, the Mac and the chatbot. Every claim
// has to match his current resume.

export const PROFILE = {
  name: "Brian Hsu",
  role: "Data engineer",
  location: "New York",
  /** Home, under the name. */
  intro:
    "I work on data pipelines now. Before that I built high-performance computing systems at Los Alamos National Laboratory and Memorial Sloan Kettering.",
  /** Home, the short About. */
  blurb:
    "I studied Computer Science and Cognitive Science at the University of Michigan. I'm an associate data engineer at Evolution IQ, and I build apps, video pipelines and agent workflows on the side.",
  /** The About page. */
  about: {
    lead: "I'm Brian, a data engineer in New York. I studied Computer Science and Cognitive Science at the University of Michigan.",
    story:
      "I got into CS because I wanted to make my life easier. As a kid I modded Android games so one of my brothers could win. Now I work on data pipelines, and on my own time I build apps and an AI video pipeline, and test a lot of new AI tools.",
  },
  education: {
    studied: "Computer Science and Cognitive Science",
    school: "University of Michigan, Ann Arbor",
    degree:
      "B.S. in Computer Science and Cognitive Science (double major), Computation and Cognition track.",
  },
} as const;

export const CONTACT = {
  email: "hsubrian1212@gmail.com",
  linkedin: {
    handle: "brianhsuu",
    url: "https://www.linkedin.com/in/brianhsuu",
  },
  github: { handle: "briah1212", url: "https://github.com/briah1212" },
  resume: "/Resume.pdf",
} as const;

/** Newest first. */
export const EXPERIENCES = [
  {
    role: "Associate Data Engineer",
    org: "Evolution IQ",
    period: "Oct 2026 to now",
    detail: "I build and maintain data pipelines.",
  },
  {
    role: "High Performance Computing Fellow",
    org: "Los Alamos National Laboratory",
    period: "May 2026 to Aug 2026",
    detail:
      "Built an HPC cluster from racked hardware with two teammates, then used it as the testbed for evaluating NVIDIA Skyway gateways.",
  },
  {
    role: "Scientific Computing Engineer Intern",
    org: "Memorial Sloan Kettering Cancer Center",
    period: "Jun 2025 to Sep 2025",
    detail:
      "Shipped a new Open OnDemand dashboard for the HPC cluster. New-user support tickets fell 16%.",
  },
  {
    role: "Data and Community Intern",
    org: "Lyft",
    period: "Jun 2024 to Aug 2024",
    detail:
      "Mapped neighborhood and transit data across New York City to assess where bike share could expand.",
  },
] as const;

/** The About window on the Mac. */
export const PROFILE_CARD = [
  { label: "Work", value: `${EXPERIENCES[0].role}, ${EXPERIENCES[0].org}` },
  { label: "School", value: "University of Michigan" },
  { label: "Studied", value: PROFILE.education.studied },
  { label: "Based in", value: PROFILE.location },
] as const;

export const SKILLS = [
  "Python",
  "C/C++",
  "Linux",
  "AWS",
  "Docker",
  "SLURM",
  "React",
  "PyTorch",
] as const;

export const FOCUS_AREAS = [
  "HPC & Supercomputing",
  "Distributed Systems",
  "Scientific Computing",
  "Systems Programming",
  "Machine Learning",
  "Cognitive Science",
] as const;
