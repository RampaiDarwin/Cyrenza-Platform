"use client";

import { Link } from "@/lib/navigation";

function LandingHeader({ showRequestAccess = true }: { showRequestAccess?: boolean }) {
  return (
    <header className="sticky top-0 z-50 w-full bg-white">
      <div className="mx-auto max-w-[76rem] px-4 md:px-6">
        <div className="flex h-16 items-center justify-between lg:h-20">
          <Link to="/" className="flex items-center" aria-label="Cyrenza home">
            <img
              src="/cyrenza-logo.svg"
              alt="Cyrenza"
              className="h-12 w-12"
            />
          </Link>

          {showRequestAccess && (
            <Link
              to="/contact/sales"
              className="inline-flex min-h-10 items-center bg-black px-4 py-2 text-[13px] font-medium tracking-[-0.03em] text-white transition-opacity hover:opacity-75 sm:px-5 sm:text-[14px]"
            >
              Request access
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default LandingHeader;
