"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, useNavigate } from "@/lib/navigation";

const navItems = [
  { label: "Work", href: "/#work" },
  { label: "Company", href: "/company/about" },
  { label: "Careers", href: "/careers" },
];

function LandingHeader({ overlay = false }: { overlay?: boolean }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const headerTextClass = overlay
    ? "text-white hover:opacity-75"
    : "text-black hover:opacity-75";

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousRootOverflow = document.documentElement.style.overflow;
    const previousRootOverflowY = document.documentElement.style.overflowY;
    const previousBodyOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };

    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.overflowY = "hidden";
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.documentElement.style.overflow = previousRootOverflow;
      document.documentElement.style.overflowY = previousRootOverflowY;
      document.body.style.overflow = previousBodyOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isMobileMenuOpen]);

  const goHome = () => {
    if (window.location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    navigate("/");
  };

  return (
    <>
      <header
        className={`${
          overlay
            ? "absolute top-0 bg-transparent"
            : "sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
        } z-50 w-full`}
      >
        <div className="mx-auto max-w-[78rem] px-4 sm:px-6">
          <div className="flex h-20 items-center lg:h-24">
            <div className="shrink-0">
              <button
                type="button"
                onClick={goHome}
                className="flex items-center"
                aria-label="Cyrenza home"
              >
                <img
                  src="/cyrenza-logo.svg"
                  alt="Cyrenza"
                  className={`h-8 w-8 ${overlay ? "brightness-0 invert" : ""}`}
                />
              </button>
            </div>

            <nav className="ml-12 hidden items-center gap-8 md:flex lg:ml-16 lg:gap-10">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  className={`text-[15px] font-normal tracking-[-0.03em] transition-opacity ${headerTextClass}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="ml-auto hidden items-center md:flex">
              <a
                href="https://app.cyrenza.com/auth/login"
                className={`text-[15px] font-normal tracking-[-0.03em] transition-opacity ${headerTextClass}`}
              >
                Sign in
              </a>
              <Link
                to="/contact/sales"
                className={`ml-7 inline-flex min-h-10 items-center whitespace-nowrap px-5 py-2 text-[14px] font-medium tracking-[-0.03em] transition-opacity hover:opacity-80 ${
                  overlay ? "bg-white text-black" : "bg-black text-white"
                }`}
              >
                Request access
              </Link>
            </div>

            <Link
              to="/contact/sales"
              className={`ml-auto inline-flex min-h-9 items-center px-3 py-2 text-[12px] font-medium tracking-[-0.03em] sm:px-4 md:hidden ${
                overlay ? "bg-white text-black" : "bg-black text-white"
              }`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Request access
            </Link>

            <button
              type="button"
              className={`-mr-2 ml-2 p-2 transition-opacity hover:opacity-75 md:hidden ${
                overlay ? "text-white" : "text-black"
              }`}
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      <div
        className={`fixed inset-x-0 bottom-0 top-20 z-[9999] overflow-y-auto border-t border-white bg-black transition-all duration-200 md:hidden ${
          isMobileMenuOpen
            ? "visible opacity-100"
            : "invisible pointer-events-none opacity-0"
        }`}
      >
        <div className="mx-auto max-w-[78rem] px-4 py-6 sm:px-6">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              className="block border-b border-white py-4 text-[17px] font-normal tracking-[-0.03em] text-white transition-opacity hover:opacity-75"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}

          <div className="space-y-3 pt-6">
            <a
              href="https://app.cyrenza.com/auth/login"
              className="block w-full border border-white py-3 text-center text-base font-normal tracking-[-0.03em] text-white transition-opacity hover:opacity-75"
            >
              Sign in
            </a>
            <Link
              to="/contact/sales"
              className="block w-full bg-white py-3 text-center text-base font-medium tracking-[-0.03em] text-black transition-opacity hover:opacity-80"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Request access
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default LandingHeader;
