import Link from "next/link";
import { Suspense } from "react";
import { logOut } from "@/actions/auth";
import { MobileMenu } from "@/components/store/mobile-menu";
import { SearchBox, SearchForm } from "@/components/store/search-box";
import { ThemeToggle } from "@/components/store/theme-toggle";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth";
import { getCart } from "@/lib/catalogue";

export async function Header() {
  const { user } = await getSession();
  const cart = await getCart();
  const count = cart ? [...cart.values()].reduce((sum, quantity) => sum + quantity, 0) : 0;
  const cartCount = cart && (
    <Link href="/cart" className="flex h-11 items-center rounded-xl bg-primary px-4 text-sm font-bold whitespace-nowrap text-primary-foreground hover:bg-primary-hover" aria-label={`Cart, ${count} items`}>
      Cart ({count})
    </Link>
  );
  const links = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Products" },
    ...(user ? [{ href: "/recipe", label: "Recipe" }, { href: "/wishlist", label: "Saved" }, { href: "/orders", label: "Orders" }] : []),
    ...(user?.isAdmin ? [{ href: "/admin", label: "Admin" }] : []),
  ];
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
        <ThemeToggle />
        {user ? (
          <>
            {cartCount}
            <span className="hidden max-w-40 truncate px-2 text-sm text-muted-foreground lg:inline">{user.name}</span>
            {logOutButton}
          </>
        ) : (
          visitorLinks
        )}
      </nav>
      <div className="ml-auto flex items-center gap-2 md:hidden">
        <ThemeToggle />
        {cartCount}
        {/* A new key when someone logs in or out, so the menu starts closed. */}
        <MobileMenu key={user?.id ?? "visitor"} links={links}>{user ? logOutButton : visitorLinks}</MobileMenu>
      </div>
    </HeaderBar>
  );
}

export function HeaderBar({ children }: { children?: React.ReactNode }) {
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex min-h-16 w-full max-w-[1200px] flex-wrap items-center gap-x-3 px-4 md:flex-nowrap md:px-6">
        <Link href="/" className="flex h-16 items-center font-heading text-2xl font-extrabold tracking-tight">
          Daily<span className="text-primary">Basket</span>
        </Link>
        <Suspense fallback={<SearchForm />}>
          <SearchBox />
        </Suspense>
        {children}
      </div>
    </header>
  );
}
