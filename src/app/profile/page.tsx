import { redirect } from "next/navigation";

/** Your own profile is edited in settings. */
export default function ProfilePage() {
  redirect("/settings");
}
