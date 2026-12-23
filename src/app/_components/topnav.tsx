'use client';

import { SignInButton, Show, useAuth, useClerk, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useInbox } from "./InboxContext";
import Logo from "./Logo";
import { StripeStack } from "./Stripes";
import SwapLabel from "./SwapLabel";
import ThemeToggle from "./ThemeToggle";
import { useSlide } from "./useSlide";
import { actionFor, answerFor, shortTime, stackFor } from "~/lib/notifications";
import { parseLanes } from "~/lib/stripes";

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
    <Link href={href} onClick={onClick} className="panel-row flex min-h-[46px] items-center justify-between gap-3 px-3 text-[18px] font-semibold">
      {children}
      {count > 0 ? <span className="rounded-[5px] bg-blue px-2 text-[15px] font-bold leading-6 text-white">{count}</span> : null}
    </Link>
  );
}

const TOP = { stuck: false, past: false, down: false, color: "transparent" };

/**
 * How the bar looks at this scroll position. Over a coloured header it keeps
 * that header's colour, after it the page's. `down` hides the first row on phones.
 */
function useBar(pathname: string, onDown: () => void) {
  const [bar, setBar] = useState(TOP);
  const hide = useRef(onDown);
  hide.current = onDown;

  useEffect(() => {
    let last = window.scrollY;
    let down = false;
    const update = () => {
      const y = window.scrollY;
      const stuck = y > 1;
      const header = document.querySelector<HTMLElement>('[data-nav]:not([data-nav="split"])');
      const past = stuck && (!header || header.getBoundingClientRect().bottom < 60);
      const before = down;
      if (y <= 140 || y < last - 3) down = false;
      else if (y > last + 3) down = true;
      last = y;
      if (down && !before && window.matchMedia("(max-width: 860px)").matches) hide.current();
      const color = !stuck ? "transparent" : past ? "var(--page)" : getComputedStyle(header!).backgroundColor;
      setBar((now) => (now.stuck === stuck && now.past === past && now.down === down && now.color === color ? now : { stuck, past, down, color }));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  return bar;
}

export default function TopNav() {
  const pathname = usePathname();
  const { isLoaded, isSignedIn, userId } = useAuth();
  const { user } = useUser();
  const { signOut, openSignIn } = useClerk();
  const { notifications, unreadCount, markRead, markAllRead, refresh } = useInbox();
  const [panel, setPanel] = useState<"inbox" | "account" | null>(null);
  const [admin, setAdmin] = useState<{ openReports: number; openSupport: number } | null>(null);
  const [plan, setPlan] = useState<string | null>(null);
  const panelsRef = useRef<HTMLDivElement>(null);
  const inboxRef = useRef<HTMLButtonElement>(null);
  const accountRef = useRef<HTMLButtonElement>(null);
  const linksRef = useSlide<HTMLElement>({ line: "under" });
  // The badge keeps its number while it fades away.
  const shownCount = useRef(0);
  if (unreadCount > 0) shownCount.current = unreadCount;

  const close = useCallback(() => setPanel(null), []);
  const bar = useBar(pathname, close);
  const menuOpen = panel === "account";

  const displayName = user?.fullName?.trim() ?? user?.firstName ?? user?.primaryEmailAddress?.emailAddress ?? "Your account";

  useEffect(close, [pathname, close]);

  useEffect(() => {
    if (!panel) return;
    const onOutside = (event: Event) => {
      if (panelsRef.current && !panelsRef.current.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      (panel === "inbox" ? inboxRef : accountRef).current?.focus();
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [panel, close]);

  useEffect(() => {
    if (panel === "inbox") void refresh();
  }, [panel, refresh]);

  // Which plan someone is on, asked when the account panel opens.
  useEffect(() => {
    if (!isSignedIn) setPlan(null);
    if (!isSignedIn || !menuOpen) return;
    const controller = new AbortController();
    fetch("/api/profile", { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<{ membership?: string }>) : null))
      .then((data) => data && setPlan(data.membership === "pro" ? "Pro" : data.membership === "team" ? "Team" : "Free"))
      .catch(() => undefined);
    return () => controller.abort();
  }, [isSignedIn, menuOpen]);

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

  return (
    <header className="topnav fixed inset-x-0 top-0 z-40" data-past={bar.past} data-down={bar.down} style={{ backgroundColor: bar.color }}>
      <div className="wrap flex flex-wrap items-center gap-x-3.5 gap-y-0.5 py-3.5 max-md:gap-x-1.5">
        <Link href="/" aria-label="kvelpo home" className="flex min-h-[52px] items-center gap-[11px] text-[24px] max-md:gap-2 max-md:text-[22px] font-bold tracking-[-0.03em] [font-stretch:114%]">
          <Logo className="h-[26px] w-[21px]" />
          <span className="max-[350px]:sr-only">kvelpo</span>
        </Link>

        <nav ref={linksRef} aria-label="Main" className="slide slide-plain nav-links flex flex-auto gap-[26px] md:ml-[30px] max-md:order-3 max-md:w-full max-md:gap-[18px]">
          {LINKS.map(({ href, label, members }) => {
            const active = isActive(href, pathname, Boolean(isSignedIn));
            return (
              <Link
                key={href}
                href={href}
                onClick={members ? (event) => requireSignIn(event, href) : undefined}
                aria-current={active ? "page" : undefined}
                data-on={active}
                className={`flex min-h-11 items-center whitespace-nowrap text-[18px] font-semibold decoration-[3px] underline-offset-8 hover:underline`}
              >
                {label}
              </Link>
            );
          })}
          <span aria-hidden="true" className="slide-marker slide-line bg-[var(--nav-fg)]" />
        </nav>

        <Show when="signed-in">
          <div ref={panelsRef} className="relative ml-auto flex items-center gap-1.5 max-md:gap-0.5">
            <Link href="/new" className="btn btn-nav whitespace-nowrap max-md:!px-2.5 max-md:!text-[16px]">New project</Link>
            <button
              ref={inboxRef}
              type="button"
              onClick={() => setPanel(panel === "inbox" ? null : "inbox")}
              aria-expanded={panel === "inbox"}
              aria-controls="inbox-panel"
              aria-label={unreadCount > 0 ? `Inbox, ${unreadCount} new` : "Inbox"}
              data-on={panel === "inbox"}
              className="icon-btn relative flex h-[52px] w-[46px] items-center justify-center"
            >
              <svg width="26" height="30" viewBox="0 -4 26 30" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">
                <path className="tray-sheet" d="M8 12 V1 H18 V12" />
                <path d="M6.6 4 H6 L3 15 V22 H23 V15 L20 4 H19.4 M3 15 H9 a4 4 0 0 0 8 0 H23" />
                <path className="tray-lid" d="M6 4 H20" />
              </svg>
              <span data-on={unreadCount > 0} className="nav-count absolute right-0 top-1 h-5 min-w-5 rounded-[5px] bg-[var(--nav-badge)] px-1 text-center text-[14px] font-bold leading-5 text-[var(--on-nav-badge)]">
                {shownCount.current > 99 ? "99+" : shownCount.current || ""}
              </span>
            </button>
            <button
              ref={accountRef}
              type="button"
              onClick={() => setPanel(menuOpen ? null : "account")}
              aria-expanded={menuOpen}
              aria-controls="account-panel"
              aria-label="Your account"
              data-on={menuOpen}
              className="icon-btn relative flex h-[46px] w-[46px] items-center justify-center overflow-hidden rounded-lg text-[16px] font-bold"
              style={{ background: "var(--nav-fg)" }}
            >
              {user?.hasImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                // Reads on the text-coloured square whether that square is white or navy.
                <span className="topnav-initials">{initialsOf(displayName)}</span>
              )}
              <span aria-hidden="true" className="account-stripes">
                <span className="bg-coral" />
                <span className="bg-yellow" />
                <span className="bg-sky" />
              </span>
            </button>

            <div id="inbox-panel" role="group" aria-label="Inbox" data-on={panel === "inbox"} className="topnav-panel w-[min(392px,calc(100vw-36px))]" style={{ transformOrigin: "calc(100% - 75px) 0" }}>
              <div className="flex items-center justify-between gap-3 px-3 pb-1.5 pt-1">
                <strong className="text-[20px] [font-stretch:110%]">Inbox</strong>
                {notifications.length > 0 ? (
                  <button type="button" aria-disabled={unreadCount === 0} onClick={() => unreadCount > 0 && void markAllRead()} className={`min-h-11 text-[16px] font-semibold ${unreadCount > 0 ? "text-accent-blue" : "text-fg-secondary"}`}>
                    <SwapLabel on={unreadCount === 0} before="Mark all as read" after="All read" />
                  </button>
                ) : null}
              </div>
              {notifications.length === 0 ? <p className="px-3 pb-3 text-[16px] text-fg-secondary">Nothing here yet.</p> : null}
              <ul>
                {notifications.slice(0, 3).map((notification) => {
                  const answered = answerFor(notification);
                  return (
                    <li key={notification.id}>
                      <Link
                        href={actionFor(notification)?.href ?? "/inbox"}
                        onClick={() => {
                          // Notes without a page of their own are read in the inbox itself.
                          if (actionFor(notification) && !notification.isRead) void markRead(notification.id);
                          close();
                        }}
                        className="panel-row flex items-center gap-3.5 p-3"
                      >
                        <StripeStack lanes={parseLanes(stackFor(notification)).slice(0, 2)} background="White" size={7} width={30} />
                        <span className="min-w-0 flex-1">
                          <span className={`line-clamp-2 text-[17px] leading-[1.3] [overflow-wrap:anywhere] ${notification.isRead ? "font-medium" : "font-bold"}`}>
                            {!notification.isRead ? <span className="sr-only">New: </span> : null}
                            {notification.message}
                          </span>
                          {answered ? <span className="block truncate text-[16px] leading-[1.35] text-fg-secondary">{answered}</span> : null}
                        </span>
                        <time dateTime={notification.createdAt} className="shrink-0 text-[15px] text-fg-secondary">{shortTime(notification.createdAt)}</time>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Link href="/inbox" onClick={close} className="btn mt-2 !min-h-12 w-full bg-[var(--menu-soft)] !text-[17px] hover:bg-[var(--soft-hover)]">Open inbox</Link>
            </div>

            <div id="account-panel" role="group" aria-label="Your account" data-on={menuOpen} className="topnav-panel w-[min(300px,calc(100vw-36px))]" style={{ transformOrigin: "calc(100% - 23px) 0" }}>
              <p className="px-3 pb-3 pt-2.5">
                <strong className="block truncate text-[20px] [font-stretch:110%]">{displayName}</strong>
                <span className="mt-0.5 block min-h-6 text-[16px] text-fg-secondary">{plan ? `You are on ${plan}` : ""}</span>
              </p>
              <MenuLink href={userId ? `/profile/${userId}` : "/settings"} onClick={close}>Your profile</MenuLink>
              <MenuLink href="/settings" onClick={close}>Settings</MenuLink>
              <MenuLink href="/profile/subscription" onClick={close}>Membership</MenuLink>
              <MenuLink href="/support" onClick={close}>Help and support</MenuLink>
              {admin ? (
                <div className="mt-1 border-t border-dark-subtle pt-1">
                  <p className="px-3 pb-1 pt-2 text-[16px] text-fg-secondary">Admin</p>
                  <MenuLink href="/admin/analytics" onClick={close}>Analytics</MenuLink>
                  <MenuLink href="/admin" onClick={close}>Admin panel</MenuLink>
                  <MenuLink href="/admin/reports" onClick={close} count={admin.openReports}>Reports</MenuLink>
                  <MenuLink href="/admin/support" onClick={close} count={admin.openSupport}>Support inbox</MenuLink>
                </div>
              ) : null}
              <div className="px-3 py-2"><ThemeToggle /></div>
              <button
                type="button"
                onClick={() => {
                  close();
                  void signOut({ redirectUrl: "/" });
                }}
                className="panel-row flex min-h-[46px] w-full items-center px-3 text-left text-[18px] font-semibold"
              >
                Sign out
              </button>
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
