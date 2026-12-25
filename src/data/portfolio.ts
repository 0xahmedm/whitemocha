export type SectionId = "projects" | "skills" | "experience" | "contact";

export const profile = {
  name: "Ahmed Mahmoud",
  title: "Game Developer",
  summary:
    "Junior Game Developer with hands-on experience in Unity and C#, and a background in Computer Science. Experienced in developing gameplay systems, implementing game mechanics, and collaborating on game development projects.",
  location: "New Cairo, Cairo, Egypt",
  email: "ahmedmahmoud15520034@gmail.com",
  socials: [
    { label: "LinkedIn", handle: "xahmedm", href: "https://linkedin.com/in/xahmedm" },
    { label: "GitHub", handle: "0xahmedm", href: "https://github.com/0xahmedm" },
    { label: "itch.io", handle: "xahmedm", href: "https://xahmedm.itch.io/" },
  ],
  languages: [
    { name: "Arabic", level: "Native" },
    { name: "English", level: "Proficient" },
  ],
};

export const sections: Record<
  SectionId,
  { label: string; hint: string; color: string; position: [number, number, number] }
> = {
  projects: { label: "PROJECTS", hint: "8 of them", color: "#e5533d", position: [-12.5, 0, 6] },
  experience: {
    label: "EXPERIENCE",
    hint: "the real kind",
    color: "#2f7fd6",
    position: [-6.2, 0, 3],
  },
  skills: { label: "SKILLS", hint: "no skill tree", color: "#1f9d6b", position: [6.2, 0, 3] },
  contact: { label: "CONTACT", hint: "please do", color: "#8a4fd0", position: [10.2, 0, 5.1] },
};

export const sectionIds = Object.keys(sections) as SectionId[];

export type ProjectId =
  "salvage" | "taxi" | "escctrl" | "range" | "haven" | "tilt" | "eyedentify" | "duck";

export type Project = {
  id: ProjectId;
  name: string;
  category: string;
  tech: string[];
  points: string[];
  /** Joke shown in the game only, never on the /cv page. */
  quip: string;
  github?: string;
  play?: string;
  images?: { src: string; alt: string }[];
};

