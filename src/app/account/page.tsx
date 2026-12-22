import { redirect } from "next/navigation";

/** The old account menu. Everything in it is in the menu behind your initials, or in settings. */
export default function AccountPage() {
  redirect("/settings");
}
