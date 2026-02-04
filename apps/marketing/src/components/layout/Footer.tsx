"use client";

import { Link } from '@/lib/navigation'
import { CookieSettingsLink } from '@/components/ui/CookieSettingsLink'

const Footer = () => {
  return (
    <footer className="bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top border - centered with limited width */}
        <div className="mx-auto border-t border-gray-100"></div>
        
        {/* Main Footer Content */}
        <div className="py-16 md:py-24 lg:py-32">
          <div className="flex flex-col lg:flex-row lg:justify-between gap-10 lg:gap-12">
            {/* Company Info */}
            <div className="lg:max-w-xs">
              <Link to="/" className="flex items-center mb-4">
                <span className="text-lg font-normal tracking-tighter text-black">Cyrenza</span>
              </Link>
              <p className="text-sm font-normal tracking-tighter text-gray-500">
                AI Knowledge Workers that transform how businesses operate.
              </p>
            </div>

            {/* Links - Grid on mobile, flex on desktop */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap gap-x-8 lg:gap-x-16 gap-y-8">
              {/* Platform */}
              <div>
                <h3 className="text-sm font-normal tracking-tighter text-black mb-4">Platform</h3>
                <ul className="space-y-2">
                  <li>
                    <Link to="/platform/sessions" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Sessions
                    </Link>
                  </li>
                  <li>
                    <Link to="/platform/records/vault" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Vault
                    </Link>
                  </li>
                  <li>
                    <Link to="/platform/records/artifacts" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Artifacts
                    </Link>
                  </li>
                  <li>
                    <Link to="/platform/records/encyclopedia" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Encyclopedia
                    </Link>
                  </li>
                  <li>
                    <Link to="/platform/records/sources" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Sources
                    </Link>
                  </li>
                  <li>
                    <Link to="/platform/integrations" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Integrations
                    </Link>
                  </li>
                  <li>
                    <Link to="/platform/models" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Model Support
                    </Link>
                  </li>
                  <li>
                    <Link to="/knowledge-workers" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      AI Knowledge Workers
                    </Link>
                  </li>
                  <li>
                    <Link to="/pricing" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Pricing
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Solutions */}
              <div>
                <h3 className="text-sm font-normal tracking-tighter text-black mb-4">Solutions</h3>
                <ul className="space-y-2">
                  <li>
                    <Link to="/solutions/business" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Business
                    </Link>
                  </li>
                  <li>
                    <Link to="/solutions/consulting" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Consulting
                    </Link>
                  </li>
                  <li>
                    <Link to="/solutions/finance" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Finance
                    </Link>
                  </li>
                  <li>
                    <Link to="/solutions/insurance" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Insurance
                    </Link>
                  </li>
                  <li>
                    <Link to="/solutions/legal" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Legal
                    </Link>
                  </li>
                  <li>
                    <Link to="/solutions/real-estate" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Real Estate
                    </Link>
                  </li>
                  <li>
                    <Link to="/solutions/commercial-real-estate" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Commercial Real Estate
                    </Link>
                  </li>
                  <li>
                    <Link to="/solutions/marketing" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Marketing
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Resources */}
              <div>
                <h3 className="text-sm font-normal tracking-tighter text-black mb-4">Resources</h3>
                <ul className="space-y-2">
                  <li>
                    <Link to="/resources/blog" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Blog
                    </Link>
                  </li>
                  <li>
                    <Link to="/resources/guides" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Guides
                    </Link>
                  </li>
                  <li>
                    <Link to="/resources/whitepapers" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Whitepapers
                    </Link>
                  </li>
                  <li>
                    <Link to="/resources/training" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Training
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Company */}
              <div>
                <h3 className="text-sm font-normal tracking-tighter text-black mb-4">Company</h3>
                <ul className="space-y-2">
                  <li>
                    <Link to="/company/about" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      About
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact/sales" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Contact Sales
                    </Link>
                  </li>
                  <li>
                    <Link to="/careers" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Careers
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Legal */}
              <div>
                <h3 className="text-sm font-normal tracking-tighter text-black mb-4">Legal</h3>
                <ul className="space-y-2">
                  <li>
                    <Link to="/terms" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Terms
                    </Link>
                  </li>
                  <li>
                    <Link to="/privacy" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Privacy
                    </Link>
                  </li>
                  <li>
                    <Link to="/cookies" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Cookies
                    </Link>
                  </li>
                  <li>
                    <Link to="/security" className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors">
                      Security
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-100 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs font-normal tracking-tighter text-gray-400">
            © 2025 Cyrenza AI. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a 
              href="https://x.com/cyrenza_ai" 
              className="text-xs font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              X
            </a>
            <a 
              href="https://linkedin.com/company/cyrenza-ai" 
              className="text-xs font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            <a 
              href="https://github.com/cyrenza-ai" 
              className="text-xs font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a 
              href="mailto:contact@cyrenza.com" 
              className="text-xs font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
            >
              Contact
            </a>
            <CookieSettingsLink className="text-xs font-normal tracking-tighter text-gray-400 hover:text-black transition-colors cursor-pointer" />
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
