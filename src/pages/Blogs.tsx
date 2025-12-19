import { Link } from 'react-router-dom';
import { PolicyLayout } from '@/components/layout/PolicyLayout';
import { ROUTES } from '@/router/routes';
import { SEO } from '@/components/SEO';
import { getPageSEO } from '@/config/seoConfig';

const Blogs = () => {
  const blogSEO = getPageSEO('blog');
  
  return (
    <PolicyLayout title="Blogs" lastUpdated="August 18, 2025">
      <SEO {...blogSEO} />
      <section>
        <h2 className="heading-secondary text-black mb-3">Welcome to Cyrenza Insights</h2>
        <p className="text-body-medium text-primary-content mb-4">
          Explore comprehensive guides and insights into autonomous AI, business transformation, and the future of intelligent automation. Our educational content helps business leaders understand and prepare for the AI-driven evolution of modern organizations.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Latest Articles</h2>
        
        <div className="space-y-6">
          <div className="bg-[#F5F5F5] border border-[#F5F5F5] overflow-hidden">
            <div className="p-6 text-left">
              <div className="mb-4">
                <div className="text-caption text-secondary-content mb-2 text-left">
                  <span className="text-caption text-secondary-content">Published September 16, 2025 • Featured</span>
                </div>
                <h3 className="heading-tertiary text-black mb-3 text-left">
                  The Future of AI Workforce: 62 Specialized Employees Across 8 Industries
                </h3>
              </div>
              <p className="text-body-small text-secondary-content mb-4 text-left">
                Discover how Cyrenza is revolutionizing the modern workplace through intelligent automation, 
                seamless human-AI collaboration, and unprecedented scalability. Learn about our canvas-based 
                approach and comprehensive AI employee capabilities.
              </p>
              <Link 
                to={ROUTES.BLOG_CYRENZA_PLATFORM} 
                className="text-sm text-gray-600 hover:text-gray-800 font-normal tracking-tighter text-left"
              >
                Read full article →
              </Link>
            </div>
          </div>

          <div className="bg-[#F5F5F5] border border-[#F5F5F5] overflow-hidden">
            <div className="p-6 text-left">
              <div className="mb-4">
                <div className="text-caption text-secondary-content mb-2 text-left">
                  <span className="text-caption text-secondary-content">Published August 24, 2025</span>
                </div>
                <h3 className="heading-tertiary text-black mb-3 text-left">
                  Why Businesses Replace Teams with AI Employees
                </h3>
              </div>
              <p className="text-body-small text-secondary-content mb-4 text-left">
                Discover the strategic advantages of deploying AI employees over traditional hiring, 
                including reduced costs, enhanced productivity, and streamlined operations that drive 
                sustainable competitive advantage.
              </p>
              <Link 
                to={ROUTES.BLOG_WHY_BUSINESSES_REPLACE_TEAMS} 
                className="text-sm text-gray-600 hover:text-gray-800 font-normal tracking-tighter text-left"
              >
                Read full article →
              </Link>
            </div>
          </div>

          <div className="bg-[#F5F5F5] border border-[#F5F5F5] overflow-hidden">
            <div className="p-6 text-left">
              <div className="mb-4">
                <div className="text-caption text-secondary-content mb-2 text-left">
                  <span className="text-caption text-secondary-content">Published August 24, 2025</span>
                </div>
                <h3 className="heading-tertiary text-black mb-3 text-left">
                  How AI Employees Transform Work
                </h3>
              </div>
              <p className="text-body-small text-secondary-content mb-4 text-left">
                Explore the fundamental transformation AI employees bring to modern workplaces, 
                from automated decision-making to enhanced productivity metrics and improved 
                operational efficiency across departments.
              </p>
              <Link 
                to={ROUTES.BLOG_HOW_AI_EMPLOYEES_TRANSFORM_WORK} 
                className="text-sm text-gray-600 hover:text-gray-800 font-normal tracking-tighter text-left"
              >
                Read full article →
              </Link>
            </div>
          </div>

          <div className="bg-[#F5F5F5] border border-[#F5F5F5] overflow-hidden">
            <div className="p-6 text-left">
              <div className="mb-4">
                <div className="text-caption text-secondary-content mb-2 text-left">
                  <span className="text-caption text-secondary-content">Published August 24, 2025</span>
                </div>
                <h3 className="heading-tertiary text-black mb-3 text-left">
                  Unleashing the Power of AI in Finance
                </h3>
              </div>
              <p className="text-body-small text-secondary-content mb-4 text-left">
                Discover how AI transforms financial operations through automated reporting, 
                predictive analytics, risk management, and strategic decision-making that drives 
                measurable business outcomes.
              </p>
              <Link 
                to={ROUTES.BLOG_AI_IN_FINANCE} 
                className="text-sm text-gray-600 hover:text-gray-800 font-normal tracking-tighter text-left"
              >
                Read full article →
              </Link>
            </div>
          </div>

                    <div className="bg-[#F5F5F5] border border-[#F5F5F5] overflow-hidden">
            <div className="p-6 text-left">
              <div className="mb-4">
                <div className="text-caption text-secondary-content mb-2 text-left">
                  <span className="text-caption text-secondary-content">Published August 22, 2025</span>
                </div>
                <h3 className="heading-tertiary text-black mb-3 text-left">
                  The Future of Work: Navigating the AI Revolution
                </h3>
              </div>
              <p className="text-body-small text-secondary-content mb-4 text-left">
                Explore how artificial intelligence is reshaping the workplace, transforming job roles, 
                and creating new opportunities for human-AI collaboration in the modern economy.
              </p>
              <Link 
                to={ROUTES.BLOG_FUTURE_OF_WORK} 
                className="text-link hover:text-black text-left"
              >
                Read full article →
              </Link>
            </div>
          </div>

          <div className="bg-[#F5F5F5] border border-[#F5F5F5] overflow-hidden">
            <div className="p-6 text-left">
              <div className="mb-4">
                <div className="text-caption text-secondary-content mb-2 text-left">
                  <span className="text-caption text-secondary-content">Published August 24, 2025</span>
                </div>
                <h3 className="heading-tertiary text-black mb-3 text-left">
                  AI Ethics: Navigating the Moral Landscape of Intelligent Automation
                </h3>
              </div>
              <p className="text-body-small text-secondary-content mb-4 text-left">
                Explore the critical ethical considerations in AI deployment, from responsible 
                automation practices to maintaining human oversight and ensuring equitable 
                outcomes in AI-driven business decisions.
              </p>
              <Link 
                to={ROUTES.BLOG_AI_ETHICS} 
                className="text-link hover:text-black text-left"
              >
                Read full article →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PolicyLayout>
  );
};

export default Blogs;
