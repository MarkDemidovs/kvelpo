"use client";

import { useState } from "react";
import { SKILL_GROUPS } from "~/lib/skills";

/**
 * Skills as chips grouped under category headings, with a search box and a row
 * of category buttons to show just one group.
 */
export default function SkillPicker({
  selected,
  max,
  onChange,
  listClassName = "max-h-72",
}: {
  selected: string[];
  max: number;
  onChange: (next: string[]) => void;
  /** Limits the height of the scrolling list. */
  listClassName?: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const term = query.trim().toLowerCase();

  const groups = SKILL_GROUPS.filter((group) => !category || group.category === category)
    .map((group) => ({ ...group, skills: group.skills.filter((skill) => !term || skill.name.toLowerCase().includes(term)) }))
    .filter((group) => group.skills.length > 0);

  const toggle = (name: string) => {
    if (selected.includes(name)) onChange(selected.filter((entry) => entry !== name));
    else if (selected.length < max) onChange([...selected, name]);
  };

  return (
    <div>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          // Enter would otherwise submit the surrounding form.
          if (event.key === "Enter") event.preventDefault();
        }}
        placeholder="Search skills..."
        aria-label="Search skills"
        className="field"
      />

      <div className="mt-3 flex flex-wrap gap-x-5" role="group" aria-label="Skill categories">
        <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)} className={`link !min-h-10 !text-[16px] ${category === null ? "!text-fg !no-underline" : ""}`}>
          All
        </button>
        {SKILL_GROUPS.map((group) => (
          <button
            key={group.category}
            type="button"
            aria-pressed={category === group.category}
            onClick={() => setCategory(category === group.category ? null : group.category)}
            className={`link !min-h-10 !text-[16px] ${category === group.category ? "!text-fg !no-underline" : ""}`}
          >
            {group.category}
          </button>
        ))}
      </div>

      <div className={`mt-3 space-y-4 overflow-y-auto p-1 -mx-1 ${listClassName}`}>
        {groups.length === 0 ? <p className="text-sm text-dark-muted">No skills match &quot;{query.trim()}&quot;.</p> : null}
        {groups.map((group) => (
          <div key={group.category}>
            <p className="small mb-2">{group.category}</p>
            <div className="chips">
              {group.skills.map((skill) => {
                const isSelected = selected.includes(skill.name);
                const disabled = !isSelected && selected.length >= max;
                return (
                  <button
                    key={skill.name}
                    type="button"
                    disabled={disabled}
                    aria-pressed={isSelected}
                    onClick={() => toggle(skill.name)}
                    className="chip chip-blue"
                  >
                    {skill.name}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
