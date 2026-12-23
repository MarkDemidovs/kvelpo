"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import ChipGroup from "./ChipGroup";
import SkillPicker from "./SkillPicker";
import StripeButton, { stripeFilled } from "./StripeButton";
import Stripes, { DRAW_MS } from "./Stripes";
import { useSlide } from "./useSlide";
import { isProjectCategory, PROJECT_CATEGORIES, type ProjectCategory } from "~/lib/categories";
import { backgroundCss, COVER_BACKGROUNDS, coverOf, lanesFor, needsText, SHAPE_GROUPS, shapeLabel, type CoverBackground, type CoverShape } from "~/lib/cover";
import { SKILL_GROUPS } from "~/lib/skills";

export interface EditableProject {
  id: number;
  name: string;
  description: string | null;
  category?: string | null;
  tags: string[];
  isPublic: boolean;
  isDraft?: boolean;
  coverShape?: string | null;
  coverBackground?: string | null;
  rolesNeeded: { id: number; title: string; description: string | null; slotsNeeded: number }[];
  team: unknown[];
}

interface RoleDraft {
  id: number | null;
  title: string;
  description: string;
  slotsNeeded: number;
}

const CATEGORY_OPTIONS = PROJECT_CATEGORIES.map((category) => ({ value: category, label: category }));
const STEPS = ["1. The idea", "2. Roles", "3. Review and post"] as const;
const STEP = "min-h-[58px] rounded-lg px-[clamp(10px,1.25vw,18px)] py-2 text-left text-[18px] font-[650] leading-[1.2] max-md:text-[16px]";
const NAME_LIMIT = 34;
const ROLE_LIMIT = 28;
const DESCRIPTION_LIMIT = 500;
const MAX_PEOPLE = 100;
const SKILL_NAMES = new Set(SKILL_GROUPS.flatMap((group) => group.skills.map((skill) => skill.name)));

