import { Link, useSearchParams } from 'react-router-dom';
import { PolicyLayout } from '@/components/layout/PolicyLayout';
import { ArrowLeft, Calendar, Clock, Rocket, TrendingUp, Users, DollarSign, Zap, CheckCircle } from 'lucide-react';
import cyrenzaLogo from '@/assets/cyrenza-logo.svg';

const StartupsPage = () => {
  const [searchParams] = useSearchParams()
  const fromSolutions = searchParams.get('from') === 'solutions'
  const tabParam = searchParams.get('tab') || 'startups'
  
  return (
    <PolicyLayout title="AI Workforce Solutions for Startups" lastUpdated="August 24, 2025">
      {/* Back to Solutions */}
      <div className="mb-6">
        <Link 
          to={fromSolutions ? `/solutions?tab=${tabParam}` : "/solutions"} 
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 text-sm font-normal tracking-tighter"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Solutions
        </Link>
      </div>

      {/* Article Header */}
      <header className="mb-8">
        <h1 className="text-3xl font-normal text-black mb-4 tracking-tighter">
          Scale Without the Traditional Overhead
        </h1>
        
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-6">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span className="font-normal tracking-tighter">August 24, 2025</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span className="font-normal tracking-tighter">5 min read</span>
          </div>
        </div>

        {/* Featured Image */}
        <div className="w-full h-64 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg flex items-center justify-center mb-6">
          <div className="text-center">
            <img 
              src={cyrenzaLogo} 
              alt="Cyrenza Logo" 
              className="w-16 h-16 mx-auto"
            />
          </div>
        </div>
      </header>

      <article className="prose max-w-none">
        <section className="mb-8">
          <p className="text-gray-700 mb-4 font-normal tracking-tighter">
            Startups face a fundamental challenge: you need the expertise of seasoned professionals 
            across multiple disciplines, but lack the resources to hire an entire experienced team. 
            Traditional hiring means choosing between burning through runway quickly or compromising 
            on the quality of strategic work that could make or break your venture.
          </p>
          <p className="text-gray-700 mb-4 font-normal tracking-tighter">
            Cyrenza transforms this equation by providing AI employees that deliver professional-grade 
            work across strategy, marketing, operations, and analytics from day one—without the overhead 
            of salaries, benefits, or long-term commitments.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            The Startup Reality Check
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <DollarSign className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Limited Initial Capital
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Early-stage funding must stretch across product development, market validation, and 
                growth initiatives. Hiring specialists for each function can consume 60-70% of your 
                runway before achieving product-market fit.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <Users className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Diverse Expertise Requirements
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Success requires competencies in strategy, marketing, operations, data analysis, 
                and business development. Finding and affording top talent in each area during 
                early stages is often prohibitive.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <Zap className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Speed-to-Market Pressure
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Startup timelines demand immediate execution across multiple fronts. Traditional 
                recruitment processes can delay critical initiatives by 3-6 months, potentially 
                missing market opportunities.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Scaling Uncertainty
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Startups must build capabilities that can scale rapidly, but predicting exact 
                needs is impossible. Fixed hiring commitments create inflexibility during 
                pivot or growth phases.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            The Cyrenza Advantage for Startups
          </h2>
          
          <div className="space-y-6">
            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <Rocket className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Immediate Access to Senior-Level Capabilities
                </h3>
              </div>
              <p className="text-gray-700 font-normal tracking-tighter mb-4">
                Deploy AI employees with expertise equivalent to senior consultants and analysts. 
                Access strategic thinking, market research, competitive intelligence, and operational 
                optimization without the 6-figure salaries.
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Strategic business analysis and planning
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Market research and competitive intelligence
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Financial modeling and investor presentation prep
                  </span>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <DollarSign className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Variable Cost Structure That Scales
                </h3>
              </div>
              <p className="text-gray-700 font-normal tracking-tighter mb-4">
                Pay only for the work you need, when you need it. Scale your AI workforce up during 
                growth phases or down during lean periods. No fixed salaries, benefits, or equity 
                commitments that strain early-stage budgets.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium text-black mb-1">Traditional Hiring:</p>
                    <p className="text-gray-600">$150K+ per senior hire</p>
                    <p className="text-gray-600">Benefits & equity</p>
                    <p className="text-gray-600">12-month commitments</p>
                  </div>
                  <div>
                    <p className="font-medium text-black mb-1">Cyrenza AI Employees:</p>
                    <p className="text-gray-600">Project-based pricing</p>
                    <p className="text-gray-600">No benefits overhead</p>
                    <p className="text-gray-600">Scale up/down instantly</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <Zap className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Zero-Delay Implementation
                </h3>
              </div>
              <p className="text-gray-700 font-normal tracking-tighter">
                Begin leveraging specialized capabilities immediately. No recruitment delays, 
                training periods, or knowledge transfer phases. Your AI employees are ready 
                to deliver results from day one, helping you capitalize on time-sensitive 
                opportunities.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            Real-World Implementation Examples
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">1</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Pre-Seed Market Validation</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Deploy AI employees for comprehensive market research, competitive analysis, 
                  and customer interview analysis. Validate product-market fit hypotheses with 
                  professional-grade research before committing significant development resources.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">2</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Series A Preparation</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Leverage AI employees for financial modeling, market sizing, competitive 
                  positioning, and investor deck development. Prepare professional-grade 
                  materials that increase funding success rates.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">3</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Go-to-Market Execution</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Implement AI employees for content creation, marketing campaign development, 
                  customer acquisition strategy, and performance optimization across multiple 
                  channels simultaneously.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">4</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Operational Scaling</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Use AI employees for process optimization, performance tracking, customer 
                  success analysis, and operational efficiency improvements as you scale 
                  from startup to growth-stage company.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            Expected Outcomes and Success Metrics
          </h2>
          
          <p className="text-gray-700 mb-6 font-normal tracking-tighter">
            Startups implementing Cyrenza AI employees typically experience measurable improvements 
            across key business metrics within the first 90 days:
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-normal text-black tracking-tighter">Financial Impact</h3>
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    60-80% reduction in professional services costs
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    3-6 month runway extension through operational efficiency
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Improved investor presentation quality and funding success rates
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-normal text-black tracking-tighter">Operational Benefits</h3>
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    50% faster time-to-market for new initiatives
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Enhanced strategic decision-making through data-driven insights
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Scalable operations foundation for future growth phases
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-gray-700 font-normal tracking-tighter mt-6">
            This approach enables founders to focus their time and energy on product development, 
            team building, and fundraising—the activities that truly require human creativity and 
            relationship-building—while maintaining professional standards across all other 
            business functions.
          </p>
        </section>
      </article>
    </PolicyLayout>
  );
};

export default StartupsPage;
