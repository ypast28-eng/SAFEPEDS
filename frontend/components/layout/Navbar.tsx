"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Activity } from "lucide-react";
import { Button } from "@/components/ui";
import { APP_BRAND_MARK, MARKETING_NAV_LINKS } from "@/lib/constants";
import { cn } from "@/utils/cn";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group" onClick={closeMobile}>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 border border-primary/30 group-hover:bg-primary/25 transition-colors">
            <Activity className="h-4 w-4 text-primary" />
          </div>
          <span className="text-base font-bold tracking-tight">
            <span className="text-foreground">{APP_BRAND_MARK.prefix}</span>
            <span className="text-primary">{APP_BRAND_MARK.suffix}</span>
          </span>
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-8">
          {MARKETING_NAV_LINKS.map((link) => {
            const isCurrentPricing = link.href === "/pricing" && pathname === "/pricing";
            if (isCurrentPricing) {
              return (
                <span
                  key={link.href}
                  className="text-sm text-foreground font-medium"
                  aria-current="page"
                >
                  {link.label}
                </span>
              );
            }
            return (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-muted hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Login
            </Button>
          </Link>
          <Link href="/signup">
            <Button variant="primary" size="sm">
              Get Started
            </Button>
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden p-2 text-muted hover:text-foreground"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile menu */}
      <div
        className={cn(
          "md:hidden border-t border-border/50 bg-background/95 backdrop-blur-xl overflow-hidden transition-all duration-300",
          mobileOpen ? "max-h-64 opacity-100" : "max-h-0 opacity-0 pointer-events-none"
        )}
      >
        <div className="px-4 py-4 space-y-1">
          {MARKETING_NAV_LINKS.map((link) => {
            const isCurrentPricing = link.href === "/pricing" && pathname === "/pricing";
            if (isCurrentPricing) {
              return (
                <span
                  key={link.href}
                  className="block py-2 text-sm text-foreground font-medium"
                  aria-current="page"
                >
                  {link.label}
                </span>
              );
            }
            return (
              <Link
                key={link.href}
                href={link.href}
                className="block py-2 text-sm text-muted hover:text-foreground"
                onClick={closeMobile}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-3 flex flex-col gap-2">
            <Link href="/login" onClick={closeMobile}>
              <Button variant="outline" size="sm" fullWidth>
                Login
              </Button>
            </Link>
            <Link href="/signup" onClick={closeMobile}>
              <Button variant="primary" size="sm" fullWidth>
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
