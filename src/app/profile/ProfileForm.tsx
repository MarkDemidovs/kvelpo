"use client";

import { useState, type FormEvent } from "react";
import SkillPicker from "~/app/_components/SkillPicker";
import SwapLabel from "~/app/_components/SwapLabel";

export interface ProfileData {
  fullName: string | null;
  bio: string | null;
  isPublic: boolean;
  membership: "free" | "pro" | "team";
  browsePrivately?: boolean;
  skills: string[];
  link1: string | null;
  link2: string | null;
  link3: string | null;
}

const MAX_SKILLS = 15;

/** Name, skills, bio, links and who can see the profile. */
export default function ProfileForm({ profile }: { profile: ProfileData }) {
  const [fullName, setFullName] = useState(profile.fullName ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [isPublic, setIsPublic] = useState(profile.isPublic ?? true);
  const [skills, setSkills] = useState<string[]>(Array.isArray(profile.skills) ? profile.skills.filter((skill) => typeof skill === "string").slice(0, MAX_SKILLS) : []);
  const [links, setLinks] = useState([profile.link1 ?? "", profile.link2 ?? "", profile.link3 ?? ""]);
  const [choosing, setChoosing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setSaved(false);
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        // Membership is managed through Stripe, never from here.
        body: JSON.stringify({ fullName, bio, isPublic, skills, link1: links[0], link2: links[1], link3: links[2] }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Your profile wasn't saved. Please try again.");
      }
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(event) => void save(event)} className="mt-[22px] grid gap-[22px]">
      <div>
        <label htmlFor="profile-name" className="field-label">Name</label>
        <input id="profile-name" value={fullName} onChange={(event) => change(setFullName)(event.target.value)} autoComplete="name" className="field" />
      </div>
      <div>
        <p className="field-label">Skills, up to {MAX_SKILLS}</p>
        {skills.length > 0 ? (
          <div className="chips mb-2">
            {skills.map((skill) => (
              <button key={skill} type="button" onClick={() => change(setSkills)(skills.filter((name) => name !== skill))} aria-label={`Remove ${skill}`} className="chip gap-2">
                {skill}<span aria-hidden="true">&times;</span>
              </button>
            ))}
          </div>
        ) : null}
        <button type="button" onClick={() => setChoosing(!choosing)} aria-expanded={choosing} className="link">{choosing ? "Close the list" : skills.length > 0 ? "Add skills" : "Choose skills"}</button>
        {choosing ? <div className="mt-2"><SkillPicker selected={skills} max={MAX_SKILLS} onChange={change(setSkills)} /></div> : null}
      </div>
      <div>
        <label htmlFor="profile-bio" className="field-label">About you</label>
        <textarea id="profile-bio" value={bio} onChange={(event) => change(setBio)(event.target.value)} className="field" />
      </div>
      <fieldset>
        <legend className="field-label">Links</legend>
        <div className="grid gap-2">
          {["Website", "Portfolio", "Another link"].map((label, index) => (
            <input key={label} type="url" aria-label={label} placeholder={`${label}, https://`} value={links[index]} onChange={(event) => change(setLinks)(links.map((link, i) => (i === index ? event.target.value : link)))} className="field" />
          ))}
        </div>
      </fieldset>
      <div className="row flex items-center justify-between gap-6 !pt-0">
        <span>
          <strong id="public-profile" className="block text-[20px]">Public profile</strong>
          <span className="mt-[3px] block text-[17px] text-fg-secondary">Anyone can open your profile and see your name on teams.</span>
        </span>
        <button type="button" role="switch" aria-checked={isPublic} aria-labelledby="public-profile" onClick={() => change(setIsPublic)(!isPublic)} className="switch" />
      </div>
      {error ? <p role="alert" className="alert">{error}</p> : null}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={saving} className="btn btn-blue"><SwapLabel on={saved} before="Save profile" after="Saved" /></button>
        {saved ? <span role="status" className="sr-only">Saved</span> : null}
      </div>
    </form>
  );
}
