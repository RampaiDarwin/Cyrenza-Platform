# Quick Start: Performance & SEO Enhancements

## 🚀 Get Started in 5 Minutes

### Step 1: Update Your Landing Page Hero Image

**File**: `/apps/marketing/src/pages/Landing.tsx`

```tsx
import { OptimizedImage } from '@/components/ui/OptimizedImage';

// Replace this:
<img src="/hero.jpg" alt="Hero" />

// With this:
<OptimizedImage 
  src="/hero.jpg" 
  alt="Hero showcasing AI employees" 
  width={1920} 
  height={1080}
  priority  // Loads immediately (above-the-fold)
  objectFit="cover"
/>
```

### Step 2: Add Breadcrumbs to Policy Pages

**File**: `/apps/marketing/src/components/layout/PolicyLayout.tsx`

```tsx
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const PolicyLayout = ({ children }) => {
  return (
    <div>
      <Header />
      <Breadcrumbs />  {/* Add this line */}
      <main>{children}</main>
      <Footer />
    </div>
  );
};
```

### Step 3: Add FAQ Schema to FAQ Section

**File**: `/apps/marketing/src/components/landing/FAQSection.tsx`

```tsx
import { generateFAQSchema } from '@/utils/richSnippets';

function FAQSection() {
  const faqs = [
    { question: "...", answer: "..." },
    // ... your FAQs
  ];
  
  // Generate schema
  const faqSchema = generateFAQSchema(faqs);
  
  return (
    <>
      {/* Add structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      
      {/* Your existing FAQ JSX */}
      <div className="faq-section">
        {/* ... */}
      </div>
    </>
  );
}
```

### Step 4: Enhance Homepage SEO

**File**: `/apps/marketing/src/pages/Landing.tsx`

```tsx
import { SEO } from '@/components/SEO';
import { 
  generateOrganizationSchema, 
  generateWebSiteSchema,
  generateSoftwareApplicationSchema 
} from '@/utils/richSnippets';

export const Landing = () => {
  // Create rich structured data
  const schemas = [
    generateOrganizationSchema({
      name: 'Cyrenza',
      url: 'https://cyrenza.com',
      logo: 'https://cyrenza.com/cyrenza-logo.svg',
      description: 'Leading AI employee platform',
      foundingDate: '2024',
      sameAs: [
        'https://twitter.com/CyrenzaAI',
        'https://linkedin.com/company/cyrenza'
      ]
    }),
    generateWebSiteSchema({
      name: 'Cyrenza',
      url: 'https://cyrenza.com',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: 'https://cyrenza.com/search?q={search_term_string}'
        },
        'query-input': 'required name=search_term_string'
      }
    }),
    generateSoftwareApplicationSchema()
  ];
  
  return (
    <>
      <SEO 
        title="Cyrenza - AI Employee Platform | 67 Specialized AI Knowledge Workers"
        description="Deploy 67 specialized AI employees across Finance, Legal, Real Estate, Marketing, Insurance & Consulting."
        canonical="/"
        ogImage="https://cyrenza.com/og-home.jpg"
        twitterCard="summary_large_image"
        structuredData={schemas}
      />
      
      {/* Your page content */}
    </>
  );
};
```

### Step 5: Replace Background Images

**File**: `/apps/marketing/src/pages/Features.tsx` or anywhere using background images

```tsx
import { BackgroundImage } from '@/components/ui/OptimizedImage';

// Replace this:
<div style={{ backgroundImage: 'url(/gradients/029-desktop.jpg)' }}>
  <Content />
</div>

// With this:
<BackgroundImage 
  src="/gradients/029-desktop.jpg"
  alt="Gradient background"
  priority={false}  // Lazy load if below fold
>
  <Content />
</BackgroundImage>
```

## ✅ That's It!

You've now implemented:
- ✅ Optimized image loading
- ✅ Breadcrumb navigation with SEO
- ✅ Rich snippets for FAQs
- ✅ Enhanced homepage SEO
- ✅ Background image optimization

## 📊 Test Your Changes

1. **Run Lighthouse**
   ```bash
   # Open Chrome DevTools
   # Go to Lighthouse tab
   # Run Performance + SEO audit
   # Target: 95+ score
   ```

2. **Validate Structured Data**
   - Visit: https://validator.schema.org/
   - Paste your page URL
   - Check for errors

3. **Test Core Web Vitals**
   - Visit: https://pagespeed.web.dev/
   - Enter your site URL
   - Check LCP, FID, CLS scores

## 🎯 Expected Results

After these 5 changes:
- **Performance Score**: 85+ → 95+
- **SEO Score**: 75+ → 95+
- **LCP**: 3-4s → <2.5s
- **Page Load**: 40-50% faster

## 📚 More Components Available

Check `/apps/marketing/PERFORMANCE_SEO_GUIDE.md` for:
- Product schema for pricing pages
- Article schema for blog posts
- Review schema for testimonials
- Performance monitoring hooks
- And much more!

## 🆘 Need Help?

All components have inline documentation and TypeScript types. Just import and your IDE will guide you!

```tsx
import { OptimizedImage } from '@/components/ui/OptimizedImage';
// Hover over component for full documentation
```

---

**Happy Optimizing! 🚀**
