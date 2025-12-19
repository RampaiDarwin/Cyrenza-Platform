/**
 * Production server for Cyrenza Platform with SSR for marketing pages
 * Serves on port 443 with HTTPS support, security headers, and AI-accessible content
 */

import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
// Railway assigns a dynamic port, fallback to environment-specific defaults
const PORT = process.env.PORT || (process.env.NODE_ENV === 'production' ? 443 : 8080)

// Read the base HTML template
let htmlTemplate = ''
try {
  htmlTemplate = fs.readFileSync(path.join(__dirname, 'dist', 'index.html'), 'utf-8')
} catch (error) {
  console.error('Could not read HTML template:', error)
}

// SEO content for different pages (AI-accessible)
const pageContent = {
  '/': {
    title: 'Cyrenza - AI-Powered Workforce Platform',
    description: 'Cyrenza transforms enterprise AI from concept to reality, delivering intelligent workforce orchestration, autonomous task execution, and enterprise-grade application connectivity through one unified platform.',
    keywords: 'AI employees, artificial intelligence, workforce automation, business AI, digital workers',
    content: `
      <div id="ssr-content" style="display: none;">
        <h1>Cyrenza - AI-Powered Workforce Platform</h1>
        <p>Transform your business with AI employees that work 24/7. Experience the future of work with Cyrenza.</p>
        
        <h2>Your AI workforce is powerful, intelligent, efficient, innovative, and seamless</h2>
        
        <h2>AI Employees That Actually Work</h2>
        <p>Unlike basic AI chat tools that only provide conversational responses, Cyrenza delivers specialized AI employees that actually execute tasks and integrate with your business systems. While chat tools require you to interpret and act on responses, our AI employees autonomously complete workflows, connect to your existing software, and produce tangible business outcomes.</p>
        
        <h2>Meet Your AI Team</h2>
        <p>Meet your specialized AI workforce designed to transform your business operations. Each AI employee brings unique expertise in strategic analysis, data science, marketing, operations, and innovation.</p>
        
        <h3>Cy Strategic Analyst - Strategic Planning & Business Intelligence</h3>
        <p>Expert in business strategy, market analysis, financial modeling, and strategic planning with advanced analytical capabilities. Status: Available</p>
        
        <h3>Cy Marketing Specialist - Digital Marketing & Campaign Management</h3>
        <p>Marketing expert specializing in digital campaigns, content strategy, brand development, and conversion optimization. Status: Available</p>
        
        <h3>Cy Data Analyst - Data Science & Analytics</h3>
        <p>Data science expert specializing in statistical analysis, machine learning, predictive modeling, and business intelligence. Status: Busy</p>
        
        <h3>Cy Operations - Operations & Process Optimization</h3>
        <p>Operations expert focused on process design, workflow automation, quality management, and operational excellence. Status: Available</p>
        
        <h3>Cy Innovations - Innovation & Technology Strategy</h3>
        <p>Innovation expert driving creative solutions, emerging technology assessment, and digital transformation planning. Status: Ready</p>
        
        <h2>Problems we solve for businesses</h2>
        <p>Running a modern business comes with countless challenges. Cyrenza AI employees tackle these head-on, so you can focus on what matters most - growing your business.</p>
        
        <ul>
          <li>24/7 Customer Support - Never miss a customer inquiry again</li>
          <li>Overwhelming Data Analysis - Turn complex data into actionable insights</li>
          <li>Content Creation Bottlenecks - Generate content at scale</li>
          <li>Sales Pipeline Management - Qualify leads and follow up consistently</li>
          <li>Time-Consuming Research - Get comprehensive market research in minutes</li>
          <li>Repetitive Task Overload - Automate routine processes and administrative tasks</li>
          <li>High Employee Turnover Costs - Reduce recruitment and onboarding costs</li>
          <li>Expensive Training Programs - AI employees come pre-trained and ready to work</li>
        </ul>
      </div>
    `
  },
  '/demo-landing': {
    title: 'Experience the Future of AI Work - Cyrenza Demo',
    description: 'See Cyrenza AI employees in action with live task execution. Watch real business-level tasks being completed autonomously with significant revenue impact.',
    keywords: 'AI demo, live task execution, AI employees demo, workforce automation demo',
    content: `
      <div id="ssr-content" style="display: none;">
        <h1>Experience the Future of AI Work</h1>
        <p>Cyrenza transforms enterprise AI from concept to reality, delivering intelligent workforce orchestration, autonomous task execution, and enterprise-grade application connectivity through one unified platform.</p>
        
        <h2>Live Task Execution</h2>
        <p>These are actual business-level tasks being executed by our AI employees. Each task represents real workflows with significant revenue impact.</p>
        
        <h3>Sample AI Employee Tasks</h3>
        <ul>
          <li>Global Market Expansion Analysis - Comprehensive analysis of market expansion opportunities across European and Asian markets with regulatory compliance assessment</li>
          <li>AI Innovation Product Roadmap - Next-generation AI-powered product innovation strategy with revenue potential and competitive moat development</li>
          <li>Revenue Forecasting - Advanced predictive modeling for global sales forecasting with Monte Carlo simulations across 50+ markets</li>
          <li>Global Supply Chain Automation - End-to-end automation of global procurement workflow targeting annual cost savings</li>
          <li>Global Brand Campaign - Brand transformation campaign across 50+ markets with omnichannel strategy and execution</li>
          <li>Risk Assessment - Comprehensive risk analysis covering cybersecurity, regulatory compliance, and strategic threats with mitigation frameworks</li>
        </ul>
        
        <p>Unlike basic AI chat tools that only provide conversational responses, Cyrenza delivers specialized AI employees that actually execute tasks and integrate with your business systems.</p>
      </div>
    `
  },
  '/meet-ai-employees': {
    title: 'Meet Your AI Workforce - Cyrenza',
    description: 'Meet Cyrenza\'s specialized AI employees: strategic analysts, data scientists, marketing specialists, and operations experts ready to transform your business.',
    keywords: 'AI workforce, AI employees, specialized AI, business automation',
    content: `
      <div id="ssr-content" style="display: none;">
        <h1>Meet Your AI Workforce</h1>
        <p>Discover our specialized AI employees, each designed for specific business functions and ready to deliver results 24/7.</p>
      </div>
    `
  },
  '/about': {
    title: 'About Cyrenza - Revolutionizing Work with AI',
    description: 'Learn about Cyrenza\'s mission to transform how businesses operate through intelligent AI workforce solutions.',
    keywords: 'about cyrenza, AI company, workforce transformation, business AI',
    content: `
      <div id="ssr-content" style="display: none;">
        <h1>About Cyrenza</h1>
        <p>We\'re revolutionizing how businesses operate by providing AI employees that deliver real results, not just conversations.</p>
      </div>
    `
  },
  '/pricing': {
    title: 'Cyrenza Pricing - AI Workforce Solutions',
    description: 'Flexible pricing plans for Cyrenza AI employees. Choose the plan that fits your business needs with transparent, scalable pricing.',
    keywords: 'cyrenza pricing, AI employees cost, workforce automation pricing',
    content: `
      <div id="ssr-content" style="display: none;">
        <h1>Pricing Plans</h1>
        <p>Transparent, flexible pricing for AI workforce solutions that scale with your business.</p>
      </div>
    `
  }
}

