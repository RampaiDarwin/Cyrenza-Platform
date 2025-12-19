import { PolicyLayout } from '@/components/layout/PolicyLayout';
import { BackgroundImage, OptimizedImage } from '@/components/ui/OptimizedImage';

const Features = () => {

  return (
    <PolicyLayout title="Platform Features">
      {/* Article Header */}
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl lg:text-5xl tracking-tighter font-normal text-black mb-6">
          67 AI Knowledge Workers, One Unified Platform
        </h1>

        {/* Featured Image - Removed */}

        {/* Introduction */}
        <div className="prose prose-gray max-w-none mb-8">
          <p className="text-base md:text-lg leading-relaxed tracking-tighter font-normal text-gray-700">
            Deploy specialized AI employees across Finance, Legal, Real Estate, Insurance, Marketing, 
            Consulting, and Business Operations. Each AI employee comes pre-trained with domain expertise 
            and can execute complex workflows autonomously within canvas-based workspaces.
          </p>
        </div>
      </header>

      {/* Canvas Screenshot with Gradient */}
      <section className="mb-16">
        <h2 className="text-xl md:text-2xl tracking-tighter font-normal text-black mb-8">
          The AI Employee Workspace
        </h2>
        
        {/* Screenshot with Gradient Overlay - Optimized */}
        <div className="relative w-full aspect-square max-w-4xl mx-auto overflow-hidden mb-8">
          {/* Gradient Background */}
          <BackgroundImage
            src="/gradients/029-desktop.jpg"
            alt="Gradient background for Canvas interface"
            className="absolute inset-0"
          />
          
          {/* Screenshot Overlay */}
          <div className="absolute inset-0 flex items-center justify-center p-8 z-10">
            <OptimizedImage
              src="/Screenshots/Canvas.jpeg" 
              alt="Cyrenza Canvas Interface showing AI employees at work" 
              className="max-w-full max-h-full object-contain shadow-2xl"
              width={1200}
              height={1200}
              priority={true}
            />
          </div>
        </div>
        
        {/* Canvas Description */}
        <div className="prose prose-gray max-w-none mb-8">
          <p className="text-base md:text-lg leading-relaxed tracking-tighter font-normal text-gray-700">
            Watch AI employees work within intelligent canvases designed for autonomous task execution. 
            From financial modeling to legal document analysis, each canvas becomes a specialized 
            workspace where AI knowledge workers deliver professional-grade results.
          </p>
        </div>
      </section>



      {/* Core Features */}
      <section className="mb-12">
        <h2 className="text-xl md:text-2xl tracking-tighter font-normal text-black mb-6">
          67 Specialized AI Knowledge Workers
        </h2>
        
        <div className="space-y-8">
          {/* Finance & Investment */}
          <div>
            <h3 className="text-lg md:text-xl tracking-tighter font-normal text-black mb-2">
              Finance & Investment Specialists (12)
            </h3>
            <p className="text-sm md:text-base leading-relaxed tracking-tighter font-normal text-gray-700 mb-3">
              From financial accountants to investment analysts, our AI employees handle complex 
              financial modeling, risk assessment, and investment analysis. They process balance 
              sheets, generate forecasts, and create sophisticated financial simulations.
            </p>
            <div className="space-y-2">
              <p className="text-xs md:text-sm leading-relaxed tracking-tighter font-normal text-gray-600">
                • Financial modeling and forecasting
              </p>
              <p className="text-xs md:text-sm leading-relaxed tracking-tighter font-normal text-gray-600">
                • Risk assessment and portfolio optimization
              </p>
              <p className="text-xs md:text-sm leading-relaxed tracking-tighter font-normal text-gray-600">
                • Audit compliance and tax optimization
              </p>
            </div>
          </div>

          {/* Real Estate Operations */}
          <div>
            <h3 className="text-lg md:text-xl tracking-tighter font-normal text-black mb-2">
              Real Estate Operations (8)
            </h3>
            <p className="text-sm md:text-base leading-relaxed tracking-tighter font-normal text-gray-700 mb-3">
              Specialized AI employees for property management, asset analysis, and real estate 
              investment. They analyze lease agreements, manage tenant relationships, and provide 
              comprehensive market intelligence for CRE decisions.
            </p>
            <div className="space-y-2">
              <p className="text-xs md:text-sm leading-relaxed tracking-tighter font-normal text-gray-600">
                • Property portfolio management
              </p>
              <p className="text-xs md:text-sm leading-relaxed tracking-tighter font-normal text-gray-600">
                • Market analysis and valuation
              </p>
              <p className="text-xs md:text-sm leading-relaxed tracking-tighter font-normal text-gray-600">
                • Lease optimization and tenant screening
              </p>
            </div>
          </div>

          {/* Legal & Compliance */}
          <div>
            <h3 className="text-lg md:text-xl tracking-tighter font-normal text-black mb-2">
              Legal & Compliance (8)
            </h3>
            <p className="text-sm md:text-base leading-relaxed tracking-tighter font-normal text-gray-700 mb-3">
              AI legal experts handle contract analysis, regulatory compliance, and litigation 
              support. They review legal documents, ensure regulatory adherence, and provide 
              predictive insights for legal outcomes.
            </p>
            <div className="space-y-2">
              <p className="text-xs md:text-sm leading-relaxed tracking-tighter font-normal text-gray-600">
                • Contract analysis and risk identification
              </p>
              <p className="text-xs md:text-sm leading-relaxed tracking-tighter font-normal text-gray-600">
                • Regulatory compliance monitoring
              </p>
              <p className="text-xs md:text-sm leading-relaxed tracking-tighter font-normal text-gray-600">
                • Legal research and case outcome prediction
              </p>
            </div>
          </div>

          {/* Business Operations */}
          <div>
            <h3 className="text-lg md:text-xl tracking-tighter font-normal text-black mb-2">
              Business Operations & More (39)
            </h3>
            <p className="text-sm md:text-base leading-relaxed tracking-tighter font-normal text-gray-700 mb-3">
              Comprehensive coverage across Insurance, Marketing, Consulting, and Business 
              Operations. These AI employees handle everything from policy compliance to 
              campaign optimization, strategic consulting to operational efficiency.
            </p>
            <div className="space-y-2">
              <p className="text-xs md:text-sm leading-relaxed tracking-tighter font-normal text-gray-600">
                • Insurance underwriting and claims processing
              </p>
              <p className="text-xs md:text-sm leading-relaxed tracking-tighter font-normal text-gray-600">
                • Marketing analytics and campaign management
              </p>
              <p className="text-xs md:text-sm leading-relaxed tracking-tighter font-normal text-gray-600">
                • Strategic consulting and business intelligence
              </p>
            </div>
          </div>
        </div>
      </section>


    </PolicyLayout>
  );
};

export default Features;
