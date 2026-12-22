'use client';

import { SignInButton, Show, useAuth, useClerk, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useInbox } from "./InboxContext";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const LINKS = [
  { href: "/explore", label: "Explore", members: false },
  { href: "/fuel", label: "Fuel", members: false },
  { href: "/projects", label: "My projects", members: true },
  { href: "/chats", label: "Messages", members: true },
];

function isActive(href: string, pathname: string, signedIn: boolean) {
  // Signed-in people land on Explore, and every project page belongs to it.
  if (href === "/explore") return pathname === "/explore" || /^\/projects\/./.test(pathname) || (pathname === "/" && signedIn);
  if (href === "/projects") return pathname === "/projects";
  return pathname.startsWith(href);
}

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (parts.length > 1 ? `${parts[0]![0]}${parts[parts.length - 1]![0]}` : (parts[0] ?? "?").slice(0, 2)).toUpperCase();
}

function MenuLink({ href, children, onClick, count = 0 }: { href: string; children: ReactNode; onClick: () => void; count?: number }) {
  return (
    <Link href={href} onClick={onClick} className="flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 text-[17px] font-semibold hover:bg-dark-tertiary">
      {children}
      {count > 0 ? <span className="rounded-[5px] bg-blue px-2 text-[15px] font-bold leading-6 text-white">{count}</span> : null}
    </Link>
  );
}

export default function TopNav() {
  const pathname = usePathname();
  const { isLoaded, isSignedIn, userId } = useAuth();
  const { user } = useUser();
  const { signOut, openSignIn } = useClerk();
  const { unreadCount } = useInbox();
  const [menuOpen, setMenuOpen] = useState(false);
  const [admin, setAdmin] = useState<{ openReports: number; openSupport: number } | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const displayName = user?.fullName?.trim() ?? user?.firstName ?? user?.primaryEmailAddress?.emailAddress ?? "Your account";

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Admin-only entries. Checked when the menu opens so the open counts stay
  // current; the server decides who is an admin (see src/server/admin.ts).
  useEffect(() => {
    if (!isSignedIn) {
      setAdmin(null);
      return;
    }
    if (!menuOpen) return;
    const controller = new AbortController();
    fetch("/api/admin/status", { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<{ isAdmin: boolean; openReports?: number; openSupport?: number }>) : null))
      .then((data) => setAdmin(data?.isAdmin ? { openReports: data.openReports ?? 0, openSupport: data.openSupport ?? 0 } : null))
      .catch(() => undefined);
    return () => controller.abort();
  }, [isSignedIn, menuOpen]);

  const requireSignIn = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isLoaded && !isSignedIn) {
      event.preventDefault();
      openSignIn({ forceRedirectUrl: href });
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="topnav absolute inset-x-0 top-0 z-40">
      <div className="wrap flex flex-wrap items-center gap-x-3.5 gap-y-0.5 py-3.5">
        <Link href="/" aria-label="kvelpo home" className="flex min-h-[52px] items-center gap-[11px] text-[24px] font-bold tracking-[-0.03em] [font-stretch:114%]">
          <Logo className="h-[26px] w-[21px]" />
          kvelpo
        </Link>

        <nav aria-label="Main" className="flex flex-auto gap-[26px] md:ml-[30px] max-md:order-3 max-md:w-full max-md:gap-[18px]">
          {LINKS.map(({ href, label, members }) => {
            const active = isActive(href, pathname, Boolean(isSignedIn));
            return (
              <Link
                key={href}
                href={href}
                onClick={members ? (event) => requireSignIn(event, href) : undefined}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center whitespace-nowrap text-[18px] font-semibold decoration-[3px] underline-offset-8 hover:underline ${active ? "underline" : ""}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <Show when="signed-in">
          <div className="ml-auto flex items-center gap-1.5">
            <Link href="/new" className="btn btn-nav whitespace-nowrap max-md:!px-3 max-md:!text-[16px]">New project</Link>
            <Link
              href="/inbox"
              aria-label={unreadCount > 0 ? `Inbox, ${unreadCount} unread` : "Inbox"}
              className="relative flex h-[52px] w-[46px] items-center justify-center"
            >
              <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 15 L6 4 H20 L23 15 V22 H3 Z M3 15 H9 a4 4 0 0 0 8 0 H23" />
              </svg>
              {unreadCount > 0 ? (
                <span className="absolute right-0 top-1 h-5 min-w-5 rounded-[5px] bg-[var(--nav-badge)] px-1 text-center text-[14px] font-bold leading-5 text-[var(--on-nav-badge)]">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              ) : null}
            </Link>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-label="Your account"
                className="flex h-[46px] w-[46px] items-center justify-center overflow-hidden rounded-lg text-[16px] font-bold"
                style={{ background: "var(--nav-fg)" }}
              >
                {user?.hasImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.imageUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  // Reads on the text-coloured square whether that square is white or navy.
                  <span className="topnav-initials">{initialsOf(displayName)}</span>
                )}
              </button>

              {menuOpen ? (
                <div className="absolute right-0 top-full mt-2 max-h-[75vh] w-72 overflow-y-auto rounded-xl border border-dark-subtle bg-dark-primary p-2 text-fg">
                  <p className="truncate px-3 pb-1 pt-2 text-[17px] font-bold">{displayName}</p>
                  <MenuLink href={userId ? `/profile/${userId}` : "/settings"} onClick={closeMenu}>Your profile</MenuLink>
                  <MenuLink href="/settings" onClick={closeMenu}>Settings</MenuLink>
                  <MenuLink href="/profile/subscription" onClick={closeMenu}>Membership</MenuLink>
                  <MenuLink href="/support" onClick={closeMenu}>Help &amp; support</MenuLink>
                  <div className="px-3 py-2"><ThemeToggle /></div>
                  {admin ? (
                    <div className="mt-1 border-t border-dark-subtle pt-1">
                      <p className="px-3 pb-1 pt-2 text-[16px] text-fg-secondary">Admin</p>
                      <MenuLink href="/admin/analytics" onClick={closeMenu}>Analytics</MenuLink>
                      <MenuLink href="/admin" onClick={closeMenu}>Admin panel</MenuLink>
                      <MenuLink href="/admin/reports" onClick={closeMenu} count={admin.openReports}>Reports</MenuLink>
                      <MenuLink href="/admin/support" onClick={closeMenu} count={admin.openSupport}>Support inbox</MenuLink>
                    </div>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      void signOut({ redirectUrl: "/" });
                    }}
                    className="mt-1 flex min-h-11 w-full items-center rounded-lg px-3 text-left text-[17px] font-semibold hover:bg-dark-tertiary"
                  >
                    Log out
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </Show>

        <Show when="signed-out">
          <SignInButton mode="modal">
            <button type="button" className="topnav-right btn btn-nav ml-auto">Sign in</button>
          </SignInButton>
        </Show>
      </div>
    </header>
  );
}
