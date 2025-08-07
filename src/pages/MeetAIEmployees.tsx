import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Brain, MessageCircle, BarChart3, PenTool, Shield, Search, Zap, Clock, Star } from 'lucide-react';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';

// AI Employee data
const aiEmployees = [
  {
    id: 'alex-support',
    name: 'Alex',
    role: 'Customer Support Specialist',
    department: 'Customer Success',
    avatar: '👨‍💼',
    specialties: ['24/7 Support', 'Multi-language', 'Issue Resolution', 'Knowledge Base'],
    description: 'Alex is your dedicated customer support specialist who never sleeps. With advanced natural language processing and access to your entire knowledge base, Alex can handle customer inquiries, troubleshoot issues, and escalate complex problems to human agents when needed.',
    capabilities: [
      'Instant response to customer inquiries',
      'Support in 50+ languages',
      'Integration with helpdesk systems',
      'Sentiment analysis and escalation',
      'Knowledge base management',
      'Customer satisfaction tracking'
    ],
    metrics: {
      responseTime: '< 2 seconds',
      resolutionRate: '89%',
      languages: '50+',
      availability: '24/7'
    },
    icon: MessageCircle
  },
  {
    id: 'sarah-analyst',
    name: 'Sarah',
    role: 'Data Analysis Expert',
    department: 'Analytics',
    avatar: '👩‍💻',
    specialties: ['Data Mining', 'Predictive Analytics', 'Reporting', 'Insights'],
    description: 'Sarah transforms your raw data into actionable insights. She can analyze complex datasets, identify trends, create comprehensive reports, and provide strategic recommendations to drive your business forward.',
    capabilities: [
      'Advanced statistical analysis',
      'Predictive modeling and forecasting',
      'Automated report generation',
      'Data visualization and dashboards',
      'Pattern recognition and anomaly detection',
      'A/B testing and experimentation'
    ],
    metrics: {
      accuracy: '96%',
      reportTime: '5 minutes',
      dataPoints: '1M+',
      insights: 'Real-time'
    },
    icon: BarChart3
  },
  {
    id: 'marcus-creative',
    name: 'Marcus',
    role: 'Content Creation Specialist',
    department: 'Marketing',
    avatar: '🎨',
    specialties: ['Copywriting', 'SEO Content', 'Social Media', 'Brand Voice'],
    description: 'Marcus is your creative powerhouse, capable of generating high-quality content across all formats. From blog posts and social media content to email campaigns and product descriptions, Marcus maintains your brand voice while optimizing for engagement.',
    capabilities: [
      'Blog posts and articles',
      'Social media content and campaigns',
      'Email marketing copy',
      'Product descriptions and landing pages',
      'SEO-optimized content',
      'Multi-format content adaptation'
    ],
    metrics: {
      wordsPerHour: '10,000+',
      seoScore: '95%',
      engagement: '+45%',
      consistency: '100%'
    },
    icon: PenTool
  },
  {
    id: 'david-security',
    name: 'David',
    role: 'Cybersecurity Analyst',
    department: 'Security',
    avatar: '🛡️',
    specialties: ['Threat Detection', 'Security Monitoring', 'Compliance', 'Risk Assessment'],
    description: 'David is your vigilant cybersecurity guardian, continuously monitoring your systems for threats and vulnerabilities. He ensures compliance with security standards and provides real-time threat intelligence to keep your business protected.',
    capabilities: [
      'Real-time threat monitoring',
      'Vulnerability assessment and management',
      'Security incident response',
      'Compliance reporting and auditing',
      'Risk analysis and mitigation',
      'Security awareness training'
    ],
    metrics: {
      monitoring: '24/7',
      responseTime: '< 30 seconds',
      threatDetection: '99.7%',
      compliance: '100%'
    },
    icon: Shield
  },
  {
    id: 'emma-research',
    name: 'Emma',
    role: 'Research Specialist',
    department: 'Strategy',
    avatar: '🔍',
    specialties: ['Market Research', 'Competitive Analysis', 'Trend Monitoring', 'Due Diligence'],
    description: 'Emma is your dedicated research specialist who can dive deep into any topic, industry, or market. She provides comprehensive research reports, competitive intelligence, and strategic insights to inform your business decisions.',
    capabilities: [
      'Comprehensive market research',
      'Competitive landscape analysis',
      'Industry trend monitoring',
      'Lead generation and qualification',
      'Academic and technical research',
      'Due diligence investigations'
    ],
    metrics: {
      researchSpeed: '10x faster',
      sources: '1000+',
      accuracy: '98%',
      languages: '25+'
    },
    icon: Search
  },
  {
    id: 'kai-automation',
    name: 'Kai',
    role: 'Process Automation Expert',
    department: 'Operations',
    avatar: '⚡',
    specialties: ['Workflow Optimization', 'Task Automation', 'Integration', 'Efficiency'],
    description: 'Kai specializes in identifying and automating repetitive processes across your organization. From simple task automation to complex workflow orchestration, Kai helps streamline operations and boost productivity.',
    capabilities: [
      'Workflow design and optimization',
      'Cross-platform integrations',
      'Automated task scheduling',
      'Process monitoring and optimization',
      'Custom automation solutions',
      'Performance metrics and reporting'
    ],
    metrics: {
      efficiency: '+78%',
      automatedTasks: '500+',
      timesSaved: '40 hrs/week',
      errorReduction: '95%'
    },
    icon: Zap
  }
];

