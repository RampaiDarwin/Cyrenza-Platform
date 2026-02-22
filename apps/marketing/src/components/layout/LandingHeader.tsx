"use client";

import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from '@/lib/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronDown } from 'lucide-react'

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
const dropdownContent: Record<string, { 
  items: Array<{ label: string; href: string; description?: string; subItems?: Array<{ label: string; href: string }> }>;
  card?: { title: string; description: string };
}> = {
  Platform: {
    items: [
      { label: 'Sessions', href: '/platform/sessions', description: 'Start focused work sessions with AI Knowledge Workers to get tasks done faster' },
      { label: 'Vault', href: '/platform/records/vault', description: 'Securely store and organize all your documents with AI-powered search' },
      { label: 'Artifacts', href: '/platform/records/artifacts', description: 'Access AI-generated reports, analyses, and deliverables in one place' },
      { label: 'Encyclopedia', href: '/platform/records/encyclopedia', description: 'Build a living knowledge base that grows with your organization' },
      { label: 'Sources', href: '/platform/records/sources', description: 'Connect and manage data sources for AI Workers to reference' },
      { label: 'Integrations', href: '/platform/integrations', description: 'Seamlessly connect Cyrenza with your existing tools and workflows' },
      { label: 'Model Support', href: '/platform/models', description: 'Choose from leading AI models including OpenAI, Anthropic, Google, and more' },
    ],
    card: {
      title: 'Platform',
      description: 'A unified workspace where AI Knowledge Workers collaborate with your team. Chat, store documents, manage artifacts, and connect your tools in one place.'
    }
  },
  Solutions: {
    items: [
      { label: 'Business', href: '/solutions/business', description: 'Streamline operations, automate workflows, and drive strategic decisions' },
      { label: 'Consulting', href: '/solutions/consulting', description: 'Accelerate research, analysis, and client deliverable generation' },
      { label: 'Insurance', href: '/solutions/insurance', description: 'Automate underwriting, claims processing, and risk assessment' },
      { label: 'Finance', href: '/solutions/finance', description: 'Handle accounting, investment analysis, and financial reporting' },
      { label: 'Legal', href: '/solutions/legal', description: 'Draft contracts, ensure compliance, and manage legal research' },
      { label: 'Real Estate', href: '/solutions/real-estate', description: 'Manage properties, analyze markets, and streamline transactions' },
      { label: 'Commercial Real Estate', href: '/solutions/commercial-real-estate', description: 'Optimize CRE portfolios, valuations, and investment analysis' },
      { label: 'Marketing', href: '/solutions/marketing', description: 'Create campaigns, analyze performance, and generate content at scale' },
    ],
    card: {
      title: 'Solutions',
      description: 'Industry-specific AI Knowledge Workers tailored to your domain. Each solution is built with deep expertise across 8 specialized industries.'
    }
  },
  'Knowledge Workers': {
    items: []
  },
  Resources: {
    items: [
      { label: 'Blog', href: '/resources/blog', description: 'Stay updated with the latest AI trends, product news, and industry insights' },
      { label: 'Guides', href: '/resources/guides', description: 'Follow step-by-step tutorials to get the most out of every feature' },
    ],
    card: {
      title: 'Resources',
      description: 'Stay informed with our blog and learn how to get the most out of Cyrenza with step-by-step guides.'
    }
  }
}

// Navigation items with dropdown support
const navItems = [
  { label: 'Platform', href: '/platform', hasDropdown: true },
  { label: 'Solutions', href: '/solutions', hasDropdown: true },
  { label: 'Knowledge Workers', href: '/knowledge-workers', hasDropdown: false },
  { label: 'Resources', href: '/resources', hasDropdown: true },
  { label: 'Security', href: '/security', hasDropdown: false },
]

