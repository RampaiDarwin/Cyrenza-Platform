import { Link, useSearchParams } from 'react-router-dom';
import { PolicyLayout } from '@/components/layout/PolicyLayout';
import { ArrowLeft, Calendar, Clock, ShoppingCart, TrendingUp, Users, Zap, CheckCircle, Target, BarChart3 } from 'lucide-react';
import cyrenzaLogo from '@/assets/cyrenza-logo.svg';

const ECommercePage = () => {
  const [searchParams] = useSearchParams()
  const fromSolutions = searchParams.get('from') === 'solutions'
  const tabParam = searchParams.get('tab') || 'ecommerce'
  
  return (
    <PolicyLayout title="AI Workforce Solutions for E-commerce" lastUpdated="August 24, 2025">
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
          Optimize Operations While You Focus on Growth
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
            E-commerce success demands continuous optimization across dozens of variables: inventory 
            management, pricing strategies, customer behavior analysis, multi-channel marketing, 
            and competitive positioning. Traditional approaches require hiring specialists for each 
            area or juggling multiple software tools and vendors.
          </p>
          <p className="text-gray-700 mb-4 font-normal tracking-tighter">
            Cyrenza provides AI employees specialized in e-commerce operations, delivering continuous 
            analysis, optimization recommendations, and strategic insights that help businesses grow 
            revenue while reducing operational complexity and costs.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            The E-commerce Optimization Challenge
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <ShoppingCart className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Multi-Channel Complexity
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Managing inventory, pricing, and marketing across Amazon, Shopify, social platforms, 
                and marketplaces requires specialized knowledge and constant optimization. Each channel 
                has unique algorithms and performance factors.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <BarChart3 className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Customer Behavior Analysis
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Understanding customer preferences, purchasing patterns, and conversion optimization 
                requires sophisticated analysis. Most analytics tools provide data without actionable 
                insights for immediate implementation.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Operational Scaling Challenges
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Growing e-commerce businesses face exponential increases in operational complexity: 
                inventory management, customer service, marketing optimization, and performance 
                tracking across multiple channels.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <Target className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Competitive Pricing Pressure
                </h3>
              </div>
              <p className="text-gray-700 text-sm font-normal tracking-tighter">
                Maintaining competitive pricing while preserving margins requires constant market 
                monitoring and dynamic pricing strategies. Manual price management becomes impossible 
                at scale.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            How Cyrenza Optimizes E-commerce Operations
          </h2>
          
          <div className="space-y-6">
            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <Zap className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Continuous Performance Optimization
                </h3>
              </div>
              <p className="text-gray-700 font-normal tracking-tighter mb-4">
                Deploy AI employees for ongoing analysis of product performance, pricing strategies, 
                and conversion optimization across all sales channels. Receive detailed, actionable 
                recommendations for immediate implementation and revenue improvement.
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Product performance analysis and optimization
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Dynamic pricing strategy and competitive monitoring
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Conversion rate optimization across all channels
                  </span>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <Users className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Advanced Customer Intelligence
                </h3>
              </div>
              <p className="text-gray-700 font-normal tracking-tighter mb-4">
                Implement sophisticated customer behavior analysis, segmentation, and personalization 
                strategies without requiring specialized analytical staff. Understand customer 
                preferences and optimize experiences accordingly.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="font-medium text-black mb-2">Customer Analysis:</p>
                    <p className="text-gray-600">Behavioral segmentation</p>
                    <p className="text-gray-600">Purchase pattern analysis</p>
                    <p className="text-gray-600">Lifetime value optimization</p>
                  </div>
                  <div>
                    <p className="font-medium text-black mb-2">Personalization:</p>
                    <p className="text-gray-600">Dynamic product recommendations</p>
                    <p className="text-gray-600">Targeted marketing campaigns</p>
                    <p className="text-gray-600">Custom pricing strategies</p>
                  </div>
                  <div>
                    <p className="font-medium text-black mb-2">Optimization:</p>
                    <p className="text-gray-600">A/B testing frameworks</p>
                    <p className="text-gray-600">Conversion funnel analysis</p>
                    <p className="text-gray-600">User experience enhancement</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-6 h-6 text-gray-600" />
                <h3 className="text-lg font-normal text-black tracking-tighter">
                  Strategic Growth Planning
                </h3>
              </div>
              <p className="text-gray-700 font-normal tracking-tighter">
                Access strategic planning capabilities for market expansion, product development, 
                and operational scaling without external consulting costs. Receive data-driven 
                growth recommendations based on current performance and market opportunities.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            E-commerce Implementation Roadmap
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">1</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Performance Baseline & Audit</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Comprehensive analysis of current performance across all channels, identifying 
                  immediate optimization opportunities and establishing success metrics for 
                  AI employee deployment.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">2</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Single-Channel Optimization</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Begin with your highest-revenue channel to demonstrate immediate impact. Deploy 
                  AI employees for product optimization, pricing strategy, and customer analysis 
                  on primary platform.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">3</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Multi-Channel Expansion</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Scale AI employee capabilities across all sales channels, implementing 
                  cross-platform optimization strategies and unified customer experience 
                  improvements.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-sm font-normal text-gray-700">4</span>
              </div>
              <div>
                <h4 className="font-normal text-black mb-2 tracking-tighter">Advanced Growth Strategies</h4>
                <p className="text-gray-700 text-sm font-normal tracking-tighter">
                  Implement sophisticated growth tactics: market expansion analysis, new product 
                  opportunity identification, and advanced customer lifetime value optimization 
                  across all touchpoints.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-normal text-black mb-4 tracking-tighter">
            Proven E-commerce Results
          </h2>
          
          <p className="text-gray-700 mb-6 font-normal tracking-tighter">
            E-commerce businesses implementing Cyrenza AI employees achieve measurable revenue 
            improvements and operational efficiencies within the first 30-45 days:
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-normal text-black tracking-tighter">Revenue Impact</h3>
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    15-30% improvement in conversion rates
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    20-40% increase in average order value
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    25-35% improvement in customer lifetime value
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
                    60% reduction in manual optimization tasks
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Improved inventory turnover and demand forecasting
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-700 font-normal tracking-tighter">
                    Enhanced competitive positioning and market responsiveness
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-gray-700 font-normal tracking-tighter mt-6">
            These improvements compound over time as AI employees continuously learn from 
            performance data and market changes, providing businesses with sustainable competitive 
            advantages in increasingly crowded e-commerce markets.
          </p>
        </section>
      </article>
    </PolicyLayout>
  );
};

export default ECommercePage;
