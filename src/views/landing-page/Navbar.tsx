"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useAuth, dashboardHome } from "@/contexts/AuthContext";

// Links start with "/" so they also work from /courses
const navItems = [
  { label: "Home", href: "/" },
  { label: "About", href: "/#about" },
  { label: "Our Training", href: "/#training" },
  { label: "Courses", href: "/courses" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, role } = useAuth();

  // Logged-in users go to their dashboard instead of the auth page
  const cta = user && role ? { label: "Dashboard", href: dashboardHome[role] } : { label: "Join Us", href: "/auth" };

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-white/98">
      <nav
        aria-label="Main navigation"
        className="flex h-20 w-full items-center justify-between px-6 md:px-12 lg:px-20"
      >
        {/* Logo */}
        <Link href="/" aria-label="Hexel home">
          <Image
            className="w-36 object-contain"
            src="/assets/icons/logo-long.svg"
            alt="Hexel"
            width={160}
            height={60}
            priority
          />
        </Link>

        {/* Desktop links */}
        <ul className="m-0 hidden list-none items-center gap-8 p-0 lg:flex">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="font-rubik text-sm font-bold uppercase tracking-wide text-black no-underline transition-colors duration-200 hover:text-greenx"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop button */}
        <Link
          href={cta.href}
          className="hidden h-11 z-10 cursor-pointer items-center rounded-full bg-greenx px-7 font-rubik text-sm font-bold text-white no-underline transition-colors duration-200 hover:bg-black lg:inline-flex"
        >
          {cta.label}
        </Link>

        {/* Hamburger */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="flex h-11 w-11 items-center justify-center rounded-full text-black transition-colors hover:bg-black/5 lg:hidden"
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div
          id="mobile-menu"
          className="max-h-[calc(100vh-5rem)] overflow-y-auto bg-white px-6 pb-6 md:px-12 lg:hidden"
        >
          <ul className="m-0 flex list-none flex-col p-0">
            {navItems.map((item) => (
              <li key={item.href} className="border-t border-black/10">
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block py-4 font-rubik text-base font-bold uppercase tracking-wide text-black no-underline hover:text-greenx"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href={cta.href}
            onClick={() => setOpen(false)}
            className="mt-2 flex h-12 items-center justify-center rounded-full bg-greenx font-rubik text-sm font-bold text-white no-underline"
          >
            {cta.label}
          </Link>
        </div>
      )}
    </header>
  );
}
