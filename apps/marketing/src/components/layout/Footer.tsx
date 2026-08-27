"use client";

import { Link } from "@/lib/navigation";
import { CookieSettingsLink } from "@/components/ui/CookieSettingsLink";

const Footer = () => {
  return (
    <footer className="bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto border-t border-gray-100" />
        <div className="py-16 md:py-24 lg:py-32">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-12 lg:gap-16">
            <div>
              <Link to="/" className="flex items-center">
                <span className="text-xl font-normal tracking-[-0.025em] text-black">Cyrenza</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-12 sm:gap-x-16 lg:gap-x-20 xl:gap-x-24 gap-y-10 lg:w-1/2">
              <div>
                <h3 className="footer-section-heading text-[13px] font-normal uppercase tracking-[-0.03em] mb-4">Company</h3>
                <ul className="space-y-2">
                  <li><Link to="/company/about" className="text-[15px] text-black hover:text-gray-500 transition-colors">Company</Link></li>
                  <li><Link to="/careers" className="text-[15px] text-black hover:text-gray-500 transition-colors">Careers</Link></li>
                  <li><Link to="/contact/sales" className="text-[15px] text-black hover:text-gray-500 transition-colors">Request access</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="footer-section-heading text-[13px] font-normal uppercase tracking-[-0.03em] mb-4">Legal</h3>
                <ul className="space-y-2">
                  <li><Link to="/legal/privacy" className="text-[15px] text-black hover:text-gray-500 transition-colors">Privacy</Link></li>
                  <li><Link to="/legal/terms" className="text-[15px] text-black hover:text-gray-500 transition-colors">Terms</Link></li>
                  <li><Link to="/legal/cookies" className="text-[15px] text-black hover:text-gray-500 transition-colors">Cookies</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="footer-section-heading text-[13px] font-normal uppercase tracking-[-0.03em] mb-4">Access</h3>
                <ul className="space-y-2">
                  <li><a href="https://app.cyrenza.com/auth/login" className="text-[15px] text-black hover:text-gray-500 transition-colors">Client sign in</a></li>
                  <li><a href="mailto:contact@cyrenza.com" className="text-[15px] text-black hover:text-gray-500 transition-colors">Contact</a></li>
                  <li><a href="https://linkedin.com/company/cyrenza-ai" target="_blank" rel="noopener noreferrer" className="text-[15px] text-black hover:text-gray-500 transition-colors">LinkedIn</a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[13px] font-normal tracking-[-0.025em] text-black">© 2026 Cyrenza, Inc. All rights reserved.</p>
          <CookieSettingsLink className="text-[13px] font-normal tracking-[-0.025em] text-black hover:text-gray-500 transition-colors cursor-pointer" />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
