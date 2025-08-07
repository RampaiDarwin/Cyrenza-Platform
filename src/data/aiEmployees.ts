import { 
  BarChart3, 
  PenTool, 
  Brain, 
  Zap, 
  Target,
  TrendingUp,
  Users,
  Award,
  CheckCircle2,
  Clock,
  Star
} from 'lucide-react';
import type { AIEmployeeDetails } from '@/components/ui/AIEmployeeModal';

export const aiEmployeesData: AIEmployeeDetails[] = [
  {
    id: 'cy-strategic-analyst',
    name: 'Cy Strategic Analyst',
    role: 'Strategic Planning & Business Intelligence',
    tagline: 'Turning complex data into strategic advantages for your business',
    avatar: '/avatars/cy-strategic.png',
    description: 'Cy Strategic Analyst is your dedicated business intelligence partner, specializing in transforming raw data into actionable strategic insights. With advanced analytical capabilities and deep understanding of market dynamics, Cy helps organizations identify opportunities, mitigate risks, and make data-driven decisions that drive sustainable growth.',
    icon: BarChart3,
    color: 'blue',
    status: 'Online',
    responseTime: '< 30 seconds',
    satisfaction: '98.5%',
    specialties: [
      'Market Analysis & Competitive Intelligence',
      'Financial Modeling & ROI Optimization',
      'Risk Assessment & Mitigation Strategies',
      'Business Process Optimization',
      'Strategic Planning & Roadmap Development'
    ],
    capabilities: [
      'Advanced data visualization and dashboard creation',
      'Predictive analytics and forecasting models',
      'Market trend analysis and opportunity identification',
      'Competitor analysis and benchmarking',
      'Financial performance analysis and reporting',
      'Strategic recommendation development',
      'Risk management framework design',
      'KPI tracking and performance monitoring'
    ],
    useCases: [
      'Increased client revenue by 23% through market opportunity analysis and strategic repositioning recommendations',
      'Reduced operational costs by 18% via comprehensive business process optimization and automation roadmap',
      'Identified emerging market trends 6 months ahead of competitors, enabling first-mover advantage'
    ],
    metrics: [
      { label: 'Projects Completed', value: '1,247', icon: CheckCircle2 },
      { label: 'Avg. ROI Generated', value: '312%', icon: TrendingUp },
      { label: 'Response Time', value: '< 30s', icon: Clock },
      { label: 'Client Satisfaction', value: '98.5%', icon: Star }
    ]
  },
  {
    id: 'cy-marketing-specialist',
    name: 'Cy Marketing Specialist',
    role: 'Digital Marketing & Campaign Management',
    tagline: 'Creating compelling campaigns that convert prospects into loyal customers',
    avatar: '/avatars/cy-marketing.png',
    description: 'Cy Marketing Specialist combines creative excellence with data-driven precision to deliver marketing campaigns that resonate with your audience and drive measurable results. From brand strategy to conversion optimization, Cy manages every aspect of your marketing funnel with expertise and innovation.',
    icon: PenTool,
    color: 'green',
    status: 'Online',
    responseTime: '< 45 seconds',
    satisfaction: '97.8%',
    specialties: [
      'Content Strategy & Creation',
      'Social Media Management & Advertising',
      'Email Marketing & Automation',
      'SEO/SEM & Digital Advertising',
      'Brand Development & Positioning'
    ],
    capabilities: [
      'Multi-channel campaign development and execution',
      'Content creation across all digital platforms',
      'Advanced audience segmentation and targeting',
      'Marketing automation workflow design',
      'Performance tracking and optimization',
      'Brand voice development and consistency',
      'Conversion rate optimization',
      'Marketing budget allocation and ROI analysis'
    ],
    useCases: [
      'Boosted client engagement by 156% through personalized email marketing campaigns and social media strategy',
      'Generated 2.3M+ impressions and 45% increase in qualified leads via integrated digital advertising campaign',
      'Improved brand recognition by 67% through comprehensive content strategy and consistent brand messaging'
    ],
    metrics: [
      { label: 'Campaigns Created', value: '892', icon: Target },
      { label: 'Avg. Conversion Rate', value: '12.4%', icon: TrendingUp },
      { label: 'Response Time', value: '< 45s', icon: Clock },
      { label: 'Client Satisfaction', value: '97.8%', icon: Star }
    ]
  },
  {
    id: 'cy-data-analyst',
    name: 'Cy Data Analyst',
    role: 'Data Science & Analytics',
    tagline: 'Uncovering hidden patterns in your data to fuel intelligent decisions',
    avatar: '/avatars/cy-data.png',
    description: 'Cy Data Analyst specializes in extracting meaningful insights from complex datasets, applying advanced statistical methods and machine learning techniques to solve business challenges. With expertise in data engineering, visualization, and predictive modeling, Cy transforms raw information into strategic intelligence.',
    icon: Brain,
    color: 'purple',
    status: 'Online',
    responseTime: '< 1 minute',
    satisfaction: '99.1%',
    specialties: [
      'Statistical Analysis & Modeling',
      'Machine Learning & AI Implementation',
      'Data Visualization & Reporting',
      'Database Management & Optimization',
      'Predictive Analytics & Forecasting'
    ],
    capabilities: [
      'Advanced statistical analysis and hypothesis testing',
      'Machine learning model development and deployment',
      'Custom dashboard and visualization creation',
      'Data pipeline design and automation',
      'Predictive modeling and trend analysis',
      'A/B testing and experimentation design',
      'Database optimization and query performance',
      'Real-time analytics and monitoring systems'
    ],
    useCases: [
      'Developed predictive model that reduced customer churn by 34% and saved $2.1M annually in retention costs',
      'Created automated reporting system that decreased manual analysis time by 75% while improving accuracy',
      'Identified revenue optimization opportunities worth $850K through advanced customer behavior analysis'
    ],
    metrics: [
      { label: 'Models Deployed', value: '456', icon: Brain },
      { label: 'Data Accuracy', value: '99.7%', icon: CheckCircle2 },
      { label: 'Response Time', value: '< 1m', icon: Clock },
      { label: 'Client Satisfaction', value: '99.1%', icon: Star }
    ]
  },
  {
    id: 'cy-operations',
    name: 'Cy Operations',
    role: 'Operations & Process Optimization',
    tagline: 'Streamlining workflows and maximizing operational efficiency across your organization',
    avatar: '/avatars/cy-operations.png',
    description: 'Cy Operations excels at identifying inefficiencies and implementing systematic improvements that enhance productivity and reduce costs. With deep expertise in process design, workflow automation, and operational excellence, Cy ensures your business runs like a well-oiled machine.',
    icon: Zap,
    color: 'orange',
    status: 'Available',
    responseTime: '< 2 minutes',
    satisfaction: '96.9%',
    specialties: [
      'Process Design & Optimization',
      'Workflow Automation & Integration',
      'Quality Management & Compliance',
      'Resource Planning & Allocation',
      'Performance Monitoring & Improvement'
    ],
    capabilities: [
      'Comprehensive process mapping and analysis',
      'Workflow automation tool implementation',
      'Quality assurance framework development',
      'Resource optimization and planning',
      'Performance metrics design and tracking',
      'Standard operating procedure creation',
      'Cross-functional collaboration facilitation',
      'Continuous improvement program management'
    ],
    useCases: [
      'Reduced processing time by 42% through workflow automation and eliminated 15 hours of manual work per week',
      'Improved operational efficiency by 28% via comprehensive process redesign and staff training programs',
      'Achieved 99.2% quality compliance rate through systematic quality management framework implementation'
    ],
    metrics: [
      { label: 'Processes Optimized', value: '234', icon: Zap },
      { label: 'Efficiency Gained', value: '+38%', icon: TrendingUp },
      { label: 'Response Time', value: '< 2m', icon: Clock },
      { label: 'Client Satisfaction', value: '96.9%', icon: Star }
    ]
  },
  {
    id: 'cy-innovations',
    name: 'Cy Innovations',
    role: 'Innovation & Technology Strategy',
    tagline: 'Driving creative solutions and exploring emerging technology opportunities for competitive advantage',
    avatar: '/avatars/cy-innovations.png',
    description: 'Cy Innovations is dedicated to identifying breakthrough technologies and innovative approaches that transform business operations. With expertise in emerging tech evaluation, creative problem-solving, and strategic innovation, Cy helps organizations stay ahead of the curve.',
    icon: Brain,
    color: 'pink',
    status: 'Available',
    responseTime: '< 1 minute',
    satisfaction: '98.2%',
    specialties: [
      'Emerging Technology Assessment',
      'Innovation Strategy Development',
      'Creative Problem Solving',
      'Tech Trend Analysis & Forecasting',
      'Digital Transformation Planning'
    ],
    capabilities: [
      'Technology landscape analysis and evaluation',
      'Innovation workshop facilitation',
      'Proof of concept development',
      'Strategic technology roadmap creation',
      'Competitive technology intelligence',
      'Creative ideation and brainstorming',
      'Digital transformation planning',
      'Innovation metrics and KPI development'
    ],
    useCases: [
      'Identified AI automation opportunity that reduced manual work by 60% and saved $1.5M annually',
      'Developed innovation framework that generated 25+ viable product concepts in 6 months',
      'Led digital transformation initiative that improved customer experience scores by 45%'
    ],
    metrics: [
      { label: 'Innovations Delivered', value: '89', icon: Brain },
      { label: 'ROI Generated', value: '420%', icon: TrendingUp },
      { label: 'Response Time', value: '< 1m', icon: Clock },
      { label: 'Client Satisfaction', value: '98.2%', icon: Star }
    ]
  },
  {
    id: 'cy-customer-success',
    name: 'Cy Customer Success',
    role: 'Customer Experience & Success Management',
    tagline: 'Building lasting relationships through exceptional customer experiences and proactive support',
    avatar: '/avatars/cy-customer.png',
    description: 'Cy Customer Success is dedicated to ensuring every customer interaction exceeds expectations and drives long-term loyalty. With expertise in relationship management, customer journey optimization, and success metrics, Cy transforms customer experiences into competitive advantages.',
    icon: Users,
    color: 'pink',
    status: 'Online',
    responseTime: '< 15 seconds',
    satisfaction: '99.3%',
    specialties: [
      'Customer Journey Mapping & Optimization',
      'Relationship Management & Retention',
      'Support Process Design & Implementation',
      'Customer Feedback Analysis & Action',
      'Success Metrics & KPI Development'
    ],
    capabilities: [
      'Comprehensive customer journey analysis and optimization',
      'Personalized customer success plan development',
      'Proactive customer health monitoring and intervention',
      'Customer feedback collection and analysis',
      'Retention strategy design and implementation',
      'Customer onboarding process optimization',
      'Success metrics tracking and reporting',
      'Cross-selling and upselling opportunity identification'
    ],
    useCases: [
      'Increased customer retention rate by 31% through proactive engagement and personalized success planning',
      'Reduced customer support response time by 65% while improving first-contact resolution to 89%',
      'Generated $1.2M in additional revenue through strategic upselling and customer expansion programs'
    ],
    metrics: [
      { label: 'Customers Served', value: '3,247', icon: Users },
      { label: 'Retention Rate', value: '94.2%', icon: Award },
      { label: 'Response Time', value: '< 15s', icon: Clock },
      { label: 'Client Satisfaction', value: '99.3%', icon: Star }
    ]
  }
];
