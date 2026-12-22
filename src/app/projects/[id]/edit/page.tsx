"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ProjectBuilder, { type EditableProject } from "~/app/_components/ProjectBuilder";
import SignInRequired from "~/app/_components/SignInRequired";

function DeleteProject({ project }: { project: EditableProject }) {
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const matches = typed.trim().toLowerCase() === project.name.trim().toLowerCase();

  const remove = async () => {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/projects/${project.id}`, { method: "DELETE" }).catch(() => null);
    if (res?.ok) {
      router.push("/projects");
      return;
    }
    setError("The project couldn't be deleted. Please try again.");
    setBusy(false);
  };

  return (
    <section className="wrap pb-28">
      <div className="panel-danger">
        <h2 className="h4">Delete {project.name} and its chat</h2>
        <p className="mb-[22px] mt-2.5 max-w-[62ch] text-[19px]">The project leaves Explore, its messages are deleted for everyone on the team, and open applications are cancelled. This can&apos;t be undone.</p>
        {error ? <p role="alert" className="mb-4 font-bold">{error}</p> : null}
        <label htmlFor="delete-name" className="field-label">Type {project.name} to confirm</label>
        <div className="flex flex-wrap items-center gap-3">
          <input id="delete-name" value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" className="field !w-[280px] max-w-full" />
          <button type="button" disabled={!matches || busy} onClick={() => void remove()} className="btn btn-danger !min-h-[54px]">{busy ? "Deleting..." : "Delete project"}</button>
        </div>
      </div>
    </section>
  );
}

export default function EditProjectPage() {
  const { id } = useParams<{ id: string }>();
  const { isLoaded, isSignedIn } = useAuth();
  const [project, setProject] = useState<EditableProject | null>(null);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (!isSignedIn) return;
    const controller = new AbortController();
    fetch(`/api/projects/${id}`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<EditableProject & { isOwner: boolean }>) : Promise.reject(new Error(String(res.status)))))
      .then((data) => (data.isOwner ? setProject(data) : setDenied(true)))
      .catch((error: unknown) => {
        if (!(error instanceof Error && error.name === "AbortError")) setDenied(true);
      });
    return () => controller.abort();
  }, [id, isSignedIn]);

  if (isLoaded && !isSignedIn) return <SignInRequired title="Sign in to edit this project" message="Only the person who started it can change it." />;
  if (denied) {
    return (
      <main className="wrap pb-28 pt-11">
        <h1 className="h1 max-w-[900px]">You can&apos;t edit this project.</h1>
        <p className="lead-lg mb-7 mt-5">Only the person who started it can change it.</p>
        <Link href="/projects" className="btn btn-blue">My projects</Link>
      </main>
    );
  }
  if (!project) return <main className="wrap pt-11" aria-busy="true"><div className="h-[500px] animate-pulse rounded-xl bg-dark-tertiary" /></main>;
  return (
    <>
      <ProjectBuilder project={project} />
      <DeleteProject project={project} />
    </>
  );
}
