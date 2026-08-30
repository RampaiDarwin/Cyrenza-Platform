"use client";

import { ArrowUpRight } from "lucide-react";

import { Link } from "@/lib/navigation";

const footerLinks = [
  { label: "Partnerships", href: "/partnerships" },
  { label: "Legal", href: "/legal" },
  { label: "Privacy", href: "/legal/privacy-policy" },
];

const Footer = () => {
  return (
    <footer className="bg-white">
      <div className="mx-auto flex max-w-[76rem] flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:py-10 md:px-6">
        <p className="text-[13px] font-normal tracking-[-0.025em] text-black">
          Copyright © 2026 Cyrenza, Inc. All rights reserved.
        </p>
        <nav
          aria-label="Footer navigation"
          className="group/footer flex flex-wrap gap-x-6 gap-y-2"
        >
          {footerLinks.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="group/link relative inline-flex items-center text-[13px] font-normal tracking-[-0.025em] text-black transition-opacity duration-200 group-hover/footer:opacity-30 group-focus-within/footer:opacity-30 hover:!opacity-100 focus-visible:!opacity-100"
            >
              {item.label}
              <ArrowUpRight
                aria-hidden="true"
                className="absolute -right-3.5 h-3 w-3 translate-x-[-0.125rem] translate-y-[0.125rem] opacity-0 transition-all duration-200 group-hover/link:translate-x-0 group-hover/link:translate-y-0 group-hover/link:opacity-100 group-focus-visible/link:translate-x-0 group-focus-visible/link:translate-y-0 group-focus-visible/link:opacity-100"
              />
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
