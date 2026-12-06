import skillsConfig from "~/data/skills.json";

export type Skill = (typeof skillsConfig)[number];

/** Skills grouped by category, in the order the file lists them. */
export const SKILL_GROUPS: { category: string; skills: Skill[] }[] = skillsConfig.reduce<{ category: string; skills: Skill[] }[]>(
  (groups, skill) => {
    const group = groups.find((entry) => entry.category === skill.category);
    if (group) group.skills.push(skill);
    else groups.push({ category: skill.category, skills: [skill] });
    return groups;
  },
  [],
);