export const MeetAIEmployees: React.FC = () => {
  return (
    <div className="min-h-screen bg-white">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-white">
        <div className="absolute inset-y-0 right-1/2 -z-10 mr-16 w-[200%] origin-bottom-left skew-x-[-30deg] bg-white shadow-xl shadow-blue-600/10 ring-1 ring-blue-50 sm:mr-28 lg:mr-0 xl:mr-16 xl:origin-center" />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="mx-auto max-w-2xl lg:max-w-4xl text-center">
            <div className="flex justify-center mb-8">
              <Badge variant="outline" className="px-4 py-2 text-sm font-medium border-blue-200 text-blue-700">
                <Brain className="w-4 h-4 mr-2" />
                Meet Your AI Workforce
              </Badge>
            </div>
            
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl lg:text-7xl mb-8">
              Meet Our{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                AI Employees
              </span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
              Each AI employee is specially trained and equipped with unique skills to excel in their role. 
              Get to know the team that will transform how your business operates.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700" asChild>
                <Link to="/register">
                  Start Your Free Trial
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/demo">Schedule Demo</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* AI Employees Grid */}
      <div className="py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Your Specialized AI Team
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Each AI employee brings unique expertise and capabilities to enhance different aspects of your business operations.
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
            {aiEmployees.map((employee) => (
              <div
                key={employee.id}
                className="group bg-white rounded-xl border border-gray-200 p-8 hover:shadow-xl hover:border-blue-200 transition-all duration-300"
              >
                <div className="flex items-start gap-6">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-50 to-purple-50 rounded-full flex items-center justify-center border border-blue-100 group-hover:border-blue-200 transition-colors">
                      <employee.icon className="w-8 h-8 text-blue-600" />
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">{employee.avatar}</span>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">{employee.name}</h3>
                        <p className="text-sm text-blue-600 font-medium">{employee.role}</p>
                        <p className="text-xs text-gray-500">{employee.department}</p>
                      </div>
                    </div>
                    
                    <p className="text-gray-600 mb-4 leading-relaxed">
                      {employee.description}
                    </p>
                    
                    {/* Specialties */}
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-900 mb-2">Core Specialties:</p>
                      <div className="flex flex-wrap gap-2">
                        {employee.specialties.map((specialty) => (
                          <Badge key={specialty} variant="secondary" className="text-xs">
                            {specialty}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    {/* Key Metrics */}
                    <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                      {Object.entries(employee.metrics).map(([key, value]) => (
                        <div key={key} className="text-center">
                          <p className="text-lg font-semibold text-gray-900">{value}</p>
                          <p className="text-xs text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Overview */}
      <div className="py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose Cyrenza AI Employees?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our AI employees are designed to integrate seamlessly into your workflow and deliver exceptional results.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Always Available</h3>
              <p className="text-gray-600">
                Your AI employees work 24/7 without breaks, ensuring continuous productivity and support.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Instant Scaling</h3>
              <p className="text-gray-600">
                Scale your workforce instantly without recruitment delays or training periods.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Star className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Consistent Quality</h3>
              <p className="text-gray-600">
                Deliver consistent, high-quality results without the variability of human performance.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Meet Your New AI Team?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Start your free trial today and see how our AI employees can transform your business operations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" asChild>
              <Link to="/register">
                Start Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600" asChild>
              <Link to="/talk-to-sales">Talk to Sales</Link>
            </Button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};