/** Three steps, in any order, with the project's stripes drawn next to them. Makes a new project or edits one. */
export default function ProjectBuilder({ project }: { project?: EditableProject }) {
  const router = useRouter();
  const cover = project ? coverOf(project) : null;
  const [step, setStep] = useState(0);
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [category, setCategory] = useState<ProjectCategory | null>(isProjectCategory(project?.category) ? project.category : null);
  const [background, setBackground] = useState<CoverBackground>(cover?.background ?? "Navy");
  const [shape, setShape] = useState<CoverShape>(cover?.shape ?? "arch");
  const [roles, setRoles] = useState<RoleDraft[]>((project?.rolesNeeded ?? []).map((role) => ({ ...role, description: role.description ?? "" })));
  const [isPublic, setIsPublic] = useState(project?.isPublic ?? true);
  const [ownRole, setOwnRole] = useState("");
  const [hovered, setHovered] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitReached, setLimitReached] = useState(false);
  const [postedId, setPostedId] = useState<number | null>(null);
  /** Post was pressed: its button fills with yellow, then the whole picture draws itself. */
  const [posting, setPosting] = useState(false);
  const [drawing, setDrawing] = useState(false);
  /** The first step is there from the start. Only what comes after it slides in. */
  const [moved, setMoved] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const stepsRef = useSlide<HTMLDivElement>();

  useEffect(() => {
    if (!drawing) return;
    const timer = setTimeout(() => setDrawing(false), DRAW_MS);
    return () => clearTimeout(timer);
  }, [drawing]);

  const editing = Boolean(project);
  const teamSize = Math.max(1, project?.team.length ?? 1);
  const nameLimit = Math.max(NAME_LIMIT, project?.name.length ?? 0);
  const people = roles.reduce((sum, role) => sum + role.slotsNeeded, 0);
  const peopleText = people === 0 ? "No roles yet" : `${people} ${people === 1 ? "person" : "people"} to find`;
  const title = name.trim() || "Your project";

  // Which open lane belongs to which role. With no roles yet, three sample lanes show what a shape does.
  const seats = roles.flatMap((role, index) => Array.from({ length: role.slotsNeeded }, () => index));
  const openLanes = people === 0 && !editing ? 3 : people;
  const lanes = lanesFor(background, teamSize, openLanes, (seat) => hovered !== null && seats[seat] === hovered);
  const plainLanes = lanesFor(background, teamSize, openLanes);

  const goTo = (next: number) => {
    setError(null);
    setStep(next);
    setMoved(true);
    setHovered(null);
    topRef.current?.scrollIntoView({ block: "start" });
  };

  const fail = (message: string, atStep: number) => {
    setStep(atStep);
    setMoved(true);
    setError(message);
  };

  const updateRole = (index: number, patch: Partial<RoleDraft>) => setRoles((list) => list.map((role, i) => (i === index ? { ...role, ...patch } : role)));
  const removeRole = (index: number) => {
    setHovered(null);
    setRoles((list) => list.filter((_, i) => i !== index));
  };

  const pickSkills = (names: string[]) => {
    setError(null);
    setRoles((list) => [
      ...list.filter((role) => !SKILL_NAMES.has(role.title) || names.includes(role.title)),
      ...names.filter((skill) => !list.some((role) => role.title === skill)).map((skill) => ({ id: null, title: skill, description: "", slotsNeeded: 1 })),
    ]);
  };

  const addOwnRole = () => {
    const value = ownRole.trim();
    if (!value) return;
    setError(null);
    setRoles((list) => {
      const same = list.findIndex((role) => role.title.toLowerCase() === value.toLowerCase());
      return same === -1 ? [...list, { id: null, title: value, description: "", slotsNeeded: 1 }] : list.map((role, i) => (i === same ? { ...role, slotsNeeded: Math.min(MAX_PEOPLE, role.slotsNeeded + 1) } : role));
    });
    setOwnRole("");
  };

  /** Up to three skills that search and the skill filter look at: they follow the roles. */
  const tags = () => {
    const titles = roles.map((role) => role.title);
    const before = project?.rolesNeeded.map((role) => role.title) ?? [];
    const kept = (project?.tags ?? []).filter((tag) => !before.includes(tag) || titles.includes(tag));
    return [...new Set([...kept, ...titles.filter((role) => SKILL_NAMES.has(role))])].slice(0, 3);
  };

  const save = async (asDraft: boolean) => {
    if (!name.trim()) return fail("Give your project a name first.", 0);
    // An existing team can be complete, so editing doesn't ask for an open role.
    if (!asDraft && !editing && roles.length === 0) return fail("Add at least one role first.", 1);
    setBusy(true);
    setError(null);
    setLimitReached(false);
    const post = !asDraft && !editing;
    if (post) setPosting(true);
    const filled = stripeFilled();
    try {
      const res = await fetch(project ? `/api/projects/${project.id}` : "/api/projects", {
        method: project ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          category: category ?? (project ? null : "Other"),
          tags: tags(),
          coverShape: shape,
          coverBackground: background,
          rolesNeeded: roles.map((role) => ({ id: role.id, title: role.title, description: role.description.trim() || null, slotsNeeded: role.slotsNeeded })),
          ...(project ? (project.isDraft ? {} : { isPublic }) : { isPublic: !asDraft, isDraft: asDraft }),
        }),
      });
      const data = (await res.json().catch(() => null)) as { id?: number; error?: string; code?: string } | null;
      if (!res.ok) {
        setLimitReached(data?.code === "PROJECT_LIMIT_REACHED");
        throw new Error(data?.error ?? "The project couldn't be saved. Please try again.");
      }
      if (project) router.push(`/projects/${project.id}`);
      else if (asDraft) router.push(data?.id ? `/projects/${data.id}` : "/projects");
      else {
        await filled;
        setMoved(true);
        setDrawing(true);
        setPostedId(data?.id ?? 0);
        topRef.current?.scrollIntoView({ block: "start" });
      }
    } catch (err) {
      setPosting(false);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (step === 0) {
      if (!name.trim()) return setError("Give your project a name first.");
      return goTo(1);
    }
    if (step === 1) {
      if (!editing && roles.length === 0) return setError("Add at least one role first.");
      return goTo(2);
    }
    void save(false);
  };

  const stepLabel = (index: number) => (editing && index === 2 ? "3. Review and save" : STEPS[index]);
  const posted = postedId !== null;
  const heading = posted ? "Your project is posted." : ["What's the idea?", "Who do you need?", editing ? "Ready to save?" : "Ready to post?"][step];

  const alert = error ? (
    <div role="alert" className="alert">
      <p>{error}</p>
      {limitReached ? <Link href="/profile/subscription" className="link">See plans</Link> : null}
    </div>
  ) : null;

  const saveDraft = editing ? (
    <button type="button" disabled={busy} onClick={() => void save(false)} className="btn btn-soft !min-h-[58px]">Save changes</button>
  ) : (
    <button type="button" disabled={busy} onClick={() => void save(true)} className="btn btn-soft !min-h-[58px]">Save draft</button>
  );

  return (
    <main className="wrap pb-28 pt-8">
      <div ref={topRef} />
      {!posted ? (
        <div ref={stepsRef} role="group" aria-label="Steps" className="slide grid grid-cols-3 gap-1.5">
          {STEPS.map((label, index) => (
            <button
              key={label}
              type="button"
              aria-current={index === step ? "step" : undefined}
              data-on={index === step}
              onClick={() => goTo(index)}
              className={`${STEP} ${index === step ? "bg-blue text-white" : index < step ? "bg-sky text-navy" : "bg-dark-tertiary"}`}
            >
              {stepLabel(index)}
            </button>
          ))}
          <div aria-hidden="true" className="slide-marker slide-fill slide-blue grid grid-cols-3 gap-1.5">
            {STEPS.map((label, index) => <span key={label} className={`${STEP} flex items-center`}>{stepLabel(index)}</span>)}
          </div>
        </div>
      ) : null}
      <h1 className="h1 mb-9 mt-10 !text-[clamp(40px,5.2vw,74px)]">{heading}</h1>

      <div className="flex flex-wrap items-start gap-x-[clamp(36px,5vw,88px)] gap-y-10">
        <form onSubmit={submit} className="min-w-0 flex-[1_1_460px] max-md:basis-full">
          <div key={posted ? "posted" : step} className={`grid grid-cols-[minmax(0,1fr)] gap-8 ${moved ? "enter" : ""}`}>
          {posted ? (
            <div aria-live="polite" className="grid gap-[22px]">
              <p className="lead">{title} is in Explore now. When someone applies, you get a message in your inbox.</p>
              <div className="flex flex-wrap gap-3">
                <Link href={postedId ? `/projects/${postedId}` : "/projects"} className="btn btn-blue">See my project</Link>
                <Link href="/explore" className="btn btn-soft">Open Explore</Link>
              </div>
            </div>
          ) : step === 0 ? (
            <>
              <div>
                <label htmlFor="project-name" className="field-label">What is it called?</label>
                <input id="project-name" value={name} maxLength={nameLimit} onChange={(event) => setName(event.target.value)} className="field" autoComplete="off" />
              </div>
              <div>
                <label htmlFor="project-description" className="field-label">What is it, in one or two sentences?</label>
                <textarea id="project-description" value={description} maxLength={Math.max(DESCRIPTION_LIMIT, project?.description?.length ?? 0)} onChange={(event) => setDescription(event.target.value)} className="field" />
              </div>
              <div>
                <p className="field-label">Category</p>
                <ChipGroup label="Category" options={CATEGORY_OPTIONS} value={category} onChange={setCategory} />
              </div>
              <div>
                <p className="field-label">Background</p>
                <div role="group" aria-label="Background" className="flex flex-wrap gap-2">
                  {COVER_BACKGROUNDS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-label={option}
                      aria-pressed={background === option}
                      onClick={() => setBackground(option)}
                      className="h-[50px] w-[50px] rounded-lg"
                      style={{ background: backgroundCss(option), border: background === option ? "4px solid var(--link)" : "1px solid var(--field-line)" }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="field-label !mb-0">Shape</p>
                {SHAPE_GROUPS.map((group) => (
                  <div key={group.name} className="mt-4">
                    <p className="small mb-2">{group.name}</p>
                    <div role="group" aria-label={group.name} className="grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] gap-2">
                      {group.shapes.map(([label, value]) => (
                        <button key={value} type="button" aria-pressed={shape === value} onClick={() => setShape(value)} className="min-w-0 rounded-lg text-left text-[16px] font-semibold">
                          <span className="block overflow-hidden rounded-lg" style={shape === value ? { boxShadow: "0 0 0 4px var(--link)" } : undefined}>
                            <Stripes route={value} lanes={plainLanes} background={background} height="66px" still />
                          </span>
                          <span className="block px-0.5 pb-1 pt-[7px]">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {alert}
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3">
                <button type="submit" className="btn btn-blue !min-h-[58px] !text-[20px]">Next: roles</button>
                {saveDraft}
              </div>
            </>
          ) : step === 1 ? (
            <>
              <p className="lead">Every person gets a line. Add as many as you need: the lines get thinner to make room.</p>
              <div>
                <p className="field-label">Pick skills</p>
                <SkillPicker selected={roles.map((role) => role.title).filter((role) => SKILL_NAMES.has(role))} max={Number.POSITIVE_INFINITY} onChange={pickSkills} listClassName="max-h-[340px]" />
              </div>
              <div>
                <label htmlFor="own-role" className="field-label">Not in the list?</label>
                <div className="flex gap-2">
                  <input
                    id="own-role"
                    value={ownRole}
                    maxLength={ROLE_LIMIT}
                    placeholder="Translator"
                    onChange={(event) => setOwnRole(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return;
                      event.preventDefault();
                      addOwnRole();
                    }}
                    className="field min-w-0 flex-1"
                  />
                  <button type="button" onClick={addOwnRole} className="btn btn-soft">Add role</button>
                </div>
              </div>
              <div>
                <h2 className="h3" aria-live="polite">{peopleText}</h2>
                {roles.map((role, index) => (
                  <div key={role.id ?? role.title} onMouseEnter={() => setHovered(index)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(index)} onBlur={() => setHovered(null)} className="border-b border-dark-subtle py-[18px]">
                    <div className="flex items-center gap-2">
                      <strong className="min-w-0 flex-1 text-[20px] [overflow-wrap:anywhere]">{role.title}</strong>
                      <button
                        type="button"
                        aria-label={role.slotsNeeded === 1 ? `Remove ${role.title}` : `One ${role.title} less`}
                        onClick={() => (role.slotsNeeded === 1 ? removeRole(index) : updateRole(index, { slotsNeeded: role.slotsNeeded - 1 }))}
                        className="h-11 w-11 rounded-lg bg-dark-tertiary text-[22px] font-semibold hover:bg-[var(--soft-hover)]"
                      >
                        &minus;
                      </button>
                      <span aria-live="polite" className="min-w-[26px] text-center text-[20px] font-[650]">{role.slotsNeeded}</span>
                      <button
                        type="button"
                        aria-label={`One ${role.title} more`}
                        disabled={role.slotsNeeded >= MAX_PEOPLE}
                        onClick={() => updateRole(index, { slotsNeeded: role.slotsNeeded + 1 })}
                        className="h-11 w-11 rounded-lg bg-dark-tertiary text-[22px] font-semibold hover:bg-[var(--soft-hover)]"
                      >
                        +
                      </button>
                    </div>
                    <input aria-label={`What will the ${role.title} person do?`} placeholder="What will they do?" value={role.description} maxLength={500} onChange={(event) => updateRole(index, { description: event.target.value })} className="field mt-2.5" />
                  </div>
                ))}
              </div>
              {alert}
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3">
                <button type="submit" className="btn btn-blue !min-h-[58px] !text-[20px]">Next: review</button>
                <button type="button" onClick={() => goTo(0)} className="btn btn-soft !min-h-[58px]">Back</button>
              </div>
            </>
          ) : (
            <>
              <section>
                <div className="flex flex-wrap items-center justify-between gap-x-8">
                  <h2 className="h3">The idea</h2>
                  <button type="button" onClick={() => goTo(0)} aria-label="Change the idea" className="link">Change</button>
                </div>
                <p className="mt-2 text-[22px] font-[650] [overflow-wrap:anywhere]">{title}</p>
                {description.trim() ? <p className="lead mt-1.5 whitespace-pre-line [overflow-wrap:anywhere]">{description}</p> : null}
                <p className="small mt-2">Category: {category ?? "Other"}. Cover: {shapeLabel(shape).toLowerCase()} on {background.toLowerCase()}.</p>
              </section>
              <section>
                <div className="flex flex-wrap items-center justify-between gap-x-8">
                  <h2 className="h3">{peopleText}</h2>
                  <button type="button" onClick={() => goTo(1)} aria-label="Change the roles" className="link">Change</button>
                </div>
                {roles.map((role, index) => (
                  <div key={role.id ?? role.title} onMouseEnter={() => setHovered(index)} onMouseLeave={() => setHovered(null)} className="flex flex-wrap gap-x-6 gap-y-0.5 border-b border-dark-subtle py-3.5 text-[19px] leading-[1.4]">
                    <strong className="flex-[0_1_200px] [overflow-wrap:anywhere]">{role.title}{role.slotsNeeded > 1 ? ` x ${role.slotsNeeded}` : ""}</strong>
                    <span className="min-w-0 flex-[1_1_220px] text-fg-secondary [overflow-wrap:anywhere]">{role.description.trim() || "No details yet"}</span>
                  </div>
                ))}
              </section>
              {editing && !project?.isDraft ? (
                <div className="flex items-center justify-between gap-6 border-b border-dark-subtle pb-5">
                  <span>
                    <strong id="public-label" className="block text-[20px]">Show in Explore</strong>
                    <span className="text-[17px] text-fg-secondary">Turn this off and only you can open the project page.</span>
                  </span>
                  <button type="button" role="switch" aria-checked={isPublic} aria-labelledby="public-label" onClick={() => setIsPublic((value) => !value)} className="switch" />
                </div>
              ) : null}
              {alert}
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3">
                {editing ? (
                  <button type="submit" disabled={busy} className="btn btn-blue !min-h-[58px] !text-[20px]">{busy ? "Saving..." : "Save changes"}</button>
                ) : (
                  <StripeButton type="submit" disabled={busy} filled={posting} color="var(--yellow)" className="btn-blue !min-h-[58px] !text-[20px]">Post project</StripeButton>
                )}
                <button type="button" onClick={() => goTo(1)} className="btn btn-soft !min-h-[58px]">Back</button>
                {!editing ? <button type="button" disabled={busy} onClick={() => void save(true)} className="link">Save draft</button> : null}
              </div>
              {!editing ? <p className="small">Everyone on Kvelpo can see it once it&apos;s posted. You can change it later.</p> : null}
            </>
          )}
          </div>
        </form>

        <div className="sticky top-[100px] min-w-0 flex-[1.2_1_460px] max-md:top-16 max-md:z-10 max-md:order-first max-md:basis-full">
          <div className="overflow-hidden rounded-xl">
            <Stripes key={posted ? "posted" : "preview"} play={drawing} route={shape} lanes={lanes} background={background} height="clamp(190px, 36vw, 520px)" label="Your project as stripes" />
          </div>
          <div className="max-md:hidden">
            <h2 className="mt-[22px] text-[clamp(32px,3.4vw,48px)] font-bold leading-[1.04] tracking-[-0.035em] [font-stretch:114%] [overflow-wrap:anywhere]">{title}</h2>
            {description.trim() ? <p className="lead mt-2.5 line-clamp-4 [overflow-wrap:anywhere]">{description}</p> : null}
            <p className="mt-3 text-[19px] font-[650]">{people === 0 ? (editing ? needsText([]) : "No roles yet") : needsText(roles)}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