// To add your own screenshots: put files in /public/projects and list them in `images`,
// e.g. images: [{ src: "projects/haven-1.png", alt: "Haven Strike gameplay" }]
export const projects: Project[] = [
  {
    id: "salvage",
    name: "Cyber Salvage",
    category: "3D mobile roguelike, National Bank of Egypt",
    tech: ["Unity", "C#", "Mobile"],
    points: [
      "Collaborated in developing a 3D mobile roguelike survival game for the National Bank of Egypt, featuring wave-based combat, resource management, and hideout progression.",
      "Implemented core gameplay systems, including enemy AI and behaviors, combat mechanics, object pooling, save/load functionality, and character loadout and selection systems.",
      "Optimized mobile performance and memory usage through texture optimization, GPU instancing, and rendering improvements involving lighting and shaders.",
    ],
    quip: "A bank asked for a roguelike. Best meeting ever.",
  },
  {
    id: "taxi",
    name: "Night Shift Taxi",
    category: "Brackeys Game Jam 2026.2",
    tech: ["Unity", "C#", "2D"],
    points: [
      "Contributed to a 2D game centered on city navigation, dialogue choices, and evaluating potentially unreliable directions.",
      "Implemented the Main Menu scene, UI, and Results Panel; integrated game art, music, and sound effects, and fixed gameplay bugs.",
    ],
    quip: "Your passenger is lying about the shortcut.",
    play: "https://darkensoda.itch.io/night-shift-taxi",
    images: [
      {
        src: "https://img.itch.zone/aW1hZ2UvNDk1MTg1OS8zNDczMzk4MS5wbmc=/original/lgDFL9.png",
        alt: "Night Shift Taxi screenshot 1",
      },
      {
        src: "https://img.itch.zone/aW1hZ2UvNDk1MTg1OS8zNDczMzk4My5wbmc=/original/D61%2Ba%2B.png",
        alt: "Night Shift Taxi screenshot 2",
      },
      {
        src: "https://img.itch.zone/aW1hZ2UvNDk1MTg1OS8zNDczMzk4NC5wbmc=/original/28IkJS.png",
        alt: "Night Shift Taxi screenshot 3",
      },
      {
        src: "https://img.itch.zone/aW1hZ2UvNDk1MTg1OS8zNDczMzk4Mi5wbmc=/original/pC3KFg.png",
        alt: "Night Shift Taxi screenshot 4",
      },
    ],
  },
  {
    id: "escctrl",
    name: "ESCCTRL",
    category: "2D puzzle platformer",
    tech: ["C++", "SFML"],
    points: [
      "Developed a 2D puzzle platformer featuring movement-based puzzles and interactive gameplay mechanics.",
      "Built gameplay systems, collision handling, and player mechanics in C++ using SFML.",
    ],
    quip: "No engine. Just C++, SFML and consequences.",
    play: "https://senpaii2.itch.io/escctrl",
    github: "https://github.com/0xahmedm/ESC-CTRL",
    images: [
      {
        src: "https://img.itch.zone/aW1hZ2UvNDEzMDQ5Ny8yNDYxNDI1NC5wbmc=/original/lwAo32.png",
        alt: "ESCCTRL screenshot 1",
      },
      {
        src: "https://img.itch.zone/aW1hZ2UvNDEzMDQ5Ny8yNDYxNDI1My5wbmc=/original/9fC%2B8%2B.png",
        alt: "ESCCTRL screenshot 2",
      },
      {
        src: "https://img.itch.zone/aW1hZ2UvNDEzMDQ5Ny8yNDYxNDI1NS5wbmc=/original/fOQpOj.png",
        alt: "ESCCTRL screenshot 3",
      },
      {
        src: "https://img.itch.zone/aW1hZ2UvNDEzMDQ5Ny8yNDYxNDMwNy5wbmc=/original/WsxPHH.png",
        alt: "ESCCTRL screenshot 4",
      },
    ],
  },
  {
    id: "range",
    name: "Range Protocol",
    category: "VR shooting simulator",
    tech: ["Unity", "C#", "VR"],
    points: [
      "Developed a VR shooting simulator featuring interactive firearm handling, magazine manipulation, and target-based shooting challenges.",
      "Implemented two-handed weapon interactions, including grabbing and reloading mechanics using proximity-based magazine detection, alongside dynamically spawning targets.",
    ],
    quip: "Please check for furniture before reloading.",
  },
  {
    id: "haven",
    name: "Haven Strike",
    category: "3D FPS prototype",
    tech: ["Unity", "C#", "FPS"],
    points: [
      "Developed a 3D FPS prototype using an existing environment based on VALORANT's Haven C Site, featuring enemy encounters and wave-based combat.",
      "Implemented core FPS gameplay systems, including player movement, weapon handling, shooting, reloading, ammunition pickups, enemy AI, and wave-based enemy spawning.",
    ],
    quip: "Everyone rushes C. Even the enemy AI.",
  },
  {
    id: "tilt",
    name: "Tilt Game Solver",
    category: "Puzzle-solving system",
    tech: ["C#", "BFS", "Graph Theory"],
    points: [
      "Developed a puzzle-solving system using breadth-first search and graph traversal techniques for complex multi-object movement mechanics.",
    ],
    quip: "The board on this pedestal is being solved by a real BFS, right now, in your browser.",
    github: "https://github.com/0xahmedm/Tilt-Game-Solver",
  },
  {
    id: "eyedentify",
    name: "EyeDentify AI",
    category: "CS graduation project",
    tech: ["Python", "Computer Vision"],
    points: [
      "Developed AI-based systems for detecting eye and body diseases from external and retinal eye images using classification, segmentation, and regression models.",
    ],
    quip: "It is looking at you. That is the whole feature.",
  },
  {
    id: "duck",
    name: "The Great Duck War",
    category: "Collaborative 3D cinematic",
    tech: ["Blender"],
    points: [
      "Contributed to a collaborative 3D cinematic project by creating and arranging 3D assets, setting up lighting and camera sequences, and producing the final renders.",
    ],
    quip: "This explains the ducks. Nothing excuses them.",
  },
];

export const experience = [
  {
    role: "Game Programming Trainee",
    org: "Information Technology Institute (ITI)",
    years: "Oct 2025 – Aug 2026",
    place: "Smart Village, Giza",
    projectIds: ["salvage"] as ProjectId[],
    note: "",
  },
];

export const education = [
  {
    role: "B.Sc. in Computer Science, Scientific Computing",
    org: "Ain Shams University",
    years: "Oct 2021 – Jul 2025",
    place: "Faculty of Computer and Information Science",
    projectIds: ["eyedentify"] as ProjectId[],
    note: "",
  },
];

export const skills = [
  { group: "Programming Languages", items: ["C++", "C#", "Python", "Java"] },
  { group: "Game Engines", items: ["Unity", "Unreal Engine"] },
  { group: "Game Development", items: ["SFML", "OpenGL", "Unity 2D", "Unity 3D", "Unity VR"] },
  { group: "Multiplayer & Networking", items: ["Netcode for GameObjects", "Mirror"] },
  {
    group: "Programming Concepts",
    items: ["OOP", "Data Structures", "Algorithms", "Design Patterns"],
  },
  { group: "Version Control", items: ["Git", "GitHub"] },
  { group: "AI Tools", items: ["Claude Code", "Antigravity"] },
  { group: "Methodologies", items: ["Agile", "Scrum"] },
  { group: "Soft Skills", items: ["Problem Solving", "Teamwork", "Communication", "Presentation"] },
];

export const awards = [
  { award: "3rd Place", event: "SATC Competition", year: "2024", institution: "Military College" },
  {
    award: "Best Space Mission Idea",
    event: "SATC Competition",
    year: "2023",
    institution: "Military College",
  },
  {
    award: "Top 10",
    event: "Real-Life Competition",
    year: "2023",
    institution: "American University in Cairo",
  },
  {
    award: "1st Place Project",
    event: "Electronics Competition",
    year: "2021",
    institution: "Ain Shams University",
  },
];

export const projectById = (id: ProjectId) => projects.find((p) => p.id === id)!;
