import { Link } from 'react-router-dom'
import { Twitter, Linkedin, Github, Mail } from 'lucide-react'
import cyrenzaLogo from '@/assets/cyrenza-logo.svg'
import { CookieSettingsLink } from '@/components/ui/CookieSettingsLink'

const Footer = () => {
  return (
    <footer className="bg-background relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-16 lg:py-20 border-t border-border">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 lg:gap-3">
            {/* Company Info */}
            <div className="lg:col-span-3">
              <Link to="/" className="flex items-center space-x-3 mb-4">
                <img 
                  src={cyrenzaLogo} 
                  alt="Cyrenza" 
                  className="h-8 w-8"
                />
                <span className="heading-tertiary text-foreground">Cyrenza</span>
              </Link>
                            <p className="text-muted-foreground mb-6 text-body-small">
                Transform your business with 62+ specialized<br />
                AI Knowledge Workers across 8 industries.<br />
                Experience the future of work with intelligent automation.
              </p>
              <div className="flex space-x-4">
                <a 
                  href="https://x.com/cyrenza_ai" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow us on X (Twitter)"
                >
                  <Twitter className="h-5 w-5" />
                </a>
                <a 
                  href="https://linkedin.com/company/cyrenza-ai" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Connect with us on LinkedIn"
                >
                  <Linkedin className="h-5 w-5" />
                </a>
                <a 
                  href="https://github.com/cyrenza-ai" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="View our code on GitHub"
                >
                  <Github className="h-5 w-5" />
                </a>
                <a 
                  href="mailto:contact@cyrenza.com" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Send us an email"
                >
                  <Mail className="h-5 w-5" />
                </a>
              </div>
            </div>

            {/* Solutions */}
            <div>
              <h3 className="font-semibold text-foreground mb-3 tracking-tight">Solutions</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/solutions" className="text-muted-foreground hover:text-foreground transition-colors text-sm tracking-tight">
                    Industry Solutions
                  </Link>
                </li>
                <li>
                  <Link to="/knowledge-workers" className="text-muted-foreground hover:text-foreground transition-colors text-sm tracking-tight">
                    AI Knowledge Workers
                  </Link>
                </li>
                <li>
                  <Link to="/integrations" className="text-muted-foreground hover:text-foreground transition-colors text-sm tracking-tight">
                    Integrations
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h3 className="font-semibold text-foreground mb-3 tracking-tight">Company</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/about" className="text-muted-foreground hover:text-foreground transition-colors text-sm tracking-tight">
                    About Cyrenza
                  </Link>
                </li>
                <li>
                  <Link to="/pricing" className="text-muted-foreground hover:text-foreground transition-colors text-sm tracking-tight">
                    Pricing Plans
                  </Link>
                </li>
                <li>
                  <Link to="/blogs" className="text-muted-foreground hover:text-foreground transition-colors text-sm tracking-tight">
                    Blog & Insights
                  </Link>
                </li>
                <li>
                                    <Link to="/contact/sales" className="text-muted-foreground hover:text-foreground transition-colors text-sm tracking-tight">
                    Talk to Sales
                  </Link>
                </li>
              </ul>
            </div>

            {/* Terms & Policies */}
            <div>
              <h3 className="font-semibold text-foreground mb-3 tracking-tight">Terms & Policies</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/terms" className="text-muted-foreground hover:text-foreground transition-colors text-sm tracking-tight">
                    Terms of Use
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="text-muted-foreground hover:text-foreground transition-colors text-sm tracking-tight">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/cookies" className="text-muted-foreground hover:text-foreground transition-colors text-sm tracking-tight">
                    Cookie Policy
                  </Link>
                </li>
                <li>
                  <Link to="/security" className="text-muted-foreground hover:text-foreground transition-colors text-sm tracking-tight">
                    Security Policy
                  </Link>
                </li>
                <li>
                  <CookieSettingsLink className="text-muted-foreground hover:text-foreground transition-colors text-sm tracking-tight" />
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border py-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
            <p className="text-muted-foreground text-sm tracking-tight">
              Copyright © 2025 Cyrenza (Pty) Ltd. All Rights Reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
