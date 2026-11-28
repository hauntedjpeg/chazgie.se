export const site = {
  name: "Chaz Giese",
  title: "Chaz Giese — Product designer",
  tagline:
    "Product designer practicing design & development for interactive mediums.",
  description:
    "Portfolio of Chaz Giese, a product designer in Brooklyn, NY, working across product design, design systems and front-end.",
  location: "Brooklyn, NY",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://chazgie.se").replace(
    /\/$/,
    ""
  ),
  email: "chazgiese@gmail.com",
  socials: [
    { label: "GitHub", href: "https://github.com/hauntedjpeg" },
    { label: "Dribbble", href: "https://dribbble.com/chazgiese" },
  ],
  nav: [
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
  ],
  bio: [
    "I'm a product designer who works close to the code. I design interfaces, build the systems behind them, and ship the front-end when it helps the work move faster.",
    "Lately that has meant design systems, component libraries and icon sets, and the tools that keep design and engineering in sync.",
  ],
  experience: [
    {
      role: "Product Designer",
      company: "Placeholder Co.",
      period: "2022 — Present",
      summary: "Design systems and core product surfaces.",
    },
    {
      role: "Senior Designer",
      company: "Example Studio",
      period: "2018 — 2022",
      summary: "Product and brand work for early-stage teams.",
    },
    {
      role: "Designer & Developer",
      company: "Independent",
      period: "2014 — 2018",
      summary: "Websites, prototypes and interactive experiments.",
    },
  ],
} as const

export type Site = typeof site
