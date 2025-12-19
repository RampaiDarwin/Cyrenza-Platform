import { motion } from 'framer-motion'
import cyrenzaLogo from '@/assets/cyrenza-logo.svg'

const MinimalHeader = () => {
  const handleLogoClick = () => {
    // Navigate to marketing site - hardcoded for security
    // This removes the 'app.' subdomain to get the marketing site
    window.location.href = 'https://cyrenza.com'
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo Only - Left Aligned */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <button 
              onClick={handleLogoClick}
              className="flex items-center"
              aria-label="Return to Cyrenza homepage"
            >
              <img 
                src={cyrenzaLogo} 
                alt="Cyrenza" 
                className="h-12 w-12"
              />
            </button>
          </motion.div>

          {/* Empty space for balance */}
          <div />
        </div>
      </div>
    </header>
  )
}

export default MinimalHeader
