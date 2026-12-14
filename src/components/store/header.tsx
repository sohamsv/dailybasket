import Link from "next/link";
import { Suspense } from "react";
import { logOut } from "@/actions/auth";
import { MobileMenu } from "@/components/store/mobile-menu";
import { SearchBox, SearchForm } from "@/components/store/search-box";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth";
import { getCart } from "@/lib/catalogue";

export async function Header() {
  const { user } = await getSession();
  const cart = await getCart();
  const count = cart ? [...cart.values()].reduce((sum, quantity) => sum + quantity, 0) : 0;
  const cartCount = cart && (
    <Link href="/cart" className="flex h-11 items-center px-2 text-sm font-medium whitespace-nowrap" aria-label={`Cart, ${count} items`}>
      Cart ({count})
    </Link>
  );
  const links = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Products" },
    ...(user ? [{ href: "/recipe", label: "Recipe" }, { href: "/orders", label: "Orders" }] : []),
    ...(user?.isAdmin ? [{ href: "/admin/products", label: "Admin" }] : []),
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
        {cartCount}
        {/* A new key when someone logs in or out, so the menu starts closed. */}
        <MobileMenu key={user?.id ?? "visitor"} links={links}>{user ? logOutButton : visitorLinks}</MobileMenu>
      </div>
    </HeaderBar>
  );
}

export function HeaderBar({ children }: { children?: React.ReactNode }) {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex min-h-16 w-full max-w-[1200px] flex-wrap items-center gap-x-3 px-4 md:flex-nowrap md:px-6">
        <Link href="/" className="flex h-16 items-center font-heading text-lg font-bold text-primary">
          DailyBasket
        </Link>
        <Suspense fallback={<SearchForm />}>
          <SearchBox />
        </Suspense>
        {children}
      </div>
    </header>
  );
}
