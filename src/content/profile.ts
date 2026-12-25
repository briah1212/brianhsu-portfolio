// Every fact about Brian, for the website, the Mac and the chatbot. Every claim
// has to match his current resume.

export const PROFILE = {
  name: "Brian Hsu",
  role: "Data engineer",
  location: "New York",
  /** Home, under the name. */
  intro:
    "I love building software and creating solutions for people, and lately I've been loving AI and building agentic systems. I'm always learning new technology and exploring different topics.",
  /** Home, the short About. */
  blurb:
    "I studied Computer Science and Cognitive Science at the University of Michigan. I'm an associate data engineer at Evolution IQ, and I build apps, video pipelines and agent workflows on the side.",
  /** The About page. */
  about: {
    lead: "I'm Brian, currently a data engineer at Evolution IQ in New York City.",
    story:
      "I love building things and creating software that makes my life easier and helps other people solve their problems. I've worked in a bunch of different fields: scientific labs, systems administration, software engineering and now data engineering. Right now I'm learning agentic systems. Hit me up if you have anything cool, or if you'd just like to talk!",
  },
  education: {
    studied: "Computer Science and Cognitive Science",
    school: "University of Michigan, Ann Arbor",
    degree:
      "B.S. in Computer Science and Cognitive Science (double major), Computation and Cognition track. GPA 3.9.",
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
    detail:
      "Evolution IQ makes AI for insurance companies. It reads through disability and medical claims, and guides the people handling them on what to look at next. I build and maintain data pipelines, and work on the AI systems behind that guidance.",
  },
  {
    role: "High Performance Computing Fellow",
    org: "Los Alamos National Laboratory",
    period: "May 2026 to Aug 2026",
    detail:
      "Built an HPC cluster from scratch with two teammates, then used it to evaluate NVIDIA Skyway gateways and test 400 Gb/s networking. I also got to learn how supercomputers run scientific computing, like physics simulations, at a national lab.",
  },
  {
    role: "Research Assistant",
    org: "University of Michigan",
    period: "2023 to May 2026",
    detail:
      "Worked in two labs. In the Leventhal Lab I tracked how rats reach for food, first in real time and then in 3D, to compare it with dopamine. In the Polk Lab I cleaned and analyzed brain scans to see how the signal changes as people get older.",
  },
  {
    role: "Computer Consultant",
    org: "University of Michigan, Student Life",
    period: "Jan 2025 to May 2026",
    detail:
      "Basically, I fixed TVs on campus. I learned how to diagnose and troubleshoot all kinds of devices, and worked with the school to install new systems.",
  },
  {
    role: "Business Consultant",
    org: "Wootera, Prague",
    period: "Aug 2025 to Dec 2025",
    detail:
      "A lot of business buzzwords: market research, evaluation, and surveys to measure feasibility. We put it all together in a business packet for the company, and built the prototype too.",
  },
  {
    role: "Scientific Computing Engineer Intern",
    org: "Memorial Sloan Kettering Cancer Center",
    period: "Jun 2025 to Sep 2025",
    detail:
      "Shipped a new Open OnDemand dashboard for their HPC cluster, IRIS, and new-user support tickets fell 16%. I also learned how new labs get onboarded: figuring out what compute they need, and how to schedule their jobs.",
  },
  {
    role: "Data and Community Intern",
    org: "Lyft",
    period: "Jun 2024 to Aug 2024",
    detail:
      "Talked to people around the city about the Citi Bike program. I also mapped neighborhood and transit data across New York City to assess where bike share could expand, and presented what I found.",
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
