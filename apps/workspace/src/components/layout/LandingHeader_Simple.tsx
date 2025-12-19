import React from 'react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { TalkToSalesButtonCompact } from '@/components/ui/talk-to-sales-button'
import { Menu, X } from 'lucide-react'
import cyrenzaLogo from '@/assets/cyrenza-logo.svg'

const LandingHeader = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const navigate = useNavigate()

  const handleSolutionsClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Check if we're already on the landing page
    if (window.location.pathname === '/') {
      e.preventDefault();
      const element = document.getElementById('solutions');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    // Otherwise, let React Router handle navigation to landing page with hash
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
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
              to="/#solutions" 
              onClick={handleSolutionsClick}
              className="text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              Solutions
            </Link>
            <Link 
              to="/company/blog" 
              className="text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              Resources
            </Link>
            <Link 
              to="/pricing" 
              className="text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              Pricing
            </Link>
          </nav>

          {/* Desktop CTA Buttons */}
          <motion.div 
            className="hidden md:flex items-center space-x-4"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut', delay: 0.1 }}
          >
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
                  to="/#solutions"
                  onClick={(e) => {
                    handleSolutionsClick(e);
                    setIsMobileMenuOpen(false);
                  }}
                  className="block text-sm font-medium text-foreground hover:text-primary transition-colors py-2"
                >
                  Solutions
                </Link>
                <Link
                  to="/company/blog"
                  className="block text-sm font-medium text-foreground hover:text-primary transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Resources
                </Link>
                <Link
                  to="/pricing"
                  className="block text-sm font-medium text-foreground hover:text-primary transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Pricing
                </Link>
              </div>

              {/* Mobile CTA */}
              <div className="pt-4 border-t border-border">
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
