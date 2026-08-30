"use client";

import { Link } from "@/lib/navigation";

const legalLinks = [
  { label: "Legal", href: "/legal" },
  { label: "Privacy", href: "/legal/privacy" },
  { label: "Terms", href: "/legal/terms" },
  { label: "Cookies", href: "/legal/cookies" },
  { label: "AI Policy", href: "/legal/ai-policy" },
];

const Footer = () => {
  return (
    <footer className="bg-white">
      <nav
        aria-label="Legal"
        className="mx-auto flex max-w-[76rem] flex-wrap gap-x-6 gap-y-2 px-4 py-8 sm:py-10 md:px-6"
      >
        {legalLinks.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className="text-[13px] font-normal tracking-[-0.025em] text-black transition-opacity hover:opacity-50"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
};

export default Footer;
