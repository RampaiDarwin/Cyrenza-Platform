import { Link } from 'react-router-dom'
import { Twitter, Linkedin, Github, Mail } from 'lucide-react'
import cyrenzaLogo from '@/assets/cyrenza-logo.svg'

const Footer = () => {
  return (
    <footer className="bg-background border-t border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-12 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
            {/* Company Info */}
            <div className="lg:col-span-2">
              <Link to="/" className="flex items-center space-x-3 mb-4">
                <img 
                  src={cyrenzaLogo} 
                  alt="Cyrenza" 
                  className="h-8 w-8"
                />
                <span className="font-bold text-xl text-foreground">Cyrenza</span>
              </Link>
              <p className="text-muted-foreground mb-6 max-w-md">
                Revolutionizing business operations with AI employees. Build your intelligent workforce and scale without limits.
              </p>
              <div className="flex space-x-4">
                <a 
                  href="https://twitter.com/cyrenza" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Twitter className="h-5 w-5" />
                </a>
                <a 
                  href="https://linkedin.com/company/cyrenza" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Linkedin className="h-5 w-5" />
                </a>
                <a 
                  href="https://github.com/cyrenza" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github className="h-5 w-5" />
                </a>
                <a 
                  href="mailto:hello@cyrenza.com" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Mail className="h-5 w-5" />
                </a>
              </div>
            </div>

            {/* AI Employees */}
            <div>
              <h3 className="font-semibold text-foreground mb-4">AI Employees</h3>
              <ul className="space-y-3">
                <li>
                  <Link to="/ai-employees/customer-support" className="text-muted-foreground hover:text-foreground transition-colors">
                    Customer Support
                  </Link>
                </li>
                <li>
                  <Link to="/ai-employees/data-analysis" className="text-muted-foreground hover:text-foreground transition-colors">
                    Data Analysis
                  </Link>
                </li>
                <li>
                  <Link to="/ai-employees/content-creation" className="text-muted-foreground hover:text-foreground transition-colors">
                    Content Creation
                  </Link>
                </li>
                <li>
                  <Link to="/ai-employees/sales-automation" className="text-muted-foreground hover:text-foreground transition-colors">
                    Sales Automation
                  </Link>
                </li>
                <li>
                  <Link to="/ai-employees/research" className="text-muted-foreground hover:text-foreground transition-colors">
                    Research & Insights
                  </Link>
                </li>
              </ul>
            </div>

            {/* Solutions */}
            <div>
              <h3 className="font-semibold text-foreground mb-4">Solutions</h3>
              <ul className="space-y-3">
                <li>
                  <Link to="/solutions/startups" className="text-muted-foreground hover:text-foreground transition-colors">
                    For Startups
                  </Link>
                </li>
                <li>
                  <Link to="/solutions/enterprise" className="text-muted-foreground hover:text-foreground transition-colors">
                    For Enterprise
                  </Link>
                </li>
                <li>
                  <Link to="/solutions/agencies" className="text-muted-foreground hover:text-foreground transition-colors">
                    For Agencies
                  </Link>
                </li>
                <li>
                  <Link to="/solutions/ecommerce" className="text-muted-foreground hover:text-foreground transition-colors">
                    For E-commerce
                  </Link>
                </li>
                <li>
                  <Link to="/integrations" className="text-muted-foreground hover:text-foreground transition-colors">
                    Integrations
                  </Link>
                </li>
              </ul>
            </div>

            {/* Resources & Support */}
            <div>
              <h3 className="font-semibold text-foreground mb-4">Resources</h3>
              <ul className="space-y-3">
                <li>
                  <Link to="/docs" className="text-muted-foreground hover:text-foreground transition-colors">
                    Documentation
                  </Link>
                </li>
                <li>
                  <Link to="/case-studies" className="text-muted-foreground hover:text-foreground transition-colors">
                    Case Studies
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="text-muted-foreground hover:text-foreground transition-colors">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link to="/help" className="text-muted-foreground hover:text-foreground transition-colors">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link to="/api" className="text-muted-foreground hover:text-foreground transition-colors">
                    API Reference
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6">
              <p className="text-muted-foreground text-sm">
                © 2025 Cyrenza. All rights reserved.
              </p>
              <div className="flex items-center space-x-6">
                <Link to="/privacy" className="text-muted-foreground hover:text-foreground text-sm transition-colors">
                  Privacy Policy
                </Link>
                <Link to="/terms" className="text-muted-foreground hover:text-foreground text-sm transition-colors">
                  Terms of Service
                </Link>
                <Link to="/security" className="text-muted-foreground hover:text-foreground text-sm transition-colors">
                  Security
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
