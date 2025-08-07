import React from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import { Brain, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/utils'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import cyrenzaLogo from '@/assets/cyrenza-logo.svg'

const LandingHeader = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <Link to="/" className="flex items-center space-x-3">
              <img 
                src={cyrenzaLogo} 
                alt="Cyrenza" 
                className="h-8 w-8"
              />
              <span className="font-bold text-xl text-foreground">Cyrenza</span>
            </Link>
          </motion.div>

          {/* Desktop Navigation */}
          <NavigationMenu className="hidden md:flex">
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>AI Employees</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid gap-3 p-6 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
                    <li className="row-span-3">
                      <NavigationMenuLink asChild>
                        <Link
                          className="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-gray-50 to-gray-100 p-6 no-underline outline-none focus:shadow-md"
                          to="/meet-our-ai-employees"
                        >
                          <Brain className="h-6 w-6" />
                          <div className="mb-2 mt-4 text-lg font-medium">
                            Meet Our AI Team
                          </div>
                          <p className="text-sm leading-tight text-gray-600">
                            Discover the specialized AI employees that will transform your business operations.
                          </p>
                        </Link>
                      </NavigationMenuLink>
                    </li>
                    <ListItem href="/meet-our-ai-employees#cy-strategic-analyst" title="Cy Strategic Analyst">
                      Strategic business analysis and market intelligence
                    </ListItem>
                    <ListItem href="/meet-our-ai-employees#cy-marketing-specialist" title="Cy Marketing Specialist">
                      Digital campaigns and customer engagement strategies
                    </ListItem>
                    <ListItem href="/meet-our-ai-employees#cy-operations" title="Cy Operations">
                      Operations optimization and process efficiency
                    </ListItem>
                    <ListItem href="/meet-our-ai-employees#cy-data-analyst" title="Cy Data Analyst">
                      Advanced analytics and business intelligence solutions
                    </ListItem>
                    <ListItem href="/meet-our-ai-employees#cy-innovations" title="Cy Innovations">
                      Innovation strategy and emerging technology
                    </ListItem>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
              
              <NavigationMenuItem>
                <NavigationMenuTrigger>Solutions</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                    <ListItem title="View All Solutions" href="/#solutions">
                      See how we solve business challenges
                    </ListItem>
                    <ListItem title="For Startups" href="/#solutions">
                      Scale your team without the overhead
                    </ListItem>
                    <ListItem title="For Enterprises" href="/#solutions">
                      Enterprise-grade AI workforce solutions
                    </ListItem>
                    <ListItem title="For Agencies" href="/#solutions">
                      Deliver more projects with AI employees
                    </ListItem>
                    <ListItem title="For E-commerce" href="/#solutions">
                      Automate your online business operations
                    </ListItem>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    to="/pricing"
                    className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50"
                  >
                    Pricing
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                    <ListItem title="Documentation" href="/docs">
                      Learn how to integrate AI employees
                    </ListItem>
                    <ListItem title="Case Studies" href="/case-studies">
                      See how companies succeed with Cyrenza
                    </ListItem>
                    <ListItem title="Blog" href="/blog">
                      Latest insights on AI and automation
                    </ListItem>
                    <ListItem title="Help Center" href="/help">
                      Get support and find answers
                    </ListItem>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          {/* Desktop CTA Buttons */}
          <motion.div 
            className="hidden md:flex items-center space-x-4"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: 0.05, ease: 'easeOut' }}
          >
            <ThemeToggle />
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button variant="ghost" asChild>
                <Link to="/login">Sign In</Link>
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button variant="ghost" asChild>
                <Link to="/register">Sign Up</Link>
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button variant="outline" asChild>
                <Link to="/talk-to-sales">Talk to Sales</Link>
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button asChild>
                <Link to="/demo">Schedule Demo</Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Mobile menu button */}
          <button
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              className="md:hidden"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
            >
              <div className="px-2 pt-2 pb-3 space-y-1 border-t">
                <div className="flex justify-between items-center px-3 py-2">
                  <span className="text-base font-medium text-muted-foreground">Theme</span>
                  <ThemeToggle />
                </div>
                <MobileNavLink href="/meet-our-ai-employees">Meet Our AI Team</MobileNavLink>
                <MobileNavLink href="/#solutions">Solutions</MobileNavLink>
                <MobileNavLink href="/pricing">Pricing</MobileNavLink>
                <MobileNavLink href="/docs">Documentation</MobileNavLink>
                <MobileNavLink href="/case-studies">Case Studies</MobileNavLink>
                <MobileNavLink href="/blog">Blog</MobileNavLink>
                <motion.div 
                  className="pt-4 space-y-2"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15, delay: 0.05 }}
                >
                  <Button variant="ghost" className="w-full justify-start" asChild>
                    <Link to="/login">Sign In</Link>
                  </Button>
                  <Button variant="ghost" className="w-full justify-start" asChild>
                    <Link to="/register">Sign Up</Link>
                  </Button>
                  <Button variant="outline" className="w-full" asChild>
                    <Link to="/talk-to-sales">Talk to Sales</Link>
                  </Button>
                  <Button className="w-full" asChild>
                    <Link to="/demo">Schedule Demo</Link>
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

const ListItem = React.forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a"> & { title: string; href: string }
>(({ className, title, children, href, ...props }, ref) => {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Check if this is a hash link to sections
    if (href.includes('#solutions')) {
      // If we're already on the landing page, scroll to section
      if (window.location.pathname === '/') {
        e.preventDefault();
        const element = document.getElementById('solutions');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
      // Otherwise, let React Router handle navigation to landing page with hash
    }
  };

  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          ref={ref}
          to={href}
          onClick={handleClick}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className
          )}
          {...props}
        >
          <div className="text-sm font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
            {children}
          </p>
        </Link>
      </NavigationMenuLink>
    </li>
  )
})
ListItem.displayName = "ListItem"

const MobileNavLink = ({ href, children }: { href: string; children: React.ReactNode }) => {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Check if this is a hash link to sections
    if (href.includes('#solutions')) {
      // If we're already on the landing page, scroll to section
      if (window.location.pathname === '/') {
        e.preventDefault();
        const element = document.getElementById('solutions');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
      // Otherwise, let React Router handle navigation to landing page with hash
    }
  };

  return (
    <motion.div
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: 'tween', ease: 'easeOut', duration: 0.15 }}
    >
      <Link
        to={href}
        onClick={handleClick}
        className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
      >
        {children}
      </Link>
    </motion.div>
  )
}

export default LandingHeader
