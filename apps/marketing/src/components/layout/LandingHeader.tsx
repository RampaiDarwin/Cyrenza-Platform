"use client";

import { useState, useRef, useEffect, useCallback } from 'react'
import { Link, useNavigate } from '@/lib/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronDown, ArrowUpRight } from 'lucide-react'

// Lightweight fade transition (no spring physics needed for dropdown)
const dropdownTransition = {
  duration: 0.2,
  ease: [0.25, 0.1, 0.25, 1] as const,
}

const smoothEase = {
  duration: 0.4,
  ease: [0.25, 0.1, 0.25, 1] as const,
}

// Dropdown content for each navigation item
const dropdownContent: Record<string, { 
  items: Array<{ label: string; href: string; description?: string; subItems?: Array<{ label: string; href: string }> }>;
  card?: { title: string; description: string };
}> = {
  Platform: {
    items: [
      { label: 'The Context Fabric', href: '/platform/context-fabric', description: 'Assembles your firm’s full context into a complete brief before any Worker begins' },
      { label: 'Sessions', href: '/platform/sessions', description: 'Start focused work sessions with AI Knowledge Workers to get tasks done faster' },
      { label: 'Workflows', href: '/workflows', description: 'Turn repeatable, multi-step work into reliable workflows your Workers run on demand' },
      { label: 'Vault', href: '/platform/vault', description: 'Securely store and organize all your documents with AI-powered search' },
      { label: 'Sources', href: '/platform/sources', description: 'Connect and manage data sources for AI Workers to reference' },
      { label: 'Artifacts', href: '/platform/artifacts', description: 'Access AI-generated reports, analyses, and deliverables in one place' },
      { label: 'Encyclopedia', href: '/platform/encyclopedia', description: 'Build a living knowledge base that grows with your organization' },
      { label: 'Memory', href: '/platform/memory', description: 'Continuity that lets a Worker pick up where the last session left off' },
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
      { label: 'Residential Real Estate', href: '/solutions/residential-real-estate', description: 'Manage properties, analyze markets, and streamline transactions' },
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
      { label: 'LearnCyrenza', href: '/resources/learn', description: 'A five-stage professional AI education programme for knowledge workers' },
      { label: 'Product Updates', href: '/resources/updates', description: 'A running record of new specialists, workflows and platform improvements' },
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
  { label: 'Pricing', href: '/pricing', hasDropdown: false },
]

const LandingHeader = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)
  const [mobileExpandedItem, setMobileExpandedItem] = useState<string | null>(null)
  const navigate = useNavigate()
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Stable close helper
  const closeDropdown = useCallback(() => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current)
      closeTimeoutRef.current = null
    }
    setActiveDropdown(null)
    setHoveredItem(null)
  }, [])

  // Track activeDropdown in a ref so the scroll handler always sees the latest value
  // without re-registering the listener on every dropdown change
  const activeDropdownRef = useRef(activeDropdown)
  activeDropdownRef.current = activeDropdown

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current)
    }
  }, [])

  // Close dropdown on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (activeDropdownRef.current) closeDropdown()
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [closeDropdown])

  // Close on Escape key
  useEffect(() => {
    if (!activeDropdown) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDropdown()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [activeDropdown, closeDropdown])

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
    // 250ms delay gives enough time to bridge the gap to the dropdown panel
    closeTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null)
      setHoveredItem(null)
    }, 250)
  }

  const handleDropdownMouseEnter = () => {
    // Cancel pending close when cursor reaches the dropdown
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current)
      closeTimeoutRef.current = null
    }
  }

  const handleDropdownMouseLeave = () => {
    // Small delay on leave too, so brief cursor slips don't close it
    closeTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null)
      setHoveredItem(null)
    }, 150)
  }

  // Click-to-toggle for dropdown buttons (touch & accessibility)
  const handleDropdownClick = (label: string) => {
    if (activeDropdown === label) {
      closeDropdown()
    } else {
      setHoveredItem(null)
      setActiveDropdown(label)
    }
  }

  // Close dropdown when navigating via a link
  const handleLinkClick = () => {
    closeDropdown()
  }

  return (
    <>
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-[85rem] mx-auto px-4 md:px-6">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Desktop Navigation - Left Aligned */}
          <div className="flex items-center space-x-20">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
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
              {navItems.map((item) => (
                item.hasDropdown ? (
                  <div 
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => handleMouseEnter(item.label)}
                    onMouseLeave={handleMouseLeaveNav}
                  >
                    <button
                      onClick={() => handleDropdownClick(item.label)}
                      aria-expanded={activeDropdown === item.label}
                      aria-haspopup="true"
                      className={`flex items-center gap-1 text-sm font-normal tracking-[-0.07em] transition-colors ${
                        activeDropdown === item.label ? 'text-primary' : 'text-gray-500 hover:text-primary'
                      }`}
                    >
                      {item.label}
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          activeDropdown === item.label ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>
                ) : (
                  <Link
                    key={item.label}
                    to={item.href}
                    className="text-sm font-normal tracking-[-0.07em] text-gray-500 hover:text-primary transition-colors"
                    onMouseEnter={closeDropdown}
                  >
                    {item.label}
                  </Link>
                )
              ))}
            </nav>
          </div>

          {/* Desktop CTA Buttons */}
          <motion.div 
            className="hidden md:flex items-center flex-shrink-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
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
            <Link
              to="/contact/sales"
              className="inline-block whitespace-nowrap text-sm font-normal tracking-[-0.07em] text-white bg-black px-4 py-1.5 rounded-full hover:opacity-80 transition-opacity ml-6"
            >
              Talk to Sales
            </Link>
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
    </header>

      {/* Full-width Dropdown Panel — rendered OUTSIDE <header> so its backdrop-blur is not nested inside the header's own backdrop-filter (nested backdrop-filters don't render) */}
      <AnimatePresence>
        {activeDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={dropdownTransition}
            className="fixed left-0 right-0 top-16 z-40 w-full bg-background/95 backdrop-blur-2xl supports-[backdrop-filter]:bg-background/80 border-t border-gray-100 hidden md:block overflow-hidden"
            role="menu"
            aria-label={`${activeDropdown} navigation`}
            onMouseEnter={handleDropdownMouseEnter}
            onMouseLeave={handleDropdownMouseLeave}
          >
            <div className="max-w-[85rem] mx-auto px-4 md:px-6 py-10 flex justify-start">
              {/* Cross-fade content without unmount/remount delay */}
              {Object.entries(dropdownContent).map(([key, content]) => (
                <div
                  key={key}
                  className={`transition-opacity duration-150 ${
                    activeDropdown === key
                      ? 'opacity-100'
                      : 'opacity-0 pointer-events-none absolute'
                  }`}
                >
                  {content.items.length > 0 ? (
                    <div className="flex justify-start">
                      {/* Main items — multi-column grid (2 cols, 3 for longer lists) */}
                      <div
                        className={`grid gap-x-12 gap-y-6 ${content.items.length > 8 ? 'grid-cols-2 xl:grid-cols-3' : 'grid-cols-2'}`}
                        onMouseLeave={() => setHoveredItem(null)}
                      >
                        {content.items.map((item) => (
                          <div 
                            key={item.label}
                            onMouseEnter={() => setHoveredItem(item.label)}
                            className={`transition-opacity duration-200 ${
                              hoveredItem && hoveredItem !== item.label ? 'opacity-30' : 'opacity-100'
                            }`}
                          >
                            <Link
                              to={item.href}
                              onClick={handleLinkClick}
                              className="group flex flex-col transition-colors duration-200 max-w-xs"
                              role="menuitem"
                            >
                              <span className="flex items-center gap-1 text-base font-normal tracking-[-0.07em] text-gray-900 group-hover:text-primary transition-colors">
                                {item.label}
                                <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200" aria-hidden="true" />
                              </span>
                              {item.description && (
                                <span className="text-xs font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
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
                                    onClick={handleLinkClick}
                                    className="text-sm font-normal tracking-[-0.07em] text-gray-500 hover:text-primary transition-all duration-200 block hover:translate-x-1"
                                    role="menuitem"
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
                    <div className="text-center text-gray-400 text-xs font-normal tracking-[-0.07em] py-16">
                      {key} content coming soon
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
              className="block w-full py-3 text-center text-base font-normal tracking-[-0.07em] text-white bg-black rounded-full hover:opacity-80 transition-opacity"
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
