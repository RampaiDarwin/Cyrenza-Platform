import { Link } from 'react-router-dom'
import { Twitter, Linkedin, Github, Mail } from 'lucide-react'
import cyrenzaLogo from '@/assets/cyrenza-logo.svg'

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200">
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
                <span className="font-bold text-xl text-gray-900">Cyrenza</span>
              </Link>
              <p className="text-gray-600 mb-6 max-w-md">
                Revolutionizing business operations with AI employees. Build your intelligent workforce and scale without limits.
              </p>
              <div className="flex space-x-4">
                <a 
                  href="https://twitter.com/cyrenza" 
                  className="text-gray-500 hover:text-gray-900 transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Twitter className="h-5 w-5" />
                </a>
                <a 
                  href="https://linkedin.com/company/cyrenza" 
                  className="text-gray-500 hover:text-gray-900 transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Linkedin className="h-5 w-5" />
                </a>
                <a 
                  href="https://github.com/cyrenza" 
                  className="text-gray-500 hover:text-gray-900 transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github className="h-5 w-5" />
                </a>
                <a 
                  href="mailto:hello@cyrenza.com" 
                  className="text-gray-500 hover:text-gray-900 transition-colors"
                >
                  <Mail className="h-5 w-5" />
                </a>
              </div>
            </div>

            {/* AI Employees */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">AI Employees</h3>
              <ul className="space-y-3">
                <li>
                  <Link to="/ai-employees/customer-support" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Customer Support
                  </Link>
                </li>
                <li>
                  <Link to="/ai-employees/data-analysis" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Data Analysis
                  </Link>
                </li>
                <li>
                  <Link to="/ai-employees/content-creation" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Content Creation
                  </Link>
                </li>
                <li>
                  <Link to="/ai-employees/sales-automation" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Sales Automation
                  </Link>
                </li>
                <li>
                  <Link to="/ai-employees/research" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Research & Insights
                  </Link>
                </li>
              </ul>
            </div>

            {/* Solutions */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Solutions</h3>
              <ul className="space-y-3">
                <li>
                  <Link to="/solutions/startups" className="text-gray-600 hover:text-gray-900 transition-colors">
                    For Startups
                  </Link>
                </li>
                <li>
                  <Link to="/solutions/enterprise" className="text-gray-600 hover:text-gray-900 transition-colors">
                    For Enterprise
                  </Link>
                </li>
                <li>
                  <Link to="/solutions/agencies" className="text-gray-600 hover:text-gray-900 transition-colors">
                    For Agencies
                  </Link>
                </li>
                <li>
                  <Link to="/solutions/ecommerce" className="text-gray-600 hover:text-gray-900 transition-colors">
                    For E-commerce
                  </Link>
                </li>
                <li>
                  <Link to="/integrations" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Integrations
                  </Link>
                </li>
              </ul>
            </div>

            {/* Resources & Support */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Resources</h3>
              <ul className="space-y-3">
                <li>
                  <Link to="/docs" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Documentation
                  </Link>
                </li>
                <li>
                  <Link to="/case-studies" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Case Studies
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link to="/help" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link to="/api" className="text-gray-600 hover:text-gray-900 transition-colors">
                    API Reference
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-200 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6">
              <p className="text-gray-500 text-sm">
                © 2025 Cyrenza. All rights reserved.
              </p>
              <div className="flex items-center space-x-6">
                <Link to="/privacy" className="text-gray-500 hover:text-gray-900 text-sm transition-colors">
                  Privacy Policy
                </Link>
                <Link to="/terms" className="text-gray-500 hover:text-gray-900 text-sm transition-colors">
                  Terms of Service
                </Link>
                <Link to="/security" className="text-gray-500 hover:text-gray-900 text-sm transition-colors">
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
