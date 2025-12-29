import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronDown, ChevronRight } from 'lucide-react'
import cyrenzaLogo from '@/assets/cyrenza-logo.svg'

// Smooth spring animation config
const springTransition = {
  type: "spring" as const,
  stiffness: 400,
  damping: 30,
}

const smoothEase = {
  duration: 0.4,
  ease: [0.25, 0.1, 0.25, 1] as const, // cubic-bezier for smooth feel
}

// Dropdown content for each navigation item
const dropdownContent: Record<string, { items: Array<{ label: string; href: string; subItems?: Array<{ label: string; href: string }> }> }> = {
  Platform: {
    items: [
      { label: 'Chat', href: '/platform/chat' },
      { label: 'Vault', href: '/platform/records/vault' },
      { label: 'Artifacts', href: '/platform/records/artifacts' },
      { label: 'Encyclopedia', href: '/platform/records/encyclopedia' },
      { label: 'Sources', href: '/platform/records/sources' },
    ]
  },
  Solutions: {
    items: [
      { label: 'Business', href: '/solutions/business' },
      { label: 'Consulting', href: '/solutions/consulting' },
      { label: 'Insurance', href: '/solutions/insurance' },
      { label: 'Finance', href: '/solutions/finance' },
      { label: 'Legal', href: '/solutions/legal' },
      { label: 'Real Estate', href: '/solutions/real-estate' },
      { label: 'Commercial Real Estate', href: '/solutions/commercial-real-estate' },
      { label: 'Marketing', href: '/solutions/marketing' },
    ]
  },
  'Knowledge Workers': {
    items: []
  },
  Resources: {
    items: [
      { label: 'Blog', href: '/resources/blog' },
      { label: 'Training', href: '/resources/training' },
      { label: 'Guides', href: '/resources/guides' },
      { label: 'Whitepapers & Briefs', href: '/resources/whitepapers' },
      { label: 'Architecture References', href: '/resources/architecture' },
      { label: 'Governance & Compliance Explainers', href: '/resources/governance' },
      { label: 'Industry Reference Notes', href: '/resources/industry-notes' },
      { label: 'Downloads', href: '/resources/downloads' },
    ]
  }
}

// Navigation items with dropdown support
const navItems = [
  { label: 'Platform', href: '/platform', hasDropdown: true },
  { label: 'Solutions', href: '/solutions', hasDropdown: true },
  { label: 'Knowledge Workers', href: '/knowledge-workers', hasDropdown: false },
  { label: 'Resources', href: '/resources', hasDropdown: true },
]

const LandingHeader = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)
  const navigate = useNavigate()
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const handleMouseEnter = (label: string) => {
    // Clear any pending close timeout
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current)
      closeTimeoutRef.current = null
    }
    // Reset hovered item when switching dropdowns
    if (activeDropdown !== label) {
      setHoveredItem(null)
    }
    setActiveDropdown(label)
  }

  const handleMouseLeaveNav = () => {
    // Add a small delay before closing to allow movement to dropdown
    closeTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null)
    }, 100)
  }

  const handleDropdownMouseEnter = () => {
    // Clear close timeout when entering dropdown
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current)
      closeTimeoutRef.current = null
    }
  }

  const handleDropdownMouseLeave = () => {
    setActiveDropdown(null)
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Desktop Navigation - Left Aligned */}
          <div className="flex items-center space-x-32">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ ...smoothEase, duration: 0.5 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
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
              {navItems.map((item, index) => (
                item.hasDropdown ? (
                  <motion.div 
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => handleMouseEnter(item.label)}
                    onMouseLeave={handleMouseLeaveNav}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...smoothEase, delay: 0.1 + index * 0.05 }}
                  >
                    <button
                      className={`flex items-center gap-1 text-sm font-normal tracking-tighter transition-colors ${
                        activeDropdown === item.label ? 'text-primary' : 'text-gray-500 hover:text-primary'
                      }`}
                    >
                      {item.label}
                      <motion.div
                        animate={{ rotate: activeDropdown === item.label ? 180 : 0 }}
                        transition={springTransition}
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </motion.div>
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...smoothEase, delay: 0.1 + index * 0.05 }}
                  >
                    <Link
                      to={item.href}
                      className="text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors"
                      onMouseEnter={() => setActiveDropdown(null)}
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                )
              ))}
            </nav>
          </div>

          {/* Desktop CTA Buttons */}
          <motion.div 
            className="hidden md:flex items-center space-x-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...smoothEase, duration: 0.5, delay: 0.1 }}
          >
            <a 
              href="https://app.cyrenza.com/auth/login"
              className="text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors"
            >
              Log in
            </a>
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

      {/* Full-width Dropdown Panel - stays open when switching between dropdowns */}
      <AnimatePresence>
        {activeDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={smoothEase}
            className="absolute left-0 right-0 top-full w-full bg-white/95 backdrop-blur-md border-t border-gray-100/80 hidden md:block overflow-hidden"
            style={{ minHeight: '55vh' }}
            onMouseEnter={handleDropdownMouseEnter}
            onMouseLeave={handleDropdownMouseLeave}
          >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 flex justify-center">
              {/* Animate only the content when switching between dropdowns */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDropdown}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                >
              {dropdownContent[activeDropdown]?.items.length > 0 ? (
                <div className="flex justify-center gap-16">
                  {/* Main items */}
                  <div 
                    className="flex flex-col gap-6"
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    {dropdownContent[activeDropdown].items.map((item) => (
                      <div 
                        key={item.label}
                        onMouseEnter={() => setHoveredItem(item.label)}
                        className={`transition-opacity duration-300 ${
                          hoveredItem && hoveredItem !== item.label ? 'opacity-30' : 'opacity-100'
                        }`}
                      >
                        <Link
                          to={item.href}
                          className="text-lg font-normal tracking-tighter text-gray-900 hover:text-primary transition-all duration-200 flex items-center gap-2 hover:translate-x-1"
                        >
                          {item.label}
                          {item.subItems && <ChevronRight className="w-4 h-4 text-gray-400" />}
                        </Link>
                        {/* Sub-items */}
                        {item.subItems && (
                          <div className="ml-4 mt-3 flex flex-col gap-3">
                            {item.subItems.map((subItem) => (
                              <Link
                                key={subItem.label}
                                to={subItem.href}
                                className="text-base font-normal tracking-tighter text-gray-500 hover:text-primary transition-all duration-200 block hover:translate-x-1"
                              >
                                {subItem.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-400 text-sm font-normal tracking-tighter py-20">
                  {activeDropdown} content coming soon
                </div>
              )}
                </motion.div>
              </AnimatePresence>
            </div>
            {/* Bottom fade gradient */}
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white/95 via-white/70 to-transparent pointer-events-none" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={springTransition}
            className="md:hidden bg-background border-t border-border overflow-hidden"
          >
            <div className="container mx-auto px-4 py-4 space-y-4">
              {/* Mobile Navigation Links */}
              <div className="space-y-3">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.href}
                    className="block text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              {/* Mobile CTA */}
              <div className="pt-4 border-t border-border space-y-3">
                <a
                  href="https://app.cyrenza.com/auth/login"
                  className="block text-sm font-normal tracking-tighter text-gray-500 hover:text-primary transition-colors py-2"
                >
                  Log in
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default LandingHeader