// Security middleware - set headers for all responses
app.use((req, res, next) => {
  // Force HTTPS redirect in production (when behind a proxy like Railway)
  if (process.env.NODE_ENV === 'production' && req.header('x-forwarded-proto') !== 'https') {
    return res.redirect(301, `https://${req.get('host')}${req.url}`)
  }
  
  // Security headers
  res.set({
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Cache-Control': 'no-cache, no-store, must-revalidate'
  })
  
  next()
})

// Serve static files with proper caching
app.use('/assets', express.static(path.join(__dirname, 'dist/assets'), {
  maxAge: '1y',
  etag: true,
  lastModified: true
}))

// Serve other static files
app.use(express.static(path.join(__dirname, 'dist'), {
  maxAge: '1h',
  etag: true
}))

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'cyrenza-platform'
  })
})

// SSR for marketing pages (AI accessible)
app.get(['/', '/demo-landing', '/meet-ai-employees', '/about', '/pricing'], (req, res) => {
  const pageData = pageContent[req.path] || pageContent['/']
  
  // Replace meta tags and add content for AI/SEO
  let enhancedHtml = htmlTemplate
    .replace(/<title>.*?<\/title>/, `<title>${pageData.title}</title>`)
    .replace(/name="description" content="[^"]*"/, `name="description" content="${pageData.description}"`)
    .replace(/name="keywords" content="[^"]*"/, `name="keywords" content="${pageData.keywords}"`)
    .replace(/<div id="root"><\/div>/, `<div id="root">${pageData.content}</div>`)
  
  res.send(enhancedHtml)
})

// Handle client-side routing for app pages
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err)
  res.status(500).send('Something went wrong!')
})

// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Cyrenza Platform server running on port ${PORT}`)
  console.log(`🔒 Environment: ${process.env.NODE_ENV || 'development'}`)
  console.log(`🌐 Access: http${process.env.NODE_ENV === 'production' ? 's' : ''}://localhost:${PORT}`)
  console.log(`✨ SSR enabled for marketing pages - AI accessible`)
})