const LandingHeader = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)
  const [mobileExpandedItem, setMobileExpandedItem] = useState<string | null>(null)
  const navigate = useNavigate()
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const [hasScrolled, setHasScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setHasScrolled(window.scrollY > 100)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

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
    <>
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Desktop Navigation - Left Aligned */}
          <div className="flex items-center space-x-[15rem]">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ ...smoothEase, duration: 0.5 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex-shrink-0"
            >
              <button 
                onClick={() => {
                  // If we're on the landing page, scroll to top
                  if (window.location.pathname === '/') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    // If we're on other marketing pages, navigate to landing page
                    navigate('/');
                  }
                }}
                className="flex items-center"
              >
                <img 
                  src="/cyrenza-logo.svg" 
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
                    className={`flex items-center gap-1 text-sm font-normal tracking-[-0.07em] transition-colors ${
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
                    className="text-sm font-normal tracking-[-0.07em] text-gray-500 hover:text-primary transition-colors"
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
            className="hidden md:flex items-center flex-shrink-0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...smoothEase, duration: 0.5, delay: 0.1 }}
            layout
          >
            <motion.a 
              href="https://app.cyrenza.com/auth/login"
              className="text-sm font-normal tracking-[-0.07em] text-gray-500 hover:text-primary transition-colors"
              layout
            >
              Log in
            </motion.a>
            <AnimatePresence>
              {hasScrolled && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                  className="overflow-hidden"
                >
                  <Link
                    to="/contact/sales"
                    className="inline-block whitespace-nowrap text-sm font-normal tracking-[-0.07em] text-white bg-black px-4 py-1.5 hover:opacity-80 transition-opacity ml-6"
                  >
                    Talk to Sales
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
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
            className="absolute left-0 right-0 top-full w-full bg-white/[0.99] backdrop-blur-lg border-t border-gray-100 hidden md:block overflow-hidden"
            style={{ minHeight: '55vh' }}
            onMouseEnter={handleDropdownMouseEnter}
            onMouseLeave={handleDropdownMouseLeave}
          >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 flex justify-center">
              {/* Animate only the content when switching between dropdowns */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDropdown}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
              {dropdownContent[activeDropdown]?.items.length > 0 ? (
                <div className="flex justify-center gap-14">
                  {/* Main items */}
                  <div 
                    className="flex flex-col gap-4"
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
                          className="group flex flex-col hover:translate-x-1 transition-all duration-200 max-w-xs"
                        >
                          <span className="text-base font-normal tracking-[-0.07em] text-gray-900 group-hover:text-primary transition-colors">
                            {item.label}
                          </span>
                          {item.description && (
                            <span className="text-xs font-normal tracking-[-0.07em] text-black leading-relaxed">
                              {item.description}
                            </span>
                          )}
                        </Link>
                        {/* Sub-items */}
                        {item.subItems && (
                          <div className="ml-3 mt-2 flex flex-col gap-2">
                            {item.subItems.map((subItem) => (
                              <Link
                                key={subItem.label}
                                to={subItem.href}
                                className="text-sm font-normal tracking-[-0.07em] text-gray-500 hover:text-primary transition-all duration-200 block hover:translate-x-1"
                              >
                                {subItem.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Card with description below */}
                  <div className="flex flex-col gap-3">
                    <div className="w-[30rem] h-56 bg-[#F5F5F5] border border-[#F5F5F5] overflow-hidden flex flex-col p-5">
                      {/* Placeholder content */}
                    </div>
                    {dropdownContent[activeDropdown]?.card && (
                      <div className="w-[30rem]">
                        <p className="text-[11px] font-normal tracking-[-0.07em] text-gray-400 mb-1">
                          {dropdownContent[activeDropdown].card.title}
                        </p>
                        <p className="text-xs font-normal tracking-[-0.07em] text-gray-600 leading-relaxed">
                          {dropdownContent[activeDropdown].card.description}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-400 text-xs font-normal tracking-[-0.07em] py-16">
                  {activeDropdown} content coming soon
                </div>
              )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>

      {/* Mobile Navigation - Outside header to avoid stacking context issues */}
      <div 
        className={`md:hidden bg-white border-t border-gray-200 fixed inset-x-0 top-16 bottom-0 z-[9999] overflow-y-auto shadow-lg transition-all duration-200 ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}
      >
        <div className="container mx-auto px-4 py-6 space-y-2">
                {/* Mobile Navigation Links with Accordions */}
                {navItems.map((item) => (
                  <div key={item.label}>
                    {item.hasDropdown && dropdownContent[item.label]?.items.length > 0 ? (
                      <div className="border-b border-gray-100">
                        <button
                          onClick={() => setMobileExpandedItem(mobileExpandedItem === item.label ? null : item.label)}
                          className="flex items-center justify-between w-full py-3 text-left"
                        >
                          <span className="text-base font-normal tracking-[-0.07em] text-gray-900">
                            {item.label}
                          </span>
                          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${mobileExpandedItem === item.label ? 'rotate-180' : ''}`} />
                        </button>
                        
                        {mobileExpandedItem === item.label && (
                          <div className="pb-4 pl-4 space-y-3">
                            {dropdownContent[item.label].items.map((subItem) => (
                              <Link
                                key={subItem.label}
                                to={subItem.href}
                                className="block py-2"
                                onClick={() => {
                                  setIsMobileMenuOpen(false)
                                  setMobileExpandedItem(null)
                                }}
                              >
                                <span className="text-sm font-normal tracking-[-0.07em] text-gray-700 hover:text-black transition-colors">
                                  {subItem.label}
                                </span>
                                {subItem.description && (
                                  <span className="block text-xs font-normal tracking-[-0.07em] text-gray-400 mt-0.5 leading-relaxed">
                                    {subItem.description}
                                  </span>
                                )}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <Link
                        to={item.href}
                        className="block py-3 text-base font-normal tracking-[-0.07em] text-gray-900 hover:text-black transition-colors border-b border-gray-100"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    )}
                  </div>
                ))}

          {/* Mobile CTA */}
          <div className="pt-6 space-y-3">
            <a
              href="https://app.cyrenza.com/auth/login"
              className="block w-full py-3 text-center text-base font-normal tracking-[-0.07em] text-white bg-black hover:opacity-80 transition-opacity"
            >
              Log in
            </a>
          </div>
        </div>
      </div>
    </>
  )
}

export default LandingHeader
