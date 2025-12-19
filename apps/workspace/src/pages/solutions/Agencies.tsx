import { Link, useSearchParams } from 'react-router-dom';
import { PolicyLayout } from '@/components/layout/PolicyLayout';
import { ArrowLeft, Calendar, Clock, Briefcase, TrendingUp, Users, Zap, CheckCircle, Target, DollarSign } from 'lucide-react';
import cyrenzaLogo from '@/assets/cyrenza-logo.svg';

const AgenciesPage = () => {
  const [searchParams] = useSearchParams()
  const fromSolutions = searchParams.get('from') === 'solutions'
  const tabParam = searchParams.get('tab') || 'agencies'
  
  return (
    <PolicyLayout title="AI Workforce Solutions for Agencies" lastUpdated="August 24, 2025">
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
          Scale Client Delivery Without Expanding Payroll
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
            Agencies operate in a constant balancing act: delivering exceptional work that justifies 
            premium pricing while maintaining profit margins in an increasingly competitive market. 
            Traditional scaling requires hiring expensive talent, which erodes margins and creates 
            capacity constraints that limit growth potential.
          </p>
          <p className="text-gray-700 mb-4 font-normal tracking-tighter">
            Cyrenza transforms this equation by providing AI employees that handle research, analysis, 
            content creation, and strategic work at consultant-level quality, enabling agencies to 
            take on larger projects and more clients while actually improving profitability.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            The Agency Profitability Challenge
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <DollarSign className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Margin Pressure from Staff Costs
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Senior talent commands $100K+ salaries plus benefits, consuming 65-75% of project 
                budgets. This leaves little room for competitive pricing while maintaining healthy 
                profit margins.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <Users className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Recruitment & Retention Challenges
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Finding skilled talent takes 3-6 months, creating bottlenecks when client demand 
                increases. Annual turnover rates of 20-30% require continuous recruitment investments.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <Target className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Capacity Limitations
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Agencies often decline profitable projects when human resources reach capacity. 
                Scaling quickly to meet demand spikes remains challenging with traditional staffing.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <Briefcase className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Client Scope Creep
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Fixed-price projects often expand beyond original scope, requiring additional 
                work without corresponding revenue increases, further eroding project profitability.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            How Cyrenza Transforms Agency Operations
          </h2>
          
          <div className="space-y-6">
            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <Zap className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Immediate Capacity Expansion
                </h3>
              </div>
              <p className="text-gray-700 font-normal tracking-tighter mb-4">
                Deploy AI employees for research, analysis, content creation, and strategic work 
                without recruitment delays. Handle multiple complex client projects simultaneously 
                with consistent quality standards across all deliverables.
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Market research and competitive analysis
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Content creation and campaign development
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Strategic planning and recommendation development
                  </span>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Improved Project Margins
                </h3>
              </div>
              <p className="text-gray-700 font-normal tracking-tighter mb-4">
                Reduce labor costs on routine analytical tasks while maintaining service quality. 
                Allocate human talent to high-value client interactions, creative work, and 
                relationship management that truly require human insight and creativity.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium text-black mb-2">Traditional Agency Model:</p>
                    <p className="text-gray-600">$150K annual cost per senior analyst</p>
                    <p className="text-gray-600">Benefits and overhead: +35%</p>
                    <p className="text-gray-600">Project margins: 15-25%</p>
                    <p className="text-gray-600">Capacity constraints limit growth</p>
                  </div>
                  <div>
                    <p className="font-medium text-black mb-2">With Cyrenza AI Employees:</p>
                    <p className="text-gray-600">Project-based AI employee costs</p>
                    <p className="text-gray-600">No benefits or overhead</p>
                    <p className="text-gray-600">Project margins: 35-50%</p>
                    <p className="text-gray-600">Unlimited scaling potential</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <Target className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Scalable Delivery Model
                </h3>
              </div>
              <p className="text-gray-700 font-normal tracking-tighter">
                Accept larger enterprise contracts and complex multi-phase projects without 
                proportional increases in operational overhead. Scale delivery capacity up during 
                busy periods or down during slower months, maintaining profitability year-round.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            Agency Success Implementation Path
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">1</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Pilot Project Integration</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Begin with one client project to demonstrate AI employee capabilities and 
                  establish quality control processes. Measure improvement in delivery speed 
                  and margin enhancement before broader implementation.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">2</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Service Line Expansion</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Expand AI employee deployment across different service offerings—strategy, 
                  content, analytics, and research. Develop standardized processes that ensure 
                  consistent quality across all client deliverables.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">3</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Competitive Repositioning</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Leverage improved margins and faster delivery to offer more competitive pricing 
                  or enhanced service packages. Win larger contracts by demonstrating superior 
                  analytical capabilities and delivery speed.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">4</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Enterprise Client Acquisition</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Use expanded capacity to pursue enterprise contracts and complex projects 
                  that were previously beyond your resource capabilities. Deliver enterprise-grade 
                  work without enterprise-level overhead costs.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            Proven Agency Outcomes
          </h2>
          
          <p className="text-gray-700 mb-6 font-normal tracking-tighter">
            Agencies implementing Cyrenza AI employees achieve measurable improvements in both 
            profitability and client satisfaction within the first 60 days:
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-normal text-black tracking-tighter">Financial Performance</h3>
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    40-60% improvement in project margins
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    3x increase in project capacity without hiring
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    50% faster project delivery times
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-normal text-black tracking-tighter">Client Satisfaction</h3>
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Enhanced deliverable quality and depth
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Ability to handle urgent requests and scope changes
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Competitive advantage in proposal processes
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-gray-700 font-normal tracking-tighter mt-6">
            This transformation enables agencies to pursue larger enterprise contracts and complex 
            projects that were previously beyond their capacity constraints, while maintaining the 
            agility and personalized service that differentiates them from larger consulting firms.
          </p>
        </section>
      </article>
    </PolicyLayout>
  );
};

export default AgenciesPage;
