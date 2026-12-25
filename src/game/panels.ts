import { sections, type SectionId } from "@/data/portfolio";

export type OpenPanel = SectionId | "achievements" | "victory";

/** Window title and accent colour. Shared by the hierarchy, the shootable targets and the windows. */
export const PANELS: Record<OpenPanel, { title: string; color: string }> = {
  projects: { title: "Projects", color: sections.projects.color },
  experience: { title: "Experience", color: sections.experience.color },
  skills: { title: "Skills", color: sections.skills.color },
  contact: { title: "Contact", color: sections.contact.color },
  achievements: { title: "Achievements", color: "#0e8794" },
  victory: { title: "Ship It", color: "#ffcf24" },
};

export const isSection = (id: OpenPanel): id is SectionId => id in sections;
