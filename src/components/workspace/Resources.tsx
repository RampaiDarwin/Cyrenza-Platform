import React, { useState, useEffect } from 'react';
import {
  Upload,
  Download,
  Share2,
  Trash2,
  MoreHorizontal,
  FileText,
  Eye,
  Edit,
  ChevronDown,
  X,
  BookOpen,
  Building,
  User,
  Clock
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';
import { FileUpload } from '@/components/ui/FileUpload';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { useWorkspace } from '@/store/workspace';
import { useAuthStore } from '@/store';
import { wikiService, agentsService } from '@/services/apiClient';
import type { Agent } from '@/services/agents.service';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { AIChatSidePeek } from './AIChatSidePeek';
import { AIChatFloatingButton } from './AIChatFloatingButton';

// Wiki Knowledge Base Types
interface WikiPage {
  id: string;
  title: string;
  category: string; // Dynamic category based on content
  content: string;
  summary: string;
  lastUpdated: Date;
  updatedBy: string;
  tags: string[];
  relatedPages: string[];
  icon: React.ComponentType<{ className?: string }>;
}

// File type definitions
interface ResourceFile {
  id: string;
  name: string;
  type: 'folder' | 'document' | 'spreadsheet' | 'presentation' | 'image' | 'video' | 'audio' | 'pdf' | 'archive' | 'code' | 'other';
  size?: number;
  mimeType?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  tags: string[];
  description?: string;
  parentId?: string;
  isStarred: boolean;
  path: string;
  downloadCount: number;
  isShared: boolean;
  sharedWith?: string[];
  url?: string;
}

// PRODUCTION: No demo resources - empty for new users
const sampleResources: ResourceFile[] = [];

// PRODUCTION: No demo wiki pages - empty for new users  
const wikiPages: WikiPage[] = [];

// Hidden for later reference - contains massive wiki content
// Keep type definitions but no demo content
const _hiddenDemoWikiPages: WikiPage[] = [
  {
    id: 'business-overview',
    title: 'Business Overview',
    category: 'business-overview',
    icon: Building,
    summary: 'Comprehensive overview of Cyrenza Platform business operations, structure, and core functions.',
    lastUpdated: new Date('2024-12-10'),
    updatedBy: 'CY_STRATEGY_CONSULTANT',
    tags: ['business', 'overview', 'operations', 'structure'],
    relatedPages: [],
    content: `<h1>Cyrenza Platform Business Overview</h1>

<h2>Revolutionary Vision for Enterprise Intelligence</h2>

<p>Cyrenza Platform stands at the forefront of the fourth industrial revolution, representing a fundamental paradigm shift in how enterprises conceptualize and execute work. Unlike traditional software solutions that merely automate predefined processes, Cyrenza introduces a revolutionary approach to business operations through the deployment of specialized AI employees who possess human-level cognitive capabilities, domain expertise, and the adaptive intelligence necessary to handle complex, dynamic business challenges.</p>

<p>The platform emerges from years of research into organizational psychology, workflow optimization, and artificial intelligence development, addressing the core inefficiencies that plague modern enterprises. Traditional business models rely heavily on human expertise, which, while invaluable, creates inherent limitations in terms of scalability, consistency, and operational speed. Cyrenza transcends these limitations by deploying AI employees who can process vast amounts of information, make nuanced decisions, and execute complex workflows with the sophistication of human experts but with the reliability, speed, and scalability that only artificial intelligence can provide.</p>

<p>This transformation goes beyond simple automation or digital transformation initiatives. Cyrenza creates an entirely new category of enterprise intelligence where AI employees function as true colleagues, understanding context, adapting to changing requirements, and contributing meaningfully to strategic objectives. The platform's architecture enables organizations to build hybrid workforces that combine the creativity and strategic thinking of human employees with the analytical power and operational consistency of AI employees.</p>

<h2>Comprehensive Business Architecture</h2>

<p>The Cyrenza business model represents a revolutionary departure from traditional enterprise software approaches. Rather than providing tools that human employees must learn and operate, Cyrenza delivers intelligent workers who understand business processes, possess domain expertise, and can execute complex tasks with minimal supervision. This fundamental shift transforms the relationship between technology and work, moving from human-operated systems to intelligent collaborators who enhance organizational capabilities.</p>

<p>Our platform architecture centers on the deployment of specialized AI employees across eight major business verticals, each designed to address specific industry challenges and operational requirements. These AI employees are not generic automation tools but sophisticated intelligence systems trained extensively in their respective domains, understanding not only the technical requirements of their roles but also the strategic context, compliance considerations, and nuanced decision-making that characterizes expert-level performance.</p>

<p>The Canvas-based workspace represents a breakthrough in human-AI collaboration design. Traditional enterprise software forces users to adapt their thinking to rigid interface structures and predefined workflows. Cyrenza's canvas approach inverts this relationship, providing infinite flexibility that adapts to how work actually gets done. Teams can organize projects, manage tasks, analyze data, and collaborate across multiple modalities within environments that feel natural and intuitive. This design philosophy ensures that AI employees integrate seamlessly into existing team dynamics while enhancing rather than disrupting established workflows.</p>

<p>Our target market encompasses organizations across the complexity spectrum, from Fortune 500 enterprises seeking to maintain competitive advantage through operational excellence to emerging businesses requiring scalable solutions that can grow with their evolving needs. Professional services firms find particular value in Cyrenza's ability to augment specialized expertise, while regulated industries benefit from AI employees' ability to maintain strict compliance standards while processing complex information at scale.</p>

<h2>Specialized Vertical Intelligence</h2>

<p>Finance and Investment operations represent one of our most sophisticated deployment areas, where AI employees demonstrate exceptional capabilities in financial analysis, risk assessment, and strategic planning. These specialized AI employees possess deep understanding of financial markets, regulatory requirements, and analytical frameworks that enable them to process complex financial data, identify investment opportunities, and generate comprehensive reports that meet institutional standards. They can simultaneously monitor multiple market conditions, analyze portfolio performance, and provide real-time insights that inform critical financial decisions, all while maintaining strict compliance with regulatory requirements and industry best practices.</p>

<p>Real Estate Operations showcase the platform's ability to handle complex, multi-faceted business processes that require both analytical sophistication and market intuition. Our AI employees understand local market dynamics, regulatory environments, and property valuation methodologies, enabling them to support everything from property acquisition analysis to portfolio optimization. They can evaluate development opportunities, assess market trends, manage tenant relationships, and optimize property performance through data-driven insights that would typically require teams of human experts to generate.</p>

<p>Legal and Compliance operations demonstrate Cyrenza's capability to handle highly specialized, knowledge-intensive work that requires precision, thoroughness, and deep understanding of complex regulatory frameworks. AI employees in this vertical can review contracts, conduct legal research, analyze regulatory changes, and provide strategic guidance while maintaining the accuracy and attention to detail that legal work demands. They understand jurisdictional differences, can identify potential risks and opportunities, and generate comprehensive analyses that support strategic decision-making across multiple legal domains.</p>

<p>Insurance Operations reveal the platform's strength in managing complex, data-intensive processes that require both analytical rigor and strategic insight. AI employees specializing in insurance can assess risk factors, process claims, evaluate policy applications, and generate actuarial analyses while maintaining strict adherence to regulatory requirements and industry standards. They can identify patterns across vast datasets, detect potential fraud, and optimize pricing strategies based on comprehensive risk assessments that incorporate multiple variables and market conditions.</p>

<p>Consulting Services demonstrate how AI employees can augment high-level strategic thinking and analysis. These specialized AI employees can conduct market research, analyze competitive landscapes, develop strategic recommendations, and support implementation planning across diverse industries and business contexts. They possess the analytical sophistication to handle complex business challenges while maintaining the strategic perspective necessary to generate actionable insights that drive organizational success.</p>

<p>Marketing Operations showcase the platform's ability to manage complex, multi-channel marketing ecosystems that require both creative insight and analytical rigor. AI employees can optimize campaign performance in real-time, analyze customer behavior patterns, conduct market research, and develop strategic marketing recommendations based on comprehensive data analysis. They understand customer segmentation, can identify emerging trends, and generate marketing strategies that drive measurable business results across multiple channels and market segments.</p>

<h2>Strategic Competitive Positioning</h2>

<p>Cyrenza's competitive advantage stems from our fundamental approach to AI employee development and deployment. While most enterprise AI solutions focus on automating specific tasks or providing analytical tools, Cyrenza creates intelligent workers who understand business context, possess domain expertise, and can adapt to changing requirements. This specialization enables our AI employees to deliver performance that not only matches but often exceeds human expert capabilities while maintaining the consistency and scalability that traditional workforces cannot achieve.</p>

<p>The platform's Canvas-Based Workspace represents a revolutionary approach to work organization that addresses fundamental limitations in traditional project management and collaboration tools. Rather than forcing teams to adapt their thinking to rigid software structures, our canvas approach provides infinite flexibility that accommodates diverse thinking styles, project types, and collaboration patterns. This design philosophy ensures that AI employees integrate naturally into existing team dynamics while enhancing rather than disrupting established workflows and communication patterns.</p>

<p>Our Integration Ecosystem addresses one of the most significant challenges facing enterprise AI adoption: the need to work seamlessly with existing business systems and workflows. Cyrenza's architecture includes native integrations with over 200 business applications, enabling AI employees to access necessary data, update systems, and coordinate with other business processes without requiring extensive system modifications or workflow disruptions. This integration capability ensures that organizations can realize immediate value from AI employee deployment while building foundations for expanded implementation over time.</p>

<h2>Financial Performance and Market Dynamics</h2>

<p>Cyrenza's revenue model reflects the platform's value creation approach, with multiple streams that provide both immediate operational benefits and long-term strategic advantages. Our Software-as-a-Service subscriptions enable organizations to scale their AI workforce according to evolving needs, with pricing models that align with value creation rather than simply software licensing. This approach ensures that organizations can expand their AI employee deployment as they realize benefits and identify additional opportunities for intelligent automation.</p>

<p>Professional Services represent a critical component of our value proposition, ensuring successful AI employee integration and optimization. Our implementation methodology addresses the unique challenges of introducing AI employees into existing organizational structures, providing change management support, training programs, and ongoing optimization services that maximize the value of AI employee deployment. This comprehensive approach to implementation ensures that organizations can realize benefits quickly while building capabilities for long-term success.</p>

<p>Enterprise Licensing provides custom solutions for large-scale deployments that require specialized configurations, industry-specific compliance measures, or unique integration requirements. Our enterprise approach includes dedicated support, custom AI employee development, and strategic consulting that helps large organizations transform their operations through intelligent automation while maintaining their competitive advantages and operational excellence standards.</p>

<p>Our market performance demonstrates strong customer satisfaction and retention, with organizations consistently reporting significant improvements in operational efficiency, decision-making quality, and strategic capability development. The compound nature of AI employee value creation means that benefits accelerate over time as AI employees learn organizational preferences, develop domain expertise, and identify optimization opportunities that drive continuous improvement in business performance.</p>

<h2>Advanced Technology Foundation</h2>

<p>Cyrenza's technology infrastructure represents the culmination of advances in artificial intelligence, machine learning, and enterprise software architecture. Our platform utilizes advanced transformer architectures combined with specialized training methodologies that enable AI employees to develop deep domain expertise while maintaining the flexibility to adapt to changing business requirements. This technological foundation ensures that AI employees can handle complex, nuanced tasks that require both analytical sophistication and contextual understanding.</p>

<p>The platform's multi-cloud architecture provides enterprise-grade reliability, security, and scalability while ensuring global accessibility and performance optimization. Our infrastructure design includes comprehensive security measures, compliance frameworks, and data protection capabilities that meet the stringent requirements of regulated industries and enterprise customers. This robust foundation enables organizations to deploy AI employees with confidence, knowing that their data and operations are protected by industry-leading security measures.</p>

<p>Continuous learning and improvement capabilities distinguish Cyrenza AI employees from static automation solutions. Our AI employees analyze outcomes, identify optimization opportunities, and refine their approaches based on real-world performance and feedback. This learning capability ensures that AI employee performance improves over time, creating compound value that enhances organizational capabilities and competitive advantage through sustained interaction and experience accumulation.</p>

<p><em>This comprehensive business overview represents Cyrenza Platform's position as a transformative force in enterprise intelligence as of September 2025, with continuous evolution reflecting our commitment to advancing the future of work through intelligent automation and human-AI collaboration.</em></p>`
  }
];

// PRODUCTION: No AI-generated demo resources
const cyGeneratedResources: ResourceFile[] = [];

// Get file type representation with consistent black file icon
const getFileTypeDisplay = (type: ResourceFile['type'], fileName?: string) => {
  const extension = fileName ? fileName.split('.').pop()?.toLowerCase() : '';
  
  // Return consistent styling for all file types using real file type icons
  return { 
    icon: ({ className }: { className?: string }) => (
      <img 
        src={getFileTypeIcon(fileName || '', type)} 
        alt={`${type} file`}
        className={className}
        onError={(e) => {
          e.currentTarget.src = 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_default.svg';
        }}
      />
    ),
    bgColor: 'bg-gray-50', 
    textColor: 'text-gray-700',
    label: getFileTypeLabel(type, extension)
  };
};

// Get appropriate label for file type
const getFileTypeLabel = (type: ResourceFile['type'], extension?: string) => {
  switch (type) {
    case 'folder': 
      return 'Folder';
    case 'document':
      if (extension === 'docx' || extension === 'doc') return 'Word Document';
      if (extension === 'txt') return 'Text File';
      return 'Document';
    case 'spreadsheet':
      if (extension === 'xlsx' || extension === 'xls') return 'Excel Spreadsheet';
      if (extension === 'csv') return 'CSV File';
      return 'Spreadsheet';
    case 'presentation':
      if (extension === 'pptx' || extension === 'ppt') return 'PowerPoint';
      return 'Presentation';
    case 'pdf':
      return 'PDF Document';
    case 'image':
      if (extension === 'svg') return 'SVG Image';
      if (extension === 'png') return 'PNG Image';
      return 'Image';
    case 'video':
      if (extension === 'mp4') return 'MP4 Video';
      if (extension === 'mov') return 'MOV Video';
      return 'Video';
    case 'audio':
      return 'Audio';
    case 'archive':
      if (extension === 'zip') return 'ZIP Archive';
      return 'Archive';
    case 'code':
      if (extension === 'js' || extension === 'jsx') return 'JavaScript';
      if (extension === 'ts' || extension === 'tsx') return 'TypeScript';
      if (extension === 'py' ) return 'Python';
      if (extension === 'json') return 'JSON Config';
      if (extension === 'html') return 'HTML';
      if (extension === 'css') return 'CSS';
      return 'Code';
    default:
      return 'File';
  }
};

// Format file size
const formatFileSize = (bytes?: number) => {
  if (!bytes) return '';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
};

// Function to get file type icon from CDN
const getFileTypeIcon = (fileName: string, fileType?: string) => {
  const extension = fileName.split('.').pop()?.toLowerCase();
  
  // Map file extensions and types to their respective icon URLs
  const iconMap: { [key: string]: string } = {
    // Microsoft Office
    'doc': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_word.svg',
    'docx': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_word.svg',
    'xls': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_excel.svg',
    'xlsx': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_excel.svg',
    'ppt': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_powerpoint.svg',
    'pptx': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_powerpoint.svg',
    
    // PDF
    'pdf': 'https://upload.wikimedia.org/wikipedia/commons/8/87/PDF_file_icon.svg',
    
    // Images
    'jpg': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_image.svg',
    'jpeg': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_image.svg',
    'png': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_image.svg',
    'gif': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_image.svg',
    'svg': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_svg.svg',
    'webp': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_image.svg',
    
    // Video
    'mp4': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_video.svg',
    'avi': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_video.svg',
    'mov': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_video.svg',
    'wmv': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_video.svg',
    'mkv': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_video.svg',
    
    // Audio
    'mp3': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_audio.svg',
    'wav': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_audio.svg',
    'flac': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_audio.svg',
    'aac': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_audio.svg',
    
    // Archive
    'zip': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_zip.svg',
    'rar': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_zip.svg',
    '7z': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_zip.svg',
    'tar': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_zip.svg',
    
    // Text/Code
    'txt': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_text.svg',
    'json': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_json.svg',
    'xml': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_xml.svg',
    'csv': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_excel.svg',
    
    // Fallback by file type
    'folder': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/folder.svg',
    'image': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_image.svg',
    'video': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_video.svg',
    'audio': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_audio.svg',
    'document': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_word.svg',
    'spreadsheet': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_excel.svg',
    'presentation': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_powerpoint.svg',
  };
  
  // Try extension first, then file type, then fallback
  return iconMap[extension || ''] || iconMap[fileType || ''] || 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_default.svg';
};

// Generate sample content for different file types
const generateSampleContent = (resource: ResourceFile) => {
  switch (resource.type) {
    case 'document':
      if (resource.name.includes('Team_Meeting_Notes')) {
        return `# Team Meeting Notes - December 7, 2024

## Attendees
- Sarah Johnson (Project Manager)
- Mike Chen (Frontend Developer)
- Lisa Rodriguez (Backend Developer)
- James Wilson (UI/UX Designer)

## Agenda Items

### 1. Sprint Review
- Completed 8/10 planned user stories
- Demo of new dashboard features
- Bug fixes for mobile responsiveness

### 2. Current Blockers
- API integration delays (Backend team)
- Design system updates needed (UI/UX)
- Performance optimization required (Frontend)

### 3. Next Sprint Planning
- Focus on user authentication improvements
- Implement new search functionality
- Code review process updates

## Action Items
- [ ] Sarah: Schedule follow-up with backend team
- [ ] Mike: Complete performance optimization by EOW
- [ ] Lisa: Finalize API documentation
- [ ] James: Deliver updated design system components

## Next Meeting: December 14, 2024`;
      }
      if (resource.name.includes('Employee_Handbook')) {
        return `# Employee Handbook

## Welcome to Cyrenza Platform

### Company Overview
Cyrenza Platform is a leading AI-powered business automation company...

### Our Values
- Innovation and Excellence
- Collaboration and Teamwork
- Customer-Centric Approach
- Continuous Learning

### Employment Policies
#### Work Hours
- Standard hours: 9:00 AM - 5:00 PM
- Flexible working arrangements available
- Remote work options

#### Benefits
- Health and dental insurance
- 401(k) matching
- Unlimited PTO policy
- Professional development budget`;
      }
      return `# Document Content

This is a sample document showing how content would appear in the preview.

## Features
- Rich text formatting
- Structured content
- Professional appearance

## Usage
This preview demonstrates how documents would be displayed in the Resources section.`;

    case 'code':
      if (resource.name.includes('App_Architecture.js')) {
        return `// App Architecture Configuration
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store';

// Layout Components
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import Footer from './components/layout/Footer';

// Page Components
import Dashboard from './pages/Dashboard';
import Workspace from './pages/Workspace';
import Resources from './pages/Resources';
import Settings from './pages/Settings';

const App = () => {
  return (
    <Provider store={store}>
      <Router>
        <div className="app-container">
          <Header />
          <div className="main-content">
            <Sidebar />
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/workspace" element={<Workspace />} />
              <Route path="/resources" element={<Resources />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </Router>
    </Provider>
  );
};

export default App;`;
      }
      if (resource.name.includes('Database_Schema.ts')) {
        return `// Database Schema Definitions
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user' | 'viewer';
  createdAt: Date;
  updatedAt: Date;
}

export interface Resource {
  id: string;
  name: string;
  type: ResourceType;
  size?: number;
  ownerId: string;
  sharedWith: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  members: WorkspaceMember[];
  resources: Resource[];
  settings: WorkspaceSettings;
}

export type ResourceType = 
  | 'document' 
  | 'image' 
  | 'video' 
  | 'code' 
  | 'archive';

export interface WorkspaceMember {
  userId: string;
  role: 'owner' | 'admin' | 'member';
  joinedAt: Date;
}`;
      }
      if (resource.name.includes('ML_Training_Script.py')) {
        return `#!/usr/bin/env python3
"""
Machine Learning Training Script
Cyrenza AI/ML Team
"""

import numpy as np
import pandas as pd
import tensorflow as tf
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

class ModelTrainer:
    def __init__(self, config):
        self.config = config;
        self.model = None;
        self.scaler = StandardScaler();
    
    def load_data(self, filepath):
        """Load and preprocess training data"""
        data = pd.read_csv(filepath);
        X = data.drop('target', axis=1);
        y = data['target'];
        
        # Split the data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        );
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train);
        X_test_scaled = self.scaler.transform(X_test);
        
        return X_train_scaled, X_test_scaled, y_train, y_test;
    
    def build_model(self, input_shape):
        """Build neural network model"""
        model = tf.keras.Sequential([
            tf.keras.layers.Dense(128, activation='relu', input_shape=input_shape),
            tf.keras.layers.Dropout(0.3),
            tf.keras.layers.Dense(64, activation='relu'),
            tf.keras.layers.Dropout(0.3),
            tf.keras.layers.Dense(1, activation='sigmoid')
        ]);
        
        model.compile(
            optimizer='adam',
            loss='binary_crossentropy',
            metrics=['accuracy']
        );
        
        return model;
    
    def train(self, X_train, y_train, X_val, y_val):
        """Train the model"""
        self.model = self.build_model((X_train.shape[1],));
        
        history = self.model.fit(
            X_train, y_train,
            epochs=self.config['epochs'],
            batch_size=self.config['batch_size'],
            validation_data=(X_val, y_val),
            verbose=1
        );
        
        return history;

if __name__ == "__main__":
    config = {
        'epochs': 100,
        'batch_size': 32,
        'learning_rate': 0.001
    };
    
    trainer = ModelTrainer(config);
    # Load and train model
    print("Starting model training...");`;
      }
      if (resource.name.includes('Config_Settings.json')) {
        return `{
  "app": {
    "name": "Cyrenza Platform",
    "version": "2.1.0",
    "environment": "production",
    "debug": false
  },
  "database": {
    "host": "localhost",
    "port": 5432,
    "name": "cyrenza_db",
    "ssl": true,
    "pool": {
      "min": 2,
      "max": 10
    }
  },
  "redis": {
    "host": "localhost",
    "port": 6379,
    "ttl": 3600
  },
  "auth": {
    "jwt": {
      "secret": "***",
      "expiresIn": "24h"
    },
    "oauth": {
      "google": {
        "clientId": "***",
        "redirectUri": "/auth/google/callback"
      },
      "microsoft": {
        "clientId": "***",
        "redirectUri": "/auth/microsoft/callback"
      }
    }
  },
  "storage": {
    "provider": "aws-s3",
    "bucket": "cyrenza-files",
    "region": "us-east-1",
    "maxFileSize": "50MB"
  },
  "features": {
    "aiAssistant": true,
    "filePreview": true,
    "realTimeCollaboration": true,
    "workspaceSharing": true
  }
}`;
      }
      return `// Sample Code File
console.log('Hello, World!');

function sampleFunction() {
  return 'This is a preview of code content';
}`;

    case 'spreadsheet':
      if (resource.name.includes('Customer_Data_Export')) {
        return `Customer ID,Name,Email,Company,Last Login,Status,Revenue
001,John Smith,john.smith@acme.com,Acme Corp,2024-12-07,Active,$15000
002,Sarah Johnson,sarah.j@techstart.io,TechStart,2024-12-06,Active,$8500
003,Mike Chen,mike.chen@designco.com,DesignCo,2024-12-05,Inactive,$22000
004,Lisa Rodriguez,lisa.r@innovate.net,Innovate Inc,2024-12-07,Active,$12500
005,James Wilson,james.w@futuretech.org,FutureTech,2024-12-04,Pending,$0
006,Emma Davis,emma.davis@solutions.com,Solutions Ltd,2024-12-07,Active,$18700
007,Alex Brown,alex.brown@startup.co,StartupCo,2024-12-03,Active,$9200
008,Rachel Green,rachel.g@enterprise.biz,Enterprise Corp,2024-12-07,Active,$31000`;
      }
      return `Revenue Q4 2024
Month,Product Sales,Service Revenue,Total
October,$125000,$45000,$170000
November,$134000,$52000,$186000
December,$142000,$58000,$200000
Total,$401000,$155000,$556000`;

    case 'pdf':
      return 'PDF preview would show embedded PDF viewer here';

    default:
      return `Preview for ${resource.name}

File Type: ${resource.type}
Size: ${resource.size ? formatFileSize(resource.size) : 'Unknown'}
Created: ${resource.createdAt.toLocaleDateString()}
Modified: ${resource.updatedAt.toLocaleDateString()}

This file type supports preview functionality.`;
  }
};

// ShareModal component
const ShareModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  resource: ResourceFile;
}> = ({ isOpen, onClose, resource }) => {
  const [email, setEmail] = useState('');
  const [sharedWith, setSharedWith] = useState<string[]>(resource.sharedWith || []);

  const handleShare = () => {
    if (email && !sharedWith.includes(email)) {
      setSharedWith([...sharedWith, email]);
      setEmail('');
    }
  };

  const handleRemove = (emailToRemove: string) => {
    setSharedWith(sharedWith.filter(e => e !== emailToRemove));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-normal tracking-tighter">Share {resource.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Input
              type="email"
              placeholder="Enter email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 font-normal tracking-tighter placeholder:font-normal placeholder:tracking-tighter"
            />
            <Button onClick={handleShare} disabled={!email} className="font-normal tracking-tighter">Share</Button>
          </div>
          {sharedWith.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-normal tracking-tighter">Shared with:</h4>
              <div className="space-y-2">
                {sharedWith.map((email) => (
                  <div key={email} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                    <span className="text-sm font-normal tracking-tighter">{email}</span>
                    <Button variant="ghost" size="sm" onClick={() => handleRemove(email)} className="font-normal tracking-tighter">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

// RenameModal component
const RenameModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  resource: ResourceFile;
  onRename: (newName: string) => void;
}> = ({ isOpen, onClose, resource, onRename }) => {
  const [newName, setNewName] = useState(resource.name);

  // Reset the name when the modal opens for a new resource
  React.useEffect(() => {
    if (isOpen) {
      setNewName(resource.name);
    }
  }, [isOpen, resource.name]);

  const handleRename = () => {
    const trimmedName = newName.trim();
    if (trimmedName && trimmedName !== resource.name) {
      onRename(trimmedName);
      onClose();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleRename();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-normal tracking-tighter">Rename {resource.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter new name"
            autoFocus
            className="font-normal tracking-tighter placeholder:font-normal placeholder:tracking-tighter"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose} className="font-normal tracking-tighter">Cancel</Button>
            <Button onClick={handleRename} disabled={!newName.trim() || newName.trim() === resource.name} className="font-normal tracking-tighter">
              Rename
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Table Row Component
const ResourceTableRow: React.FC<{
  resource: ResourceFile;
  onDelete: (id: string) => void;
  onRename: (id: string, newName: string) => void;
  onNotification: (message: string) => void;
  isCyGenerated?: boolean;
}> = ({ resource, onDelete, onRename, onNotification, isCyGenerated = false }) => {
  const [showPreview, setShowPreview] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const fileType = getFileTypeDisplay(resource.type, resource.name);
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  // Cleanup function
  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handlePreview = () => {
    setDropdownOpen(false); // Close dropdown first
    // Always show preview in modal, not external site
    timeoutRef.current = setTimeout(() => {
      setShowPreview(true);
    }, 100);
  };

  const handleDownload = () => {
    setDropdownOpen(false); // Close dropdown first
    
    if (resource.url) {
      // For files with URLs, open in new tab or trigger download
      const link = document.createElement('a');
      link.href = resource.url;
      link.download = resource.name;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // Show notification for files without download URLs
      alert(`Download would start for: ${resource.name}`);
    }
  };

  const handleClosePreview = () => {
    setShowPreview(false);
  };

  const handleOpenShare = () => {
    setDropdownOpen(false);
    timeoutRef.current = setTimeout(() => {
      setShowShareModal(true);
    }, 100);
  };

  const handleOpenRename = () => {
    setDropdownOpen(false);
    timeoutRef.current = setTimeout(() => {
      setShowRenameModal(true);
    }, 100);
  };

  const handleOpenDelete = () => {
    setDropdownOpen(false);
    timeoutRef.current = setTimeout(() => {
      setShowDeleteAlert(true);
    }, 100);
  };

  return (
    <tr className="hover:bg-gray-50 group">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className={cn("w-8 h-8 rounded flex items-center justify-center flex-shrink-0", fileType.bgColor)}>
            <img 
              src={getFileTypeIcon(resource.name, resource.type)} 
              alt={`${resource.type} file`}
              className="w-5 h-5"
              onError={(e) => {
                e.currentTarget.src = 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_default.svg';
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-normal tracking-tighter text-gray-900 truncate">{resource.name}</span>
              <span className={cn("text-xs px-1.5 py-0.5 rounded-full font-normal tracking-tighter", fileType.bgColor, fileType.textColor)}>
                {fileType.label}
              </span>
              {isCyGenerated && (
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-normal tracking-tighter">
                  Cy Generated
                </span>
              )}
            </div>
            {resource.description && (
              <p className="text-xs text-gray-500 font-normal tracking-tighter truncate">{resource.description}</p>
            )}
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-gray-500 font-normal tracking-tighter">
        {resource.size ? formatFileSize(resource.size) : '—'}
      </td>
      <td className="px-4 py-3 text-sm text-gray-500 font-normal tracking-tighter">
        {formatDistanceToNow(resource.updatedAt, { addSuffix: true })}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
          <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
            <DropdownMenuTrigger asChild>
              <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                <MoreHorizontal className="h-4 w-4 text-gray-400" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="font-normal tracking-tighter">
              <DropdownMenuItem onClick={handlePreview} className="font-normal tracking-tighter">
                <Eye className="h-3.5 w-3.5 mr-2" />Preview
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDownload} className="font-normal tracking-tighter">
                <Download className="h-3.5 w-3.5 mr-2" />Download
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleOpenShare} className="font-normal tracking-tighter">
                <Share2 className="h-3.5 w-3.5 mr-2" />Share
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {!isCyGenerated && (
                <>
                  <DropdownMenuItem onClick={handleOpenRename} className="font-normal tracking-tighter">
                    <Edit className="h-3.5 w-3.5 mr-2" />Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={handleOpenDelete}
                    className="text-red-600 font-normal tracking-tighter"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-2" />Delete
                  </DropdownMenuItem>
                </>
              )}
              {isCyGenerated && (
                <DropdownMenuItem 
                  disabled
                  className="text-gray-400 font-normal tracking-tighter cursor-not-allowed"
                >
                  Cy generated resources are protected
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </td>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={handleClosePreview}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-normal tracking-tighter">
              <img 
                src={getFileTypeIcon(resource.name, resource.type)} 
                alt={`${resource.type} file`}
                className="w-5 h-5"
                onError={(e) => {
                  e.currentTarget.src = 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_default.svg';
                }}
              />
              {resource.name}
            </DialogTitle>
          </DialogHeader>
          <div className="relative">
            {resource.type === 'image' && resource.url ? (
              <div className="text-center">
                <img 
                  src={resource.url} 
                  alt={resource.name} 
                  className="max-w-full h-auto rounded-lg shadow-sm"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
                <div className="hidden p-4 bg-gray-50 rounded text-gray-500">
                  <p className="font-normal tracking-tighter">Image could not be loaded</p>
                </div>
              </div>
            ) : resource.type === 'video' && resource.url ? (
              <div className="text-center">
                <video 
                  controls 
                  className="max-w-full h-auto rounded-lg shadow-sm"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                >
                  <source src={resource.url} type={resource.mimeType} />
                  <span className="font-normal tracking-tighter">Your browser does not support the video tag.</span>
                </video>
                <div className="hidden p-4 bg-gray-50 rounded text-gray-500 mt-4">
                  <p className="font-normal tracking-tighter">Video could not be loaded</p>
                </div>
              </div>
            ) : resource.type === 'pdf' && resource.url ? (
              <div className="w-full h-96">
                <iframe
                  src={resource.url}
                  className="w-full h-full border rounded-lg"
                  title={`PDF Preview: ${resource.name}`}
                />
              </div>
            ) : resource.type === 'code' || resource.type === 'document' || resource.type === 'spreadsheet' ? (
              <div className="bg-gray-50 border rounded-lg">
                <div className="flex items-center justify-between p-3 border-b bg-gray-100 rounded-t-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                  <span className="text-xs text-gray-500 font-mono">{resource.name}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(generateSampleContent(resource));
                      onNotification('Content copied to clipboard');
                    }}
                    className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded font-normal tracking-tighter"
                    title="Copy content"
                  >
                    Copy
                  </button>
                </div>
                <pre className="p-4 text-sm font-mono overflow-auto max-h-96 whitespace-pre-wrap bg-white">
                  {generateSampleContent(resource)}
                </pre>
              </div>
            ) : (
              <div className="p-8 bg-gray-50 rounded-lg text-center">
                <img 
                  src={getFileTypeIcon(resource.name, resource.type)} 
                  alt={`${resource.type} file`}
                  className="w-16 h-16 mx-auto mb-4"
                  onError={(e) => {
                    e.currentTarget.src = 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_default.svg';
                  }}
                />
                <h3 className="text-lg font-normal tracking-tighter text-gray-900 mb-2">Preview not available</h3>
                <p className="text-gray-500 mb-4 font-normal tracking-tighter">
                  Preview is not supported for this file type.
                </p>
                <div className="text-sm text-gray-400 space-y-1 font-normal tracking-tighter">
                  <p><strong className="font-normal">File:</strong> {resource.name}</p>
                  <p><strong className="font-normal">Type:</strong> {resource.type}</p>
                  <p><strong className="font-normal">Size:</strong> {resource.size ? formatFileSize(resource.size) : 'Unknown'}</p>
                  <p><strong className="font-normal">Modified:</strong> {resource.updatedAt.toLocaleDateString()}</p>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Share Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        resource={resource}
      />

      {/* Rename Modal */}
      <RenameModal
        isOpen={showRenameModal}
        onClose={() => setShowRenameModal(false)}
        resource={resource}
        onRename={(newName) => onRename(resource.id, newName)}
      />

      {/* Delete Alert */}
      <AlertDialog open={showDeleteAlert} onOpenChange={setShowDeleteAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-normal tracking-tighter">Delete {resource.name}</AlertDialogTitle>
            <AlertDialogDescription className="font-normal tracking-tighter">
              Are you sure you want to delete this file? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowDeleteAlert(false)} className="font-normal tracking-tighter">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onDelete(resource.id);
                setShowDeleteAlert(false);
              }}
              className="bg-red-600 hover:bg-red-700 font-normal tracking-tighter"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </tr>
  );
};

// Upload Modal Component
const UploadModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onUpload: (files: File[]) => void;
}> = ({ isOpen, onClose, onUpload }) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleFileSelect = (files: File[]) => {
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const handleFileRemove = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = () => {
    if (selectedFiles.length > 0) {
      onUpload(selectedFiles);
      setSelectedFiles([]);
      onClose();
    }
  };

  const handleClose = () => {
    setSelectedFiles([]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden border-0 bg-white/95 backdrop-blur-sm flex flex-col">
        <DialogHeader className="pb-2 flex-shrink-0">
          <DialogTitle className="sr-only">File Manager</DialogTitle>
        </DialogHeader>

        {/* Compact Header */}
        <div className="flex items-start gap-4 pb-3 border-b border-gray-100 flex-shrink-0">
          <div className="flex-1">
            <h2 className="text-lg font-normal tracking-tighter text-gray-900">File Manager</h2>
            <p className="text-sm text-gray-500 font-normal tracking-tighter">Upload new files to your resource collection</p>
          </div>
        </div>

        <div className="space-y-4 overflow-y-auto flex-1 min-h-0">
          {/* Upload Section */}
          <div>
            <h3 className="text-sm font-normal tracking-tighter text-gray-900 mb-2">Upload New Files</h3>
            <div className="border border-dashed border-gray-200 p-4 text-center hover:border-gray-400 hover:bg-gray-50/50 transition-all duration-200">
              <FileUpload
                onFileSelect={handleFileSelect}
                onFileRemove={handleFileRemove}
                files={selectedFiles}
                multiple={true}
                maxFiles={20}
                maxSize={50}
                accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx,.csv,.json,.md,.jpg,.jpeg,.png,.gif,.svg,.mp4,.mov,.zip,.rar"
                placeholder="Drop files or click to upload"
                className="[&>div:first-child]:!border-0 [&>div:first-child]:!p-0 [&>div:first-child]:!bg-transparent"
              />
            </div>

            {selectedFiles.length > 0 && (
              <div className="mt-3 space-y-1">
                {selectedFiles.map((file: File, index: number) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg group">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-gray-600" />
                      <div>
                        <p className="text-sm font-normal tracking-tighter text-gray-900">{file.name}</p>
                        <p className="text-xs text-gray-500 font-normal tracking-tighter">{(file.size / 1024 / 1024).toFixed(2)} MB • New upload</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleFileRemove(index)}
                      className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Compact Action Buttons */}
        <div className="flex justify-end space-x-2 pt-3 border-t border-gray-100 flex-shrink-0 mt-4">
          <button
            onClick={handleClose}
            className="px-3 py-1.5 text-sm font-normal tracking-tighter text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={selectedFiles.length === 0}
            className="px-3 py-1.5 text-sm font-normal tracking-tighter text-white bg-gray-900 rounded-md hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Upload {selectedFiles.length > 0 ? `${selectedFiles.length} file${selectedFiles.length > 1 ? 's' : ''}` : 'Files'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export const Resources: React.FC = () => {
  // ==================== PHASE 4: AI AGENT INTEGRATION ====================
  const [researchAgent, setResearchAgent] = useState<Agent | null>(null);
  const [isResearching, setIsResearching] = useState(false);
  
  // Load research agent on mount
  useEffect(() => {
    const loadResearchAgent = async () => {
      try {
        const agents = await agentsService.getAgentsByCapability('research' as any);
        if (agents && agents.length > 0) {
          setResearchAgent(agents[0]);
        }
      } catch (error) {
        console.error('Failed to load research agent:', error);
      }
    };
    loadResearchAgent();
  }, []);

  // Research with AI agent
  const researchWithAgent = async (topic: string) => {
    if (!researchAgent || !currentWorkspace) return;
    
    setIsResearching(true);
    try {
      const result = await agentsService.executeAgent({
        agent_id: researchAgent.id,
        task_data: {
          task_type: 'research',
          description: `Research: ${topic}`,
          workspace_id: currentWorkspace.id
        },
        context: {
          workspace_id: currentWorkspace.id
        }
      });
      
      // Poll for results
      const checkStatus = async () => {
        const status = await agentsService.getExecutionStatus(result.execution_id);
        if (status.status === 'completed' && status.result) {
          // Create a new wiki page with research results
          const newWiki: WikiPage = {
            id: Date.now().toString(),
            title: `Research: ${topic}`,
            content: status.result.content || JSON.stringify(status.result),
            summary: `AI-generated research on ${topic}`,
            category: 'research',
            tags: ['ai-generated', 'research'],
            lastUpdated: new Date(),
            updatedBy: researchAgent.name,
            relatedPages: [],
            icon: FileText,
          };
          setUserWikiPages(prev => [newWiki, ...prev]);
          setSelectedWikiPage(newWiki);
          setIsResearching(false);
        } else if (status.status === 'failed') {
          console.error('Research failed:', status.error);
          setIsResearching(false);
        } else {
          setTimeout(checkStatus, 1000);
        }
      };
      checkStatus();
    } catch (error) {
      console.error('Research agent execution failed:', error);
      setIsResearching(false);
    }
  };
  // ==================== END PHASE 4 ====================
  
  const { currentWorkspace: workspace } = useWorkspace();
  const { currentWorkspace } = useWorkspace();
  const { user } = useAuthStore();
  
  const [resources, setResources] = useState<ResourceFile[]>(sampleResources);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size' | 'downloads'>('name');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'wiki' | 'files' | 'cy-generated' | 'kanban'>('wiki');
  const [selectedWikiPage, setSelectedWikiPage] = useState<WikiPage | null>(null);
  const [userWikiPages, setUserWikiPages] = useState<WikiPage[]>(wikiPages);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [customTitle, setCustomTitle] = useState<string>('');
  const [_isLoadingWiki, _setIsLoadingWiki] = useState(false);
  const [showAIChatSidePeek, setShowAIChatSidePeek] = useState(false);
  const [isAIChatFloating, setIsAIChatFloating] = useState(false);
  const [isCreateWikiModalOpen, setIsCreateWikiModalOpen] = useState(false);
  const [newWikiTitle, setNewWikiTitle] = useState('');

  // Load wiki pages from backend
  useEffect(() => {
    const loadWikiPages = async () => {
      if (currentView !== 'wiki') return;
      
      try {
        _setIsLoadingWiki(true);
        console.log('📚 Loading wiki pages from backend...');
        // Use search with empty query to get all pages
        const backendWikiPages = await wikiService.search(workspace?.id || '', '');
        console.log(' Wiki pages loaded:', backendWikiPages);
        
        // TODO: Transform backend wiki pages to WikiPage format
        // For now, keep using sample data
        _setIsLoadingWiki(false);
      } catch (err) {
        console.error(' Failed to load wiki pages:', err);
        _setIsLoadingWiki(false);
        // Continue with sample data
      }
    };

    loadWikiPages();
  }, [currentView]);

  // Get the display title - custom title or default personalized title
  const getDisplayTitle = () => {
    if (customTitle.trim()) {
      return customTitle;
    }
    return `${currentWorkspace?.name || user?.name || 'Your'} Knowledge Encyclopedia`;
  };

  // Load custom title from storage on component mount
  useEffect(() => {
    const storedTitle = localStorage.getItem('knowledgeEncyclopediaTitle');
    if (storedTitle) {
      setCustomTitle(storedTitle);
    }
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    if (openMenuId) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [openMenuId]);

  // Listen for workspace file uploads and automatically add to Resources
  useEffect(() => {
    const handleWorkspaceFileUpload = (event: CustomEvent) => {
      const { file, fileId, source } = event.detail;
      
      console.log('📚 Resources: Received workspace file upload:', {
        fileName: file.name,
        fileId,
        source,
        size: file.size
      });

      // Determine file type based on MIME type
      const getFileType = (mimeType: string): ResourceFile['type'] => {
        if (mimeType.startsWith('image/')) return 'image';
        if (mimeType.startsWith('video/')) return 'video';
        if (mimeType.startsWith('audio/')) return 'audio';
        if (mimeType === 'application/pdf') return 'pdf';
        if (mimeType.includes('spreadsheet') || mimeType.includes('excel') || file.name.endsWith('.xlsx') || file.name.endsWith('.csv')) return 'spreadsheet';
        if (mimeType.includes('presentation') || mimeType.includes('powerpoint') || file.name.endsWith('.pptx')) return 'presentation';
        if (mimeType.includes('document') || mimeType.includes('word') || file.name.endsWith('.docx') || file.name.endsWith('.txt')) return 'document';
        if (mimeType.includes('zip') || mimeType.includes('archive')) return 'archive';
        if (mimeType.includes('javascript') || mimeType.includes('typescript') || file.name.match(/\.(js|ts|jsx|tsx|py|html|css|json)$/)) return 'code';
        return 'other';
      };

      // Create resource file from uploaded file
      const newResource: ResourceFile = {
        id: fileId, // Use the same ID from file management
        name: file.name,
        type: getFileType(file.type),
        size: file.size,
        mimeType: file.type,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: user?.name || 'Current User',
        tags: ['workspace-upload', source, 'auto-stored'],
        description: `Auto-stored from ${source} upload: ${file.name}`,
        isStarred: false,
        path: `/workspace-uploads/${file.name}`,
        downloadCount: 0,
        isShared: false,
        url: ['image', 'video', 'pdf'].includes(getFileType(file.type)) ? URL.createObjectURL(file) : undefined
      };

      // Add to resources at the beginning of the list
      setResources(prev => [newResource, ...prev]);
      
      console.log(' Resources: File automatically stored in Resources/Wiki:', newResource.name);
    };

    // Add event listener for workspace file uploads
    window.addEventListener('workspace-file-upload', handleWorkspaceFileUpload as EventListener);
    
    return () => {
      window.removeEventListener('workspace-file-upload', handleWorkspaceFileUpload as EventListener);
    };
  }, [user]);

  const createNewWiki = () => {
    setIsCreateWikiModalOpen(true);
  };

  // Automatically detect category based on title content
  const detectCategory = (title: string): string => {
    const lowerTitle = title.toLowerCase();
    
    // Finance/Accounting
    if (lowerTitle.match(/\b(finance|financial|accounting|budget|revenue|expense|profit|loss|tax|audit|treasury|investment|portfolio)\b/)) {
      return 'finance';
    }
    
    // Legal
    if (lowerTitle.match(/\b(legal|law|contract|compliance|regulation|litigation|attorney|counsel|intellectual property|patent|trademark)\b/)) {
      return 'legal';
    }
    
    // Real Estate
    if (lowerTitle.match(/\b(real estate|property|lease|tenant|landlord|cre|commercial property|residential|valuation|appraisal)\b/)) {
      return 'real-estate';
    }
    
    // Insurance
    if (lowerTitle.match(/\b(insurance|policy|claim|underwriting|actuary|premium|coverage|risk assessment)\b/)) {
      return 'insurance';
    }
    
    // Marketing
    if (lowerTitle.match(/\b(marketing|campaign|advertising|brand|social media|seo|content|digital marketing|promotion)\b/)) {
      return 'marketing';
    }
    
    // HR/Human Resources
    if (lowerTitle.match(/\b(hr|human resources|recruitment|hiring|employee|workforce|talent|payroll|benefits|onboarding)\b/)) {
      return 'human-resources';
    }
    
    // Technology/IT
    if (lowerTitle.match(/\b(technology|tech|software|hardware|it|system|database|cloud|infrastructure|cybersecurity|api)\b/)) {
      return 'technology';
    }
    
    // AI/Machine Learning
    if (lowerTitle.match(/\b(ai|artificial intelligence|machine learning|ml|deep learning|neural network|cy_|automation|bot|agent)\b/)) {
      return 'ai-employees';
    }
    
    // Sales
    if (lowerTitle.match(/\b(sales|selling|crm|customer|client|lead|prospect|deal|revenue|pipeline)\b/)) {
      return 'sales';
    }
    
    // Operations
    if (lowerTitle.match(/\b(operation|process|workflow|procedure|sop|logistics|supply chain|inventory|procurement)\b/)) {
      return 'operations';
    }
    
    // Strategy
    if (lowerTitle.match(/\b(strategy|strategic|plan|planning|roadmap|vision|mission|goal|objective|kpi|okr)\b/)) {
      return 'strategy';
    }
    
    // Consulting
    if (lowerTitle.match(/\b(consulting|consultant|advisory|business intelligence|management consulting)\b/)) {
      return 'consulting';
    }
    
    // Research
    if (lowerTitle.match(/\b(research|study|analysis|investigation|findings|data|survey|report)\b/)) {
      return 'research';
    }
    
    // Project Management
    if (lowerTitle.match(/\b(project|project management|task|milestone|deliverable|timeline|gantt|agile|scrum)\b/)) {
      return 'project-management';
    }
    
    // Quality Assurance
    if (lowerTitle.match(/\b(quality|qa|testing|test|quality assurance|quality control|standards)\b/)) {
      return 'quality-assurance';
    }
    
    // Data/Analytics
    if (lowerTitle.match(/\b(data|analytics|metric|dashboard|visualization|business intelligence|insight|performance)\b/)) {
      return 'analytics';
    }
    
    // Default: Extract first meaningful word as category
    const words = title.split(/\s+/).filter(w => w.length > 3 && !/^(the|and|or|for|with|from|about)$/i.test(w));
    if (words.length > 0) {
      return words[0].toLowerCase().replace(/[^a-z0-9]/g, '-');
    }
    
    return 'general';
  };

  const handleCreateWiki = () => {
    if (!newWikiTitle.trim()) return;

    const detectedCategory = detectCategory(newWikiTitle);

    const newWiki: WikiPage = {
      id: Date.now().toString(),
      title: newWikiTitle,
      content: '',
      summary: `${newWikiTitle} wiki page`,
      category: detectedCategory,
      tags: ['new'],
      lastUpdated: new Date(),
      updatedBy: 'User',
      relatedPages: [],
      icon: FileText,
    };

    setUserWikiPages(prev => [newWiki, ...prev]);
    setSelectedWikiPage(newWiki);
    setIsCreateWikiModalOpen(false);
    setNewWikiTitle('');
  };

  const deleteWiki = (wikiId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click when clicking delete
    if (confirm("Are you sure you want to delete this wiki?")) {
      setUserWikiPages(prev => prev.filter(wiki => wiki.id !== wikiId));
      // If the deleted wiki was currently selected, go back to list
      if (selectedWikiPage?.id === wikiId) {
        setSelectedWikiPage(null);
      }
    }
  };

  /* 
   * AI-Powered Knowledge Base Templates
   * These templates ensure all wikis follow the Business Overview structure
   * 
   * Template Structure:
   * - {Title} Overview
   * - Key Insights and Analysis  
   * - Strategic Context
   * - Key Findings
   * - Reference Sources
   * - Related Information
   * 
   * All content uses consistent styling:
   * - H2: text-2xl font-normal text-black mb-4 tracking-tighter
   * - H3: text-xl font-normal text-black mb-3 tracking-tighter  
   * - P: text-gray-800 mb-4 leading-relaxed tracking-tight font-normal
   */

  // Auto-hide notification after 3 seconds
  React.useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Get all unique tags from both resource sets
  const allResources = currentView === 'files' ? resources : cyGeneratedResources;
  const allTags = Array.from(new Set(allResources.flatMap(r => r.tags))).sort();

  // Filter resources based on current view
  const filteredResources = allResources.filter(resource => {
    const matchesTags = selectedTags.length === 0 || 
                       selectedTags.some(tag => resource.tags.includes(tag));
    
    return matchesTags;
  });

  // Sort resources
  const sortedResources = [...filteredResources].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'date':
        return b.updatedAt.getTime() - a.updatedAt.getTime();
      case 'size':
        return (b.size || 0) - (a.size || 0);
      case 'downloads':
        return b.downloadCount - a.downloadCount;
      default:
        return 0;
    }
  });

  // All wiki pages shown (no search filtering)
  const filteredWikiPages = userWikiPages;

  const handleFileUpload = async (files: File[]) => {
    console.log('Files to upload:', files);
    
    // Process each uploaded file and add it to resources
    const newResources: ResourceFile[] = [];
    
    for (const file of files) {
      // Determine file type based on MIME type
      const getFileType = (mimeType: string): ResourceFile['type'] => {
        if (mimeType.startsWith('image/')) return 'image';
        if (mimeType.startsWith('video/')) return 'video';
        if (mimeType.startsWith('audio/')) return 'audio';
        if (mimeType === 'application/pdf') return 'pdf';
        if (mimeType.includes('spreadsheet') || mimeType.includes('excel') || file.name.endsWith('.xlsx') || file.name.endsWith('.csv')) return 'spreadsheet';
        if (mimeType.includes('presentation') || mimeType.includes('powerpoint') || file.name.endsWith('.pptx')) return 'presentation';
        if (mimeType.includes('document') || mimeType.includes('word') || file.name.endsWith('.docx') || file.name.endsWith('.txt')) return 'document';
        if (mimeType.includes('zip') || mimeType.includes('archive')) return 'archive';
        if (mimeType.includes('javascript') || mimeType.includes('typescript') || file.name.match(/\.(js|ts|jsx|tsx|py|html|css|json)$/)) return 'code';
        return 'other';
      };

      // Create new resource object
      const newResource: ResourceFile = {
        id: `uploaded-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: file.name,
        type: getFileType(file.type),
        size: file.size,
        mimeType: file.type,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'Current User',
        tags: ['uploaded', 'user-content'],
        description: `Uploaded file: ${file.name}`,
        isStarred: false,
        path: `/uploads/${file.name}`,
        downloadCount: 0,
        isShared: false,
        // Create a local URL for the file if it's an image/video/pdf for preview
        url: ['image', 'video', 'pdf'].includes(getFileType(file.type)) ? URL.createObjectURL(file) : undefined
      };

      newResources.push(newResource);
    }

    // Add new resources to the existing list
    setResources(prev => [...newResources, ...prev]);
    
    // Switch to files view to show uploaded files
    setCurrentView('files');
    
    // Close upload modal
    setIsUploadModalOpen(false);
    
    // Show success notification
    setNotification(`Successfully uploaded ${files.length} file${files.length > 1 ? 's' : ''}`);
    
    console.log('Files uploaded successfully:', newResources);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleDelete = (id: string) => {
    // Only allow deletion of user files, not Cy generated resources
    if (currentView === 'cy-generated') {
      setNotification('Cy generated resources cannot be deleted');
      return;
    }
    
    // Find the resource name for notification
    const resource = resources.find(r => r.id === id);
    const fileName = resource?.name || 'file';
    
    setResources(prev => prev.filter(resource => resource.id !== id));
    
    // Show success notification
    setNotification(`Deleted "${fileName}"`);
  };

  const handleRename = (id: string, newName: string) => {
    // Only allow renaming of user files, not Cy generated resources
    if (currentView === 'cy-generated') {
      setNotification('Cy generated resources cannot be renamed');
      return;
    }
    
    // Trim whitespace from the new name
    const trimmedName = newName.trim();
    if (!trimmedName) return;
    
    // Find the old name for notification
    const oldResource = resources.find(r => r.id === id);
    const oldName = oldResource?.name || 'file';
    
    setResources(prev => prev.map(resource => 
      resource.id === id ? { ...resource, name: trimmedName } : resource
    ));
    
    // Show success notification
    setNotification(`Renamed "${oldName}" to "${trimmedName}"`);
  };

  return (
    <>
      {/* AI Chat Floating Button and SidePeek - Outside main container for proper z-index */}
      <AIChatFloatingButton onClick={() => setShowAIChatSidePeek(true)} />
      <AIChatSidePeek 
        isOpen={showAIChatSidePeek} 
        onClose={() => setShowAIChatSidePeek(false)}
        onFloatingChange={setIsAIChatFloating}
      />
      
      <div 
        className="h-full flex flex-col items-center pt-12 pb-6 scrollbar-hide overflow-y-auto [&::-webkit-scrollbar]:hidden relative z-10 transition-all duration-300 ease-in-out" 
        style={{
          scrollbarWidth: 'none', 
          msOverflowStyle: 'none',
          marginRight: showAIChatSidePeek && !isAIChatFloating ? '30vw' : '0',
        }}
      >
        <div className="w-[95%] max-w-7xl px-6">
        {/* Header */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-normal tracking-tighter text-gray-900 mb-1">
                Knowledge Base
              </h1>
              <p className="text-sm text-gray-600 font-normal tracking-tighter">
                AI-powered encyclopedia automatically built from documents and research
              </p>
            </div>
          </div>
          
          {/* View Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => {
                setCurrentView('wiki');
                setSelectedWikiPage(null);
              }}
              className={`px-4 py-2 text-sm font-normal tracking-tighter border-b-2 transition-colors flex items-center gap-2 ${
                currentView === 'wiki'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Knowledge Base
            </button>
            <button
              onClick={() => setCurrentView('files')}
              className={`px-4 py-2 text-sm font-normal tracking-tighter border-b-2 transition-colors ${
                currentView === 'files'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Files
            </button>
            <button
              onClick={() => setCurrentView('cy-generated')}
              className={`px-4 py-2 text-sm font-normal tracking-tighter border-b-2 transition-colors ${
                currentView === 'cy-generated'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Cy Generated
            </button>
          </div>
        </div>
        
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-4 gap-4">
          <div className="flex items-center gap-3 flex-1">
            {/* Create Wiki Button - Only show in wiki view */}
            {currentView === 'wiki' && (
              <>
                <button
                  onClick={createNewWiki}
                  className="flex items-center gap-1.5 px-2 py-1 text-xs bg-gray-900 text-white rounded hover:bg-gray-800 transition-colors font-normal tracking-tighter"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 5v14m-7-7h14"/>
                  </svg>
                  Create Wiki
                </button>
                
                {/* AI Research Button */}
                <button
                  onClick={() => {
                    if (!researchAgent) {
                      alert('Research agent not available. Please check your AI Employee configuration.');
                      return;
                    }
                    const topic = prompt('Enter research topic:');
                    if (topic) researchWithAgent(topic);
                  }}
                  disabled={isResearching || !researchAgent}
                  className="flex items-center gap-1.5 px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-normal tracking-tighter"
                  title={!researchAgent ? 'Research agent not available' : 'Research with AI'}
                >
                  {isResearching ? 'Researching...' : 'AI Research'}
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Sort Dropdown - Only show for Files and Cy Generated views */}
            {currentView !== 'wiki' && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-1 px-2 py-1 text-xs text-gray-600 hover:text-gray-900 border border-gray-200 rounded focus:outline-none font-normal tracking-tighter">
                    Sort
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="font-normal tracking-tighter">
                  <DropdownMenuItem onClick={() => setSortBy('name')} className="font-normal tracking-tighter">
                    Name
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSortBy('date')} className="font-normal tracking-tighter">
                    Date Modified
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSortBy('size')} className="font-normal tracking-tighter">
                    Size
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSortBy('downloads')} className="font-normal tracking-tighter">
                    Downloads
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Upload Button - Only show in Files view */}
            {currentView === 'files' && (
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="flex items-center gap-1.5 px-2 py-1 text-xs font-normal tracking-tighter text-white bg-gray-900 hover:bg-gray-800 rounded transition-colors focus:outline-none"
              >
                <Upload className="h-4 w-4" />
                Upload
              </button>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto scrollbar-hide">
          {currentView === 'wiki' ? (
            <>
              {!selectedWikiPage ? (
                // Wiki Landing Page
                <div className="space-y-8">
                  {/* Wiki Introduction - Square Card */}
                  <div className="relative p-4 border min-h-[200px] flex flex-col bg-[#F5F5F5] border-[#F5F5F5] hover:shadow-lg">
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-xs px-2 py-1 text-black border border-white bg-white font-normal tracking-tighter">
                        KNOWLEDGE BASE
                      </span>
                      <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
                        <BookOpen className="w-4 h-4 text-gray-700" />
                      </div>
                    </div>

                    <div className="mb-3 flex-1">
                      <div className="flex items-center gap-2 mb-1 group">
                        <h2 
                          className="text-lg font-normal tracking-tighter text-black cursor-pointer"
                          contentEditable={true}
                          suppressContentEditableWarning={true}
                          onBlur={(e) => {
                            const newTitle = e.currentTarget.textContent?.trim() || '';
                            if (newTitle && newTitle !== getDisplayTitle()) {
                              setCustomTitle(newTitle);
                              localStorage.setItem('knowledgeEncyclopediaTitle', newTitle);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              e.currentTarget.blur();
                            } else if (e.key === 'Escape') {
                              e.preventDefault();
                              e.currentTarget.textContent = getDisplayTitle();
                              e.currentTarget.blur();
                            }
                          }}
                          style={{ outline: 'none' }}
                        >
                          {getDisplayTitle()}
                        </h2>
                        <span className="text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          Click to edit
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed break-words">
                        Living encyclopedia that grows automatically as AI Employees extract insights from uploaded documents and research. Each wiki entry follows structured formatting for consistency and reference across {currentWorkspace?.name ? `${currentWorkspace.name}'s` : 'your'} organization.
                      </p>
                    </div>

                    <div className="mt-auto pt-2">
                      <div className="flex flex-wrap gap-1 mb-2">
                        <span className="px-2 py-0.5 text-xs bg-white text-gray-600 border border-white font-normal tracking-tighter">
                          platform
                        </span>
                        <span className="px-2 py-0.5 text-xs bg-white text-gray-600 border border-white font-normal tracking-tighter">
                          intelligence
                        </span>
                        <span className="px-2 py-0.5 text-xs bg-white text-gray-600 border border-white font-normal tracking-tighter">
                          AI Workforce
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span className="font-normal tracking-tighter">
                          AI Workforce
                        </span>
                        <span className="font-normal tracking-tighter">
                          Updated Daily
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Wiki Pages Grid - Square Cards Like Knowledge Workers */}
                  <div className="grid md:grid-cols-2 gap-1">
                    {filteredWikiPages.map((page) => {
                      const IconComponent = page.icon;
                      
                      return (
                        <div
                          key={page.id}
                          onClick={() => setSelectedWikiPage(page)}
                          className="relative p-4 border min-h-[200px] h-auto flex flex-col bg-[#F5F5F5] border-[#F5F5F5] hover:shadow-lg cursor-pointer group"
                        >
                          {/* Category Badge */}
                          <div className="flex items-start justify-between mb-3">
                            <span className="text-xs px-2 py-1 text-black border border-white bg-white font-normal tracking-tighter">
                              {page.category.toUpperCase().replace('-', ' ')}
                            </span>
                            <div className="flex items-center gap-2">
                              {/* 3-dot menu */}
                              <div className="relative">
                                <div
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenMenuId(openMenuId === page.id ? null : page.id);
                                  }}
                                  className="cursor-pointer"
                                >
                                  <MoreHorizontal className="w-4 h-4 text-gray-500 hover:text-gray-700" />
                                </div>
                                
                                {/* Dropdown Menu */}
                                {openMenuId === page.id && (
                                  <div className="absolute right-0 top-6 bg-white border border-gray-200 shadow-lg py-1 min-w-[120px] z-20">
                                    <button
                                      onClick={(e) => deleteWiki(page.id, e)}
                                      className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                              <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
                                <IconComponent className="w-4 h-4 text-gray-700" />
                              </div>
                            </div>
                          </div>

                          {/* Page Info */}
                          <div className="mb-3 flex-1">
                            <h3 className="text-lg font-normal tracking-tighter text-black mb-2 break-words">
                              {page.title}
                            </h3>
                            <p className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed break-words">
                              {page.summary}
                            </p>
                          </div>

                          {/* Tags and Metadata */}
                          <div className="mt-auto pt-2">
                            <div className="flex flex-wrap gap-1 mb-2 min-h-[24px]">
                              {page.tags.slice(0, 2).map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-0.5 text-xs bg-white text-gray-600 border border-white font-normal tracking-tighter whitespace-nowrap"
                                >
                                  {tag}
                                </span>
                              ))}
                              {page.tags.length > 2 && (
                                <span className="px-2 py-0.5 text-xs bg-white text-gray-600 border border-white font-normal tracking-tighter">
                                  +{page.tags.length - 2}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <span className="font-normal tracking-tighter truncate mr-2">
                                {page.updatedBy}
                              </span>
                              <span className="font-normal tracking-tighter whitespace-nowrap">
                                {page.lastUpdated.toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Empty State for Wiki - removed search condition */}
                  {filteredWikiPages.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                      <BookOpen className="w-12 h-12 mb-4" />
                      <h3 className="text-lg md:text-xl font-normal tracking-tighter text-gray-900 mb-2">
                        No wiki pages found
                      </h3>
                      <p className="text-sm text-center max-w-sm font-normal tracking-tighter">
                        Try adjusting your search terms to find relevant knowledge base content.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                // Individual Wiki Page View - Blog-style Layout with Sidebar
                <div className="bg-background h-full flex flex-col">
                  {/* Back Navigation - Fixed at top */}
                  <div className="px-4 sm:px-6 lg:px-8 pt-8 pb-4">
                    <div className="max-w-6xl mx-auto">
                      <button
                        onClick={() => setSelectedWikiPage(null)}
                        className="inline-flex items-center text-gray-600 hover:text-gray-800 text-sm transition-colors font-normal tracking-tighter"
                      >
                        ← Back to Wiki
                      </button>
                    </div>
                  </div>

                  {/* Main Content Area */}
                  <div className="flex-1 flex overflow-hidden">
                    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex gap-8">
                      {/* Table of Contents Sidebar - Left Side - Fixed */}
                      <div className="w-64 flex-shrink-0 hidden lg:block">
                        <div className="sticky top-4 py-4">
                          <h4 className="text-sm font-normal text-gray-900 mb-4 tracking-tighter">
                            Contents
                          </h4>
                          <nav className="space-y-2">
                            <a
                              href="#section-1"
                              className="block text-sm text-gray-600 hover:text-gray-900 transition-colors font-normal tracking-tighter"
                            >
                              Revolutionary Vision for Enterprise Intelligence
                            </a>
                            <a
                              href="#section-2"
                              className="block text-sm text-gray-600 hover:text-gray-900 transition-colors font-normal tracking-tighter"
                            >
                              Comprehensive Business Architecture
                            </a>
                            <a
                              href="#section-3"
                              className="block text-sm text-gray-600 hover:text-gray-900 transition-colors font-normal tracking-tighter"
                            >
                              Specialized Vertical Intelligence
                            </a>
                            <a
                              href="#section-4"
                              className="block text-sm text-gray-600 hover:text-gray-900 transition-colors font-normal tracking-tighter"
                            >
                              Strategic Competitive Positioning
                            </a>
                            <a
                              href="#section-5"
                              className="block text-sm text-gray-600 hover:text-gray-900 transition-colors font-normal tracking-tighter"
                            >
                              Financial Performance and Market Dynamics
                            </a>
                            <a
                              href="#section-6"
                              className="block text-sm text-gray-600 hover:text-gray-900 transition-colors font-normal tracking-tighter"
                            >
                              Advanced Technology Foundation
                            </a>
                          </nav>
                        </div>
                      </div>

                      {/* Content Area - Scrollable */}
                      <div className="flex-1 max-w-4xl overflow-y-auto overflow-x-hidden py-4 [&::-webkit-scrollbar]:hidden scrollbar-hide">
                          {/* Page Header - Blog Style */}
                          <div className="mb-8">
                            <h1 className="text-4xl lg:text-5xl font-normal text-black mb-2 tracking-tighter">
                              {selectedWikiPage.title}
                            </h1>
                            
                            {/* Metadata - Blog Style */}
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <div className="flex items-center gap-1">
                                  <User className="h-4 w-4" />
                                  <span className="font-normal tracking-tighter">{selectedWikiPage.updatedBy}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="h-4 w-4" />
                                  <span className="font-normal tracking-tighter">5 min read</span>
                                </div>
                                <span className="font-normal tracking-tighter">Last updated: {selectedWikiPage.lastUpdated.toLocaleDateString()}</span>
                              </div>
                              
                              {/* Edit Indicator */}
                              <div className="flex items-center gap-4 text-xs text-gray-500">
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                                  <span className="font-normal tracking-tighter">Click to edit</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                                  <span className="font-normal tracking-tighter">Auto-structured</span>
                                </div>
                              </div>
                            </div>
                            
                            <p className="text-gray-600 tracking-tight mb-6 font-normal">
                              {selectedWikiPage.summary}
                            </p>
                          </div>

                          {/* Content - Editable Blog Style */}
                          <div className="prose prose-lg max-w-none">
                            <div className="text-gray-800 leading-relaxed tracking-tight space-y-6">
                              <article>
                                <div 
                                  contentEditable={true}
                                  suppressContentEditableWarning={true}
                                  className="focus:outline-none focus:ring-2 focus:ring-gray-200 focus:ring-opacity-50 rounded-lg p-2 -m-2 min-h-[200px]"
                                  data-placeholder="Start writing your wiki content here..."
                                  style={{
                                    position: 'relative'
                                  }}
                                  onBlur={(e) => {
                                    // Auto-save functionality with structure preservation
                                    const updatedContent = e.target.innerHTML;
                                    console.log('Wiki content updated:', updatedContent);
                                    
                                    // Ensure proper styling is maintained when user edits
                                    const structuredContent = updatedContent
                                      .replace(/<h2(?![^>]*class=)/g, '<h2 class="text-2xl font-normal text-black mb-4 tracking-tighter"')
                                      .replace(/<h3(?![^>]*class=)/g, '<h3 class="text-xl font-normal text-black mb-3 tracking-tighter"')
                                      .replace(/<p(?![^>]*class=)/g, '<p class="text-gray-800 mb-4 leading-relaxed tracking-tight font-normal"')
                                      .replace(/<ul(?![^>]*class=)/g, '<ul class="text-gray-800 space-y-2 mb-6 pl-4"')
                                      .replace(/<li(?![^>]*class=)/g, '<li class="leading-relaxed tracking-tight font-normal"');
                                    
                                    // TODO: Save structured content to backend/state management
                                    console.log('Structured wiki content:', structuredContent);
                                  }}
                                  onKeyDown={(e) => {
                                    // Allow common editing keyboard shortcuts
                                    if (e.key === 'Tab') {
                                      e.preventDefault();
                                      document.execCommand('insertText', false, '    ');
                                    }
                                  }}
                                  dangerouslySetInnerHTML={{ 
                                    __html: selectedWikiPage.content.replace(
                                      /<h([1-6])([^>]*)>/g, 
                                      '<h$1 class="heading-secondary text-primary-content mb-4" id="section-$1"$2>'
                                    ).replace(
                                      /<h3([^>]*)>/g,
                                      '<h3 class="heading-tertiary text-primary-content mb-4" id="section-h3"$1>'
                                    ).replace(
                                      /<p([^>]*)>/g,
                                      '<p class="text-body-medium text-primary-content mb-3"$1>'
                                    ).replace(
                                      /<ul([^>]*)>/g,
                                      '<ul class="text-body-medium text-primary-content space-y-2 mb-6"$1>'
                                    )
                                  }}
                                />
                              </article>
                            </div>
                          </div>

                          {/* Tags */}
                          {selectedWikiPage.tags.length > 0 && (
                            <div className="mt-8 pt-6 border-t border-gray-200">
                              <h3 className="heading-tertiary text-primary-content mb-3">Tags</h3>
                              <div className="flex flex-wrap gap-2">
                                {selectedWikiPage.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded font-normal tracking-tighter"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Related Pages */}
                          {selectedWikiPage.relatedPages.length > 0 && (
                            <div className="mt-8 pt-6 border-t border-gray-200">
                              <h3 className="heading-tertiary text-primary-content mb-4">Related Pages</h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {selectedWikiPage.relatedPages.map((relatedPageId) => {
                                  const relatedPage = wikiPages.find(p => p.id === relatedPageId);
                                  if (!relatedPage) return null;
                                  const RelatedIconComponent = relatedPage.icon;
                                  return (
                                    <div
                                      key={relatedPageId}
                                      onClick={() => setSelectedWikiPage(relatedPage)}
                                      className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-gray-300 cursor-pointer transition-colors"
                                    >
                                      <div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center">
                                        <RelatedIconComponent className="w-4 h-4 text-gray-700" />
                                      </div>
                                      <div className="flex-1">
                                        <h4 className="text-sm font-normal tracking-tighter text-gray-900">
                                          {relatedPage.title}
                                        </h4>
                                        <p className="text-xs text-gray-600 font-normal tracking-tighter">
                                          {relatedPage.summary.substring(0, 100)}...
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
              )}
            </>
          ) : (
            <>
              {/* Tags Filter */}
              {allTags.length > 0 && (
                <div className="mb-6">
                  <div className="flex flex-wrap gap-2">
                    {allTags.slice(0, 10).map(tag => (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={cn(
                          "px-2 py-1 text-xs rounded-md transition-colors focus:outline-none font-normal tracking-tighter",
                          selectedTags.includes(tag)
                            ? "bg-gray-200 text-gray-900 border border-gray-300"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        )}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Files Table */}
              <div className="bg-white border border-gray-200 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-normal tracking-tighter text-gray-700">
                        File
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-normal tracking-tighter text-gray-700">
                        Size
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-normal tracking-tighter text-gray-700">
                        Updated
                      </th>
                      <th className="px-4 py-3 w-12"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {sortedResources.map((resource) => (
                      <ResourceTableRow 
                        key={resource.id} 
                        resource={resource}
                        onDelete={handleDelete}
                        onRename={handleRename}
                        onNotification={setNotification}
                        isCyGenerated={currentView === 'cy-generated'}
                      />
                    ))}
                  </tbody>
                </table>

                {/* Empty State */}
                {sortedResources.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                    <img 
                      src="https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_default.svg"
                      alt="Empty files"
                      className="w-12 h-12 mb-4"
                    />
                    <h3 className="text-lg md:text-xl font-normal tracking-tighter text-gray-900 mb-2">
                      {currentView === 'files' ? 'No files found' : 'No Cy generated resources found'}
                    </h3>
                    <p className="text-sm text-center max-w-sm font-normal tracking-tighter">
                      {selectedTags.length > 0
                        ? "Try adjusting your filters"
                        : currentView === 'files' 
                          ? "Upload your first file to get started"
                          : "Cy generated resources will appear here when AI employees create them"
                      }
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleFileUpload}
      />

      {/* Create Wiki Modal */}
      <Dialog open={isCreateWikiModalOpen} onOpenChange={setIsCreateWikiModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-normal tracking-tighter">Create Wiki Page</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <input
              type="text"
              placeholder="Enter wiki title"
              value={newWikiTitle}
              onChange={(e) => setNewWikiTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newWikiTitle.trim()) {
                  handleCreateWiki();
                }
              }}
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-gray-200 focus:outline-none focus:ring-0 focus:border-gray-900 transition-colors font-normal tracking-tighter placeholder:text-gray-400"
              autoFocus
            />
            <p className="text-xs text-gray-500 mt-2 font-normal tracking-tighter">
              Category will be automatically detected from the title
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => {
                setIsCreateWikiModalOpen(false);
                setNewWikiTitle('');
              }}
              className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors font-normal tracking-tighter"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateWiki}
              disabled={!newWikiTitle.trim()}
              className="px-3 py-1.5 text-sm bg-gray-900 text-white rounded hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed font-normal tracking-tighter"
            >
              Create
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Success Notification */}
      {notification && (
        <div className="fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-50 animate-in slide-in-from-right flex items-center gap-2">
          <span className="font-normal tracking-tighter">{notification}</span>
          <button 
            onClick={() => setNotification(null)}
            className="ml-2 text-green-100 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      </div>
    </>
  );
};
