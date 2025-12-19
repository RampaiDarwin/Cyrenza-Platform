import { Link, useSearchParams } from 'react-router-dom';
import { PolicyLayout } from '@/components/layout/PolicyLayout';
import { ArrowLeft, Calendar, Clock, Building2, Shield, TrendingUp, Users, Zap, CheckCircle, Target } from 'lucide-react';
import cyrenzaLogo from '@/assets/cyrenza-logo.svg';

const EnterprisesPage = () => {
  const [searchParams] = useSearchParams()
  const fromSolutions = searchParams.get('from') === 'solutions'
  const tabParam = searchParams.get('tab') || 'enterprises'
  
  return (
    <PolicyLayout title="AI Workforce Solutions for Enterprises" lastUpdated="August 24, 2025">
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
          Reduce Operational Complexity While Maintaining Standards
        </h1>
        
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-6">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span className="font-normal tracking-tighter">August 24, 2025</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span className="font-normal tracking-tighter">6 min read</span>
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
            Large organizations face a paradox: the very systems and processes that enabled growth 
            now create inefficiencies, bureaucratic bottlenecks, and escalating costs. Traditional 
            solutions—adding more staff, external consultants, or complex software—often compound 
            the problem rather than solving it.
          </p>
          <p className="text-gray-700 mb-4 font-normal tracking-tighter">
            Cyrenza provides enterprise-grade AI employees that integrate seamlessly with existing 
            systems, delivering consistent high-quality work across strategic analysis, operational 
            optimization, and data processing while actually reducing organizational complexity.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            The Enterprise Challenge Matrix
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <Building2 className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Process Inefficiencies & Bureaucracy
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Complex approval chains, redundant processes, and departmental silos slow 
                decision-making and project execution. Each additional layer adds weeks or 
                months to critical initiatives.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Rising Analytical & Strategic Costs
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Enterprise analytics requires large specialized teams or expensive external 
                consultants. A single strategic project can cost $500K+ and take 6-12 months 
                to complete.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Integration & Standardization Challenges
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Maintaining consistent processes across departments, regions, and business units 
                while accommodating local requirements creates ongoing operational complexity.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <Users className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Talent Acquisition & Retention
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Finding senior analytical talent takes 6-9 months, with total hiring costs 
                exceeding $100K per position. High turnover rates require continuous 
                recruitment and knowledge transfer.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            How Cyrenza Transforms Enterprise Operations
          </h2>
          
          <div className="space-y-6">
            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <Target className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Streamlined Analytical Processes
                </h3>
              </div>
              <p className="text-gray-700 font-normal tracking-tighter mb-4">
                Deploy AI employees for comprehensive data analysis, strategic research, and 
                operational assessments across multiple departments simultaneously. Maintain 
                consistent analytical standards while reducing dependency on external consultants.
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Cross-departmental performance analysis
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Market intelligence and competitive positioning
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Strategic planning and business case development
                  </span>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <Zap className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Process Optimization & Standardization
                </h3>
              </div>
              <p className="text-gray-700 font-normal tracking-tighter mb-4">
                Implement standardized approaches to common enterprise functions while maintaining 
                flexibility for department-specific requirements. Reduce bureaucratic overhead 
                through automated analysis and intelligent recommendation generation.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="font-medium text-black mb-2">Before Cyrenza:</p>
                    <p className="text-gray-600">12-week strategic analysis</p>
                    <p className="text-gray-600">$500K+ consulting costs</p>
                    <p className="text-gray-600">Inconsistent methodologies</p>
                  </div>
                  <div>
                    <p className="font-medium text-black mb-2">With Cyrenza:</p>
                    <p className="text-gray-600">2-3 week delivery</p>
                    <p className="text-gray-600">80% cost reduction</p>
                    <p className="text-gray-600">Standardized processes</p>
                  </div>
                  <div>
                    <p className="font-medium text-black mb-2">Ongoing Benefits:</p>
                    <p className="text-gray-600">Continuous optimization</p>
                    <p className="text-gray-600">Real-time insights</p>
                    <p className="text-gray-600">Global consistency</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Global Expertise Deployment
                </h3>
              </div>
              <p className="text-gray-700 font-normal tracking-tighter">
                Access specialized analytical and strategic capabilities across global operations 
                without geographical constraints. Deploy consistent expertise to multiple locations 
                simultaneously, ensuring standardized approaches while accommodating local market 
                requirements.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            Enterprise Implementation Framework
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">1</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Assessment & Integration Planning</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Comprehensive evaluation of current processes, systems, and analytical capabilities. 
                  Design integration strategy that works with existing infrastructure while 
                  identifying optimization opportunities.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">2</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Pilot Department Deployment</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Begin with high-impact, lower-risk department to demonstrate value and refine 
                  processes. Establish success metrics and change management protocols before 
                  broader organizational rollout.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">3</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Cross-Functional Expansion</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Scale AI employee deployment across departments, maintaining standardized 
                  approaches while accommodating specific functional requirements. Establish 
                  centers of excellence for ongoing optimization.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">4</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Global Standardization</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Implement consistent AI employee capabilities across all regions and business 
                  units, ensuring standardized analytical approaches while maintaining flexibility 
                  for local market requirements.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            Measurable Enterprise Outcomes
          </h2>
          
          <p className="text-gray-700 mb-6 font-normal tracking-tighter">
            Enterprises implementing Cyrenza AI employees consistently achieve significant improvements 
            in operational efficiency and strategic capability within the first quarter:
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-normal text-black tracking-tighter">Cost Optimization</h3>
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    70-85% reduction in external consulting expenses
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    40-60% faster strategic project delivery
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    25-35% reduction in administrative overhead
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-normal text-black tracking-tighter">Strategic Advantages</h3>
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Enhanced decision-making speed and quality
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Improved analytical consistency across all departments
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Increased organizational agility and responsiveness
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-gray-700 font-normal tracking-tighter mt-6">
            This transformation enables organizations to redirect human talent toward strategic 
            initiatives, relationship management, and innovation while maintaining enterprise-grade 
            standards for analytical and operational work through AI employee capabilities.
          </p>
        </section>
      </article>
    </PolicyLayout>
  );
};

export default EnterprisesPage;
