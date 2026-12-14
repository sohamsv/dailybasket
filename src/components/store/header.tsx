import Link from "next/link";
import { logOut } from "@/actions/auth";
import { MobileMenu } from "@/components/store/mobile-menu";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth";

export async function Header() {
  const { user } = await getSession();
  const links = [{ href: "/", label: "Home" }];
  const logOutButton = (
    <form action={logOut}>
      <Button type="submit" variant="ghost">
        Log out
      </Button>
    </form>
  );
  const visitorLinks = (
    <>
      <Button asChild variant="ghost">
        <Link href="/login">Log in</Link>
      </Button>
      <Button asChild>
        <Link href="/signup">Sign up</Link>
      </Button>
    </>
  );

  return (
    <HeaderBar>
      <nav aria-label="Main" className="ml-auto hidden items-center gap-1 md:flex">
        {links.slice(1).map((link) => (
          <Button asChild variant="ghost" key={link.href}>
            <Link href={link.href}>{link.label}</Link>
          </Button>
        ))}
        {user ? (
          <>
            <span className="max-w-40 truncate px-2 text-sm text-muted-foreground">{user.name}</span>
            {logOutButton}
          </>
        ) : (
          visitorLinks
        )}
      </nav>
      <div className="ml-auto md:hidden">
        {/* A new key when someone logs in or out, so the menu starts closed. */}
        <MobileMenu key={user?.id ?? "visitor"} links={links}>{user ? logOutButton : visitorLinks}</MobileMenu>
      </div>
    </HeaderBar>
  );
}

export function HeaderBar({ children }: { children?: React.ReactNode }) {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-3 px-4 md:px-6">
        <Link href="/" className="font-heading text-lg font-bold text-primary">
          DailyBasket
        </Link>
        {children}
      </div>
    </header>
  );
}
