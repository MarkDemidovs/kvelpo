import { redirect } from "next/navigation";
import HomeSwitch from "./_components/HomeSwitch";

/** Visitors see the landing page, signed-in people go straight to Explore. */
export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  // Older links: the "new project" window and the search box used to live here.
  if (params.create === "true") redirect("/new");
  if (typeof params.q === "string" && params.q) redirect(`/explore?q=${encodeURIComponent(params.q)}`);
  return <HomeSwitch />;
}
