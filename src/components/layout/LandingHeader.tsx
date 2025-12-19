import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { TalkToSalesButtonCompact } from '@/components/ui/talk-to-sales-button'
import { Menu, X } from 'lucide-react'
import cyrenzaLogo from '@/assets/cyrenza-logo.svg'

const LandingHeader = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Desktop Navigation - Left Aligned */}
          <div className="flex items-center space-x-32">
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <button 
                onClick={() => {
                  // If we're on the landing page, scroll to top
                  if (window.location.pathname === '/') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    // If we're on other marketing pages, navigate to landing page with state to prevent workspace redirect
                    navigate('/', { state: { stayOnLanding: true } });
                  }
                }}
                className="flex items-center"
              >
                <img 
                  src={cyrenzaLogo} 
                  alt="Cyrenza" 
                  className="h-12 w-12"
                />
              </button>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
            <Link 
              to="/solutions" 
              className="text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors"
            >
              Solutions
            </Link>
            <Link 
              to="/knowledge-workers" 
              className="text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors"
            >
              Knowledge Workers
            </Link>
            <Link 
              to="/company/features" 
              className="text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors"
            >
              Features
            </Link>
            <Link 
              to="/company/blog" 
              className="text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors"
            >
              Blog
            </Link>
            <Link 
              to="/pricing" 
              className="text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors"
            >
              Pricing
            </Link>
          </nav>
          </div>

          {/* Desktop CTA Buttons */}
          <motion.div 
            className="hidden md:flex items-center space-x-6"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut', delay: 0.1 }}
          >
            <Link 
              to="/auth/login" 
              className="text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors"
            >
              Log in
            </Link>
            <Link 
              to="/auth/register" 
              className="text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors"
            >
              Sign up
            </Link>
            <TalkToSalesButtonCompact />
          </motion.div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 -mr-2 text-foreground hover:text-primary transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-background border-t border-border"
          >
            <div className="container mx-auto px-4 py-4 space-y-4">
              {/* Mobile Navigation Links */}
              <div className="space-y-3">
                <Link
                  to="/solutions"
                  className="block text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Solutions
                </Link>
                <Link
                  to="/knowledge-workers"
                  className="block text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Knowledge Workers
                </Link>
                <Link
                  to="/company/features"
                  className="block text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Features
                </Link>
                <Link
                  to="/company/blog"
                  className="block text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Blog
                </Link>
                <Link
                  to="/pricing"
                  className="block text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Pricing
                </Link>
              </div>

              {/* Mobile CTA */}
              <div className="pt-4 border-t border-border space-y-3">
                <Link
                  to="/auth/login"
                  className="block text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Log in
                </Link>
                <Link
                  to="/auth/register"
                  className="block text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Sign up
                </Link>
                <TalkToSalesButtonCompact />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default LandingHeader
