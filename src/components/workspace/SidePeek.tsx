import React, { useState, useRef, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { FileText, ZoomIn, ZoomOut, RotateCw, Eye, EyeOff, FileImage, FileSpreadsheet, FileCode, Archive, Music, Video, File, ChevronsRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFileManagement } from '@/store/fileManagement';

// Real brand logos using CDN URLs
const getFileTypeLogo = (fileName: string, mimeType?: string): string => {
  const extension = fileName?.split('.').pop()?.toLowerCase() || '';
  const mime = mimeType?.toLowerCase() || '';
  
  // Adobe PDF - Real Adobe Acrobat logo
  if (mime === 'application/pdf' || extension === 'pdf') {
    return 'https://upload.wikimedia.org/wikipedia/commons/8/87/PDF_file_icon.svg';
  }
  
  // Microsoft Word - Real Microsoft Word logo
  if (mime.includes('word') || ['doc', 'docx'].includes(extension)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/f/fd/Microsoft_Office_Word_%282019%E2%80%93present%29.svg';
  }
  
  // Microsoft Excel - Real Microsoft Excel logo
  if (mime.includes('excel') || mime.includes('spreadsheet') || ['xls', 'xlsx'].includes(extension)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/3/34/Microsoft_Office_Excel_%282019%E2%80%93present%29.svg';
  }
  
  // Microsoft PowerPoint - Real Microsoft PowerPoint logo
  if (mime.includes('powerpoint') || mime.includes('presentation') || ['ppt', 'pptx'].includes(extension)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/0/0d/Microsoft_Office_PowerPoint_%282019%E2%80%93present%29.svg';
  }
  
  // Google Docs
  if (extension === 'gdoc' || fileName.includes('google') && mime.includes('document')) {
    return 'https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg';
  }
  
  // Google Sheets
  if (extension === 'gsheet' || fileName.includes('google') && mime.includes('spreadsheet')) {
    return 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg';
  }
  
  // Text files - Notepad style
  if (mime.startsWith('text/') || ['txt'].includes(extension)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/9/9a/Text-x-generic.svg';
  }
  
  // Markdown
  if (extension === 'md') {
    return 'https://upload.wikimedia.org/wikipedia/commons/4/48/Markdown-mark.svg';
  }
  
  // Images - Camera/Image icon
  if (mime.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(extension)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/6/6b/Picture_icon_BLACK.svg';
  }
  
  // ZIP/Archives - WinRAR style
  if (['zip'].includes(extension)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/1/1f/Zip-icon.svg';
  }
  if (['rar'].includes(extension)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/8/80/RAR_file_format_icon.svg';
  }
  
  // Audio files
  if (mime.startsWith('audio/') || ['mp3', 'wav', 'flac', 'aac'].includes(extension)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/2/21/Speaker_Icon.svg';
  }
  
  // Video files
  if (mime.startsWith('video/') || ['mp4', 'avi', 'mov', 'wmv'].includes(extension)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/0/00/Video-x-generic.svg';
  }
  
  // JavaScript/TypeScript
  if (['js', 'jsx'].includes(extension)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/6/6a/JavaScript-logo.png';
  }
  if (['ts', 'tsx'].includes(extension)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Typescript_logo_2020.svg';
  }
  
  // HTML
  if (extension === 'html') {
    return 'https://upload.wikimedia.org/wikipedia/commons/6/61/HTML5_logo_and_wordmark.svg';
  }
  
  // CSS
  if (['css', 'scss'].includes(extension)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/d/d5/CSS3_logo_and_wordmark.svg';
  }
  
  // JSON
  if (extension === 'json') {
    return 'https://upload.wikimedia.org/wikipedia/commons/c/c9/JSON_vector_logo.svg';
  }
  
  // Default file icon
  return 'https://upload.wikimedia.org/wikipedia/commons/8/8a/File_alt_font_awesome.svg';
};

// Configure PDF.js worker - use local file with exact version match
const configureWorker = async () => {
  // Use local worker that matches react-pdf's pdfjs-dist version (5.3.93)
  const localWorkerSrc = '/pdf.worker.min.mjs';
  
  try {
    // Test if local worker is available
    const response = await fetch(localWorkerSrc);
    if (response.ok) {
      pdfjs.GlobalWorkerOptions.workerSrc = localWorkerSrc;
      console.log('🔧 PDF.js worker configured (local - version matched):', localWorkerSrc);
    } else {
      throw new Error('Local worker not found');
    }
  } catch (error) {
    // Fallback to CDN with the exact version that react-pdf expects
    const reactPdfVersion = '5.3.93'; // The version react-pdf 10.1.0 uses
    const cdnWorkerSrc = `https://unpkg.com/pdfjs-dist@${reactPdfVersion}/build/pdf.worker.min.mjs`;
    pdfjs.GlobalWorkerOptions.workerSrc = cdnWorkerSrc;
    console.log('🔧 PDF.js worker configured (CDN fallback - version matched):', cdnWorkerSrc);
  }
  
  console.log('🔧 PDF.js API version (react-pdf):', pdfjs.version);
  console.log('🔧 Worker source:', pdfjs.GlobalWorkerOptions.workerSrc);
  
  // Test that versions will match
  if (pdfjs.version === '5.3.93') {
    console.log(' PDF.js versions should match correctly');
  } else {
    console.warn(' Version mismatch detected - react-pdf version:', pdfjs.version);
  }
};

// Initialize worker configuration
configureWorker().catch(console.error);

// File type icon helper function
const getFileIcon = (fileName: string, mimeType?: string) => {
  const extension = fileName.toLowerCase().split('.').pop() || '';
  const mime = mimeType?.toLowerCase() || '';
  
  // PDF files
  if (mime === 'application/pdf' || extension === 'pdf') {
    return FileText; // We'll use a red PDF icon style
  }
  
  // Images
  if (mime.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'].includes(extension)) {
    return FileImage;
  }
  
  // Spreadsheets
  if (mime.includes('spreadsheet') || ['xlsx', 'xls', 'csv', 'ods'].includes(extension)) {
    return FileSpreadsheet;
  }
  
  // Documents
  if (mime.includes('document') || ['docx', 'doc', 'odt', 'rtf'].includes(extension)) {
    return FileText;
  }
  
  // Code files
  if (['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'json', 'xml', 'py', 'java', 'cpp', 'c', 'php', 'rb', 'go', 'rs'].includes(extension)) {
    return FileCode;
  }
  
  // Archives
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2'].includes(extension)) {
    return Archive;
  }
  
  // Audio
  if (mime.startsWith('audio/') || ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a'].includes(extension)) {
    return Music;
  }
  
  // Video
  if (mime.startsWith('video/') || ['mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'webm'].includes(extension)) {
    return Video;
  }
  
  // Default
  return File;
};

// Get file icon color
const getFileIconColor = (fileName: string, mimeType?: string) => {
  const extension = fileName.toLowerCase().split('.').pop() || '';
  const mime = mimeType?.toLowerCase() || '';
  
  // PDF - Red
  if (mime === 'application/pdf' || extension === 'pdf') {
    return 'text-red-500';
  }
  
  // Images - Blue
  if (mime.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'].includes(extension)) {
    return 'text-blue-500';
  }
  
  // Spreadsheets - Green
  if (mime.includes('spreadsheet') || ['xlsx', 'xls', 'csv', 'ods'].includes(extension)) {
    return 'text-green-500';
  }
  
  // Documents - Blue
  if (mime.includes('document') || ['docx', 'doc', 'odt', 'rtf'].includes(extension)) {
    return 'text-blue-600';
  }
  
  // Code - Purple
  if (['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'json', 'xml', 'py', 'java', 'cpp', 'c', 'php', 'rb', 'go', 'rs'].includes(extension)) {
    return 'text-purple-500';
  }
  
  // Archives - Orange
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2'].includes(extension)) {
    return 'text-orange-500';
  }
  
  // Audio - Pink
  if (mime.startsWith('audio/') || ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a'].includes(extension)) {
    return 'text-pink-500';
  }
  
  // Video - Indigo
  if (mime.startsWith('video/') || ['mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'webm'].includes(extension)) {
    return 'text-indigo-500';
  }
  
  // Default - Gray
  return 'text-gray-600';
};

// Citation bounding box interface
interface CitationBBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

// Citation interface - real citations with proper PDF coordinates
interface Citation {
  id: string;
  text: string;
  bbox: CitationBBox;
  page: number;
  confidence: number;
  source: string;
  employeeId: string;
  timestamp: Date;
  revealed?: boolean;
}

// AI output structure
interface AIOutput {
  id: string;
  employeeId: string;
  employeeName: string;
  text: string;
  citations: Citation[];
  confidence: number;
  timestamp: Date;
}

// Document structure
interface ActiveDocument {
  id: string;
  name: string;
  type: 'pdf' | 'doc' | 'txt';
  url: string;
  mimeType: string;
  employeeId: string;
  employeeName: string;
  action: string;
  lastActivity: Date;
  numPages?: number;
  citations: Citation[];
  aiOutputs: AIOutput[];
}

// Citation text formatting function - applies rich formatting like Insights modal
const formatCitationText = (text: string): string => {
  let formattedText = text;
  
  // Format financial figures and percentages
  formattedText = formattedText.replace(/\$[\d,]+\.?\d*[KMB]?/g, '<mark>$&</mark>');
  formattedText = formattedText.replace(/\d+\.?\d*%/g, '<mark>$&</mark>');
  
  // Format metrics and measurements
  formattedText = formattedText.replace(/\d+\.?\d*\s*(million|billion|thousand|days|hours|years|months)/gi, '<mark>$&</mark>');
  
  // Format important business terms
  formattedText = formattedText.replace(/\b(portfolio|compliance|analysis|risk|revenue|profit|growth|efficiency|optimization|strategy|implementation)\b/gi, '<strong>$&</strong>');
  
  // Format legal and compliance terms
  formattedText = formattedText.replace(/\b(SOX 404|regulatory|contract|agreement|clause|terms|conditions|liability|indemnity)\b/gi, '<strong>$&</strong>');
  
  // Format technical terms and methodologies
  formattedText = formattedText.replace(/\b(AI-powered|automated|machine learning|predictive|analytics|algorithm|modeling|framework|methodology)\b/gi, '<em>$&</em>');
  
  // Format process descriptions and qualifications
  formattedText = formattedText.replace(/\b(real-time|straight-through|end-to-end|best practices|quality assurance|performance monitoring)\b/gi, '<u>$&</u>');
  
  // Format comparative terms
  formattedText = formattedText.replace(/\b(outperforming|exceeding|above average|benchmark|industry standard|compared to|versus)\b/gi, '<u>$&</u>');
  
  return formattedText;
};

// 62 AI Employee Color System - Brand colors for citations
// Currently using numbered badges, but keeping for potential future color-coded features
// @ts-ignore - Preserved for future use
const AI_EMPLOYEE_COLORS = {
  // Finance & Investment (12)
  'cy-financial-accountant': { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-800', ring: 'ring-emerald-300' },
  'cy-auditor': { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', ring: 'ring-blue-300' },
  'cy-treasury-specialist': { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', ring: 'ring-green-300' },
  'cy-financial-planner': { bg: 'bg-teal-50', border: 'border-teal-200', text: 'text-teal-800', ring: 'ring-teal-300' },
  'cy-risk-management-analyst': { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', ring: 'ring-red-300' },
  'cy-tax-advisor': { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-800', ring: 'ring-orange-300' },
  'cy-investment-analyst': { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-800', ring: 'ring-purple-300' },
  'cy-private-equity-analyst': { bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-800', ring: 'ring-indigo-300' },
  'cy-portfolio-forecaster': { bg: 'bg-pink-50', border: 'border-pink-200', text: 'text-pink-800', ring: 'ring-pink-300' },
  'cy-investment-risk-forecaster': { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-800', ring: 'ring-rose-300' },
  'cy-financial-reporting-employee': { bg: 'bg-cyan-50', border: 'border-cyan-200', text: 'text-cyan-800', ring: 'ring-cyan-300' },
  'cy-financial-research-employee': { bg: 'bg-lime-50', border: 'border-lime-200', text: 'text-lime-800', ring: 'ring-lime-300' },
  
  // Real Estate (8)
  'cy-cre-asset-manager': { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', ring: 'ring-amber-300' },
  'cy-property-manager': { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-800', ring: 'ring-yellow-300' },
  'cy-leasing-rent-agent': { bg: 'bg-emerald-100', border: 'border-emerald-300', text: 'text-emerald-900', ring: 'ring-emerald-400' },
  'cy-development-analyst': { bg: 'bg-teal-100', border: 'border-teal-300', text: 'text-teal-900', ring: 'ring-teal-400' },
  'cy-cre-investment-analyst': { bg: 'bg-blue-100', border: 'border-blue-300', text: 'text-blue-900', ring: 'ring-blue-400' },
  'cy-cre-valuation-employee': { bg: 'bg-indigo-100', border: 'border-indigo-300', text: 'text-indigo-900', ring: 'ring-indigo-400' },
  'cy-cre-market-research-employee': { bg: 'bg-purple-100', border: 'border-purple-300', text: 'text-purple-900', ring: 'ring-purple-400' },
  'cy-property-portfolio-reports-employee': { bg: 'bg-pink-100', border: 'border-pink-300', text: 'text-pink-900', ring: 'ring-pink-400' },
  
  // Legal & Compliance (8)
  'cy-contract-analyst': { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-800', ring: 'ring-slate-300' },
  'cy-litigation-analyst': { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-800', ring: 'ring-gray-300' },
  'cy-corporate-lawyer': { bg: 'bg-zinc-50', border: 'border-zinc-200', text: 'text-zinc-800', ring: 'ring-zinc-300' },
  'cy-employment-lawyer': { bg: 'bg-neutral-50', border: 'border-neutral-200', text: 'text-neutral-800', ring: 'ring-neutral-300' },
  'cy-legal-research-employee': { bg: 'bg-stone-50', border: 'border-stone-200', text: 'text-stone-800', ring: 'ring-stone-300' },
  'cy-re-compliance-officer': { bg: 'bg-red-100', border: 'border-red-300', text: 'text-red-900', ring: 'ring-red-400' },
  'cy-regulatory-counsel': { bg: 'bg-orange-100', border: 'border-orange-300', text: 'text-orange-900', ring: 'ring-orange-400' },
  'cy-regulatory-research-employee': { bg: 'bg-amber-100', border: 'border-amber-300', text: 'text-amber-900', ring: 'ring-amber-400' },
  
  // Insurance (6)
  'cy-policy-compliance-officer': { bg: 'bg-green-100', border: 'border-green-300', text: 'text-green-900', ring: 'ring-green-400' },
  'cy-underwriter': { bg: 'bg-cyan-100', border: 'border-cyan-300', text: 'text-cyan-900', ring: 'ring-cyan-400' },
  'cy-ad-standards-compliance-employee': { bg: 'bg-sky-100', border: 'border-sky-300', text: 'text-sky-900', ring: 'ring-sky-400' },
  'cy-claims-specialist': { bg: 'bg-violet-100', border: 'border-violet-300', text: 'text-violet-900', ring: 'ring-violet-400' },
  'cy-actuary': { bg: 'bg-fuchsia-100', border: 'border-fuchsia-300', text: 'text-fuchsia-900', ring: 'ring-fuchsia-400' },
  'cy-claims-coordinator': { bg: 'bg-rose-100', border: 'border-rose-300', text: 'text-rose-900', ring: 'ring-rose-400' },
  
  // Consulting (6)
  'cy-strategy-consultant': { bg: 'bg-emerald-200', border: 'border-emerald-400', text: 'text-emerald-950', ring: 'ring-emerald-500' },
  'cy-management-consultant': { bg: 'bg-teal-200', border: 'border-teal-400', text: 'text-teal-950', ring: 'ring-teal-500' },
  'cy-business-intelligence-analyst': { bg: 'bg-blue-200', border: 'border-blue-400', text: 'text-blue-950', ring: 'ring-blue-500' },
  'cy-industry-knowledge-analyst': { bg: 'bg-indigo-200', border: 'border-indigo-400', text: 'text-indigo-950', ring: 'ring-indigo-500' },
  'cy-hedge-fund-analyst': { bg: 'bg-purple-200', border: 'border-purple-400', text: 'text-purple-950', ring: 'ring-purple-500' },
  'cy-venture-capital-analyst': { bg: 'bg-pink-200', border: 'border-pink-400', text: 'text-pink-950', ring: 'ring-pink-500' },
  
  // Marketing (6)  
  'cy-marketing-data-analyst': { bg: 'bg-red-200', border: 'border-red-400', text: 'text-red-950', ring: 'ring-red-500' },
  'cy-digital-marketing-strategist': { bg: 'bg-orange-200', border: 'border-orange-400', text: 'text-orange-950', ring: 'ring-orange-500' },
  'cy-campaign-performance-forecaster': { bg: 'bg-amber-200', border: 'border-amber-400', text: 'text-amber-950', ring: 'ring-amber-500' },
  'cy-campaign-reporting-employee': { bg: 'bg-yellow-200', border: 'border-yellow-400', text: 'text-yellow-950', ring: 'ring-yellow-500' },
  'cy-marketing-research-employee': { bg: 'bg-lime-200', border: 'border-lime-400', text: 'text-lime-950', ring: 'ring-lime-500' },
  'cy-campaign-ops-pilot': { bg: 'bg-green-200', border: 'border-green-400', text: 'text-green-950', ring: 'ring-green-500' },
  
  // Business Operations (9)
  'cy-hr-analyst': { bg: 'bg-cyan-200', border: 'border-cyan-400', text: 'text-cyan-950', ring: 'ring-cyan-500' },
  'cy-supply-chain-analyst': { bg: 'bg-sky-200', border: 'border-sky-400', text: 'text-sky-950', ring: 'ring-sky-500' },
  'cy-pricing-strategist': { bg: 'bg-blue-200', border: 'border-blue-400', text: 'text-blue-950', ring: 'ring-blue-500' },
  'cy-business-operations-analyst': { bg: 'bg-violet-200', border: 'border-violet-400', text: 'text-violet-950', ring: 'ring-violet-500' },
  'cy-quality-assurance-specialist': { bg: 'bg-purple-200', border: 'border-purple-400', text: 'text-purple-950', ring: 'ring-purple-500' },
  'cy-performance-monitoring-specialist': { bg: 'bg-fuchsia-200', border: 'border-fuchsia-400', text: 'text-fuchsia-950', ring: 'ring-fuchsia-500' },
  'cy-client-insights-employee': { bg: 'bg-pink-200', border: 'border-pink-400', text: 'text-pink-950', ring: 'ring-pink-500' },
  'cy-revenue-kpi-forecaster': { bg: 'bg-rose-200', border: 'border-rose-400', text: 'text-rose-950', ring: 'ring-rose-500' },
  'cy-financial-planner-modeling': { bg: 'bg-slate-200', border: 'border-slate-400', text: 'text-slate-950', ring: 'ring-slate-500' },
  
  // Project Management (7)
  'cy-financial-pilot': { bg: 'bg-gray-200', border: 'border-gray-400', text: 'text-gray-950', ring: 'ring-gray-500' },
  'cy-property-ops-pilot': { bg: 'bg-zinc-200', border: 'border-zinc-400', text: 'text-zinc-950', ring: 'ring-zinc-500' },
  'cy-case-manager-pilot': { bg: 'bg-neutral-200', border: 'border-neutral-400', text: 'text-neutral-950', ring: 'ring-neutral-500' },
  'cy-consulting-project-pilot': { bg: 'bg-stone-200', border: 'border-stone-400', text: 'text-stone-950', ring: 'ring-stone-500' },
  'cy-task-management-pilot': { bg: 'bg-red-300', border: 'border-red-500', text: 'text-red-950', ring: 'ring-red-600' },
  'cy-treasury-specialist-modeling': { bg: 'bg-orange-300', border: 'border-orange-500', text: 'text-orange-950', ring: 'ring-orange-600' },
  'cy-audit-employee': { bg: 'bg-amber-300', border: 'border-amber-500', text: 'text-amber-950', ring: 'ring-amber-600' },
  
  // Additional Research & Analysis (5)
  'cy-market-trend-analyst': { bg: 'bg-yellow-300', border: 'border-yellow-500', text: 'text-yellow-950', ring: 'ring-yellow-600' },
  'cy-claim-risk-predictor': { bg: 'bg-lime-300', border: 'border-lime-500', text: 'text-lime-950', ring: 'ring-lime-600' },
  'cy-policy-claims-employee': { bg: 'bg-green-300', border: 'border-green-500', text: 'text-green-950', ring: 'ring-green-600' }
};

interface SidePeekProps {
  isOpen: boolean;
  onClose: () => void;
  aiResponse?: string;
}

const SidePeek: React.FC<SidePeekProps> = ({ isOpen, onClose }) => {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [scale, setScale] = useState(1.0);
  const [rotation, setRotation] = useState(0);
  const [selectedCitationId, setSelectedCitationId] = useState<string | null>(null);
  const [showCitations, setShowCitations] = useState(true);
  const [documentError, setDocumentError] = useState<string | null>(null);
  const documentRef = useRef<HTMLDivElement>(null);
  
  // File management integration - use proper selectors for reactivity
  const activeFileId = useFileManagement(state => state.activeFileId);
  const files = useFileManagement(state => state.files);
  const setActiveFile = useFileManagement(state => state.setActiveFile);
  const activeFile = activeFileId ? files[activeFileId] : null;
  
  // Reset page navigation when active file changes
  useEffect(() => {
    console.log('📄 SidePeek: Active file changed:', { 
      fileId: activeFileId, 
      fileName: activeFile?.name, 
      hasFile: !!activeFile,
      fileUrl: activeFile?.url,
      fileType: activeFile?.type 
    });
    
    // Test blob URL accessibility when activeFile changes
    if (activeFile?.url) {
      console.log('🔗 Testing blob URL accessibility:', activeFile.url);
      
      // Try to fetch the blob URL to see if it's valid
      fetch(activeFile.url)
        .then(response => {
          console.log(' Blob URL fetch success:', response.status, response.statusText);
          return response.blob();
        })
        .then(blob => {
          console.log(' Blob data:', blob.size, 'bytes', blob.type);
        })
        .catch(error => {
          console.error(' Blob URL fetch failed:', error);
        });
    }
    
    if (activeFile) {
      console.log(' SidePeek: Resetting view for new file:', activeFile.name);
      setScale(1.0);
      setRotation(0);
      setSelectedCitationId(null);
      setDocumentError(null); // Clear any previous errors when switching files
    }
  }, [activeFile?.id, activeFileId, activeFile?.name]);


  
  // Helper function to truncate filename while preserving extension
  const truncateFilename = (filename: string, maxLength: number = 25) => {
    if (filename.length <= maxLength) return filename;
    
    const lastDotIndex = filename.lastIndexOf('.');
    const extension = lastDotIndex > 0 ? filename.substring(lastDotIndex) : '';
    const nameWithoutExt = lastDotIndex > 0 ? filename.substring(0, lastDotIndex) : filename;
    
    const availableLength = maxLength - extension.length - 3; // 3 for "..."
    
    if (availableLength > 0) {
      return `${nameWithoutExt.substring(0, availableLength)}...${extension}`;
    } else {
      return `${filename.substring(0, maxLength - 3)}...`;
    }
  };

  // Convert uploaded file to ActiveDocument format for display
  const activeDocument: ActiveDocument | null = activeFile ? {
    id: activeFile.id,
    name: truncateFilename(activeFile.name),
    type: activeFile.type === 'application/pdf' ? 'pdf' : (activeFile.type.startsWith('image/') ? 'pdf' : 'txt') as 'pdf' | 'doc' | 'txt',
    url: activeFile.url,
    mimeType: activeFile.type,
    employeeId: activeFile.metadata.employeeId || 'default-employee',
    employeeName: 'AI Employee',
    action: `Analyzing ${truncateFilename(activeFile.name, 30)}`,
    lastActivity: activeFile.uploadedAt,
    numPages: undefined,
    citations: activeFile.aiAnalysis?.citations || [],
    aiOutputs: []
  } : null;

  // Enhanced logging for activeDocument
  useEffect(() => {
    if (activeDocument) {
      console.log('📄 SidePeek: ActiveDocument created:', {
        id: activeDocument.id,
        name: activeDocument.name,
        type: activeDocument.type,
        mimeType: activeDocument.mimeType,
        url: activeDocument.url?.substring(0, 50) + '...',
        isPDF: activeDocument.mimeType === 'application/pdf',
        citations: activeDocument.citations.length
      });
    }
  }, [activeDocument]);

  // Debug activeDocument changes
  useEffect(() => {
    console.log(' SidePeek: Active document changed:', {
      hasActiveDocument: !!activeDocument,
      documentName: activeDocument?.name,
      documentUrl: activeDocument?.url,
      documentType: activeDocument?.type
    });
  }, [activeDocument]);

  // PDF.js event handlers
  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    console.log(' PDF loaded successfully:', { numPages, fileName: activeFile?.name });
    setNumPages(numPages);
    setDocumentError(null); // Clear any previous errors
  };

  const onDocumentLoadError = (error: Error) => {
    console.error(' Error loading PDF:', error);
    console.error('📄 Failed document details:', {
      url: activeDocument?.url,
      name: activeDocument?.name,
      type: activeDocument?.type,
      mimeType: activeDocument?.mimeType,
      pdfWorkerSrc: pdfjs.GlobalWorkerOptions.workerSrc
    });
    
    // Test if the blob URL is accessible
    if (activeDocument?.url?.startsWith('blob:')) {
      fetch(activeDocument.url)
        .then(response => {
          console.log('🔗 Blob URL fetch test:', { 
            status: response.status, 
            ok: response.ok, 
            type: response.headers.get('content-type') 
          });
        })
        .catch(err => {
          console.error(' Blob URL fetch failed:', err);
        });
    }
    
    // Set appropriate error message based on error type
    if (error.message && error.message.includes('version') && error.message.includes('match')) {
      setDocumentError(
        'PDF library version mismatch detected. This has been fixed - please refresh the page to apply the update.'
      );
    } else if (error.message && error.message.includes('worker')) {
      setDocumentError(
        'PDF worker failed to load. This is usually a network issue. Please check your connection and try refreshing the page.'
      );
    } else if (error.message && error.message.includes('Invalid PDF')) {
      setDocumentError(
        'This file appears to be corrupted or is not a valid PDF. Please try uploading a different file.'
      );
    } else {
      setDocumentError(
        'Failed to load PDF document. Please try refreshing the page or uploading the file again.'
      );
    }
  };

  // Citation marker positioning - Word/Google Docs style
  const getCitationStyle = (citation: Citation): React.CSSProperties => {
    const { bbox } = citation;
    return {
      position: 'absolute',
      left: `${bbox.x1 * scale}px`,
      top: `${bbox.y1 * scale}px`,
      width: `${(bbox.x2 - bbox.x1) * scale}px`,
      height: `${(bbox.y2 - bbox.y1) * scale}px`,
      transform: `rotate(${rotation}deg)`,
      transformOrigin: 'top left',
      pointerEvents: 'none'
    };
  };

  // Zoom and rotation handlers
  const zoomIn = () => {
    setScale(prev => Math.min(3.0, prev + 0.1));
  };

  const zoomOut = () => {
    setScale(prev => Math.max(0.5, prev - 0.1));
  };

  const rotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <motion.div 
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ 
            type: 'spring',
            stiffness: 200,
            damping: 25,
            mass: 1.2
          }}
          className="fixed right-0 top-0 h-full w-[40%] bg-white border-l border-gray-200 flex flex-col z-50 shadow-xl rounded-l-lg"
        >
            {/* Header - Compact */}
      <div className="flex items-center justify-between px-3 py-2 bg-white border-b border-gray-100">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {activeDocument ? (
            <img 
              src={getFileTypeLogo(activeDocument.name, activeDocument.mimeType)} 
              alt="File type icon"
              className="w-4 h-4 flex-shrink-0"
              onError={(e) => {
                // Fallback to generic icon if CDN fails
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                target.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : null}
          <FileText className={`w-4 h-4 text-gray-600 flex-shrink-0 ${activeDocument ? 'hidden' : ''}`} />
          <div className="min-w-0 flex-1">
            {activeDocument && (
              <h3 className="text-sm font-medium text-gray-900 truncate">
                {activeDocument.name}
              </h3>
            )}
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded transition-colors flex-shrink-0"
        >
          <ChevronsRight className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      {/* Toolbar - Compact */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-white border-b border-gray-100">
        <div className="flex items-center gap-1">
          {activeDocument && (
            <span className="text-xs text-gray-600 min-w-[60px] text-center px-1">
              {numPages || '...'} pages
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={zoomOut}
            disabled={!activeDocument}
            className="p-1 hover:bg-gray-50 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs text-gray-600 min-w-[32px] text-center">
            {activeDocument ? `${Math.round(scale * 100)}%` : '-'}
          </span>
          <button
            onClick={zoomIn}
            disabled={!activeDocument}
            className="p-1 hover:bg-gray-50 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={rotate}
            disabled={!activeDocument}
            className="p-1 hover:bg-gray-50 rounded ml-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Rotate"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setShowCitations(!showCitations)}
            disabled={!activeDocument}
            className="p-1 hover:bg-gray-50 rounded ml-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
            title={showCitations ? "Hide Citations" : "Show Citations"}
          >
            {showCitations ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Document Viewer */}
      <div className="flex-1 overflow-auto bg-white p-2">
        <div ref={documentRef} className="relative">
          {activeDocument ? (
            activeDocument.mimeType === 'application/pdf' ? (
              <div>
                <Document
                  file={activeDocument.url}
                  onLoadSuccess={onDocumentLoadSuccess}
                  onLoadError={onDocumentLoadError}
                  onLoadProgress={({ loaded, total }) => {
                    console.log('📊 PDF loading progress:', { loaded, total, percent: Math.round((loaded / total) * 100) });
                  }}
                  className="flex flex-col items-center space-y-4"
                  loading={
                    <div className="flex flex-col items-center justify-center p-8 text-gray-500">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mb-4"></div>
                      <div>Loading PDF...</div>
                      <div className="text-xs mt-2">{activeDocument.name}</div>
                    </div>
                  }
                  error={
                    <div className="flex flex-col items-center justify-center p-8 text-red-500">
                      <div className="text-lg mb-2"> PDF Load Error</div>
                      <div className="text-sm mb-2">Failed to load: {activeDocument.name}</div>
                      <div className="text-xs text-gray-600 mb-4 max-w-md text-center">
                        {documentError || 'Failed to load PDF document. Please try refreshing the page or uploading the file again.'}
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            setDocumentError(null);
                            // Clear and reset the active file to retry
                            const currentFileId = activeFileId;
                            setActiveFile(null);
                            setTimeout(() => setActiveFile(currentFileId), 100);
                          }} 
                          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                        >
                          Retry Loading
                        </button>
                        <button 
                          onClick={() => window.location.reload()} 
                          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                        >
                          Reload Page
                        </button>
                      </div>
                    </div>
                  }
                >
                  {/* Render all pages in a scrollable container */}
                  {numPages && Array.from({ length: numPages }, (_, index) => {
                    const currentPage = index + 1;
                    return (
                      <div key={currentPage} className="relative inline-block bg-white shadow-lg mb-2">
                        <Page
                          pageNumber={currentPage}
                          scale={scale}
                          rotate={rotation}
                        />
                        
                        {/* Citation Markers - Word/Google Docs style */}
                        {showCitations && activeDocument.citations
                          .filter(citation => citation.page === currentPage)
                          .map((citation, citationIndex) => {
                            const isSelected = selectedCitationId === citation.id;
                            return (
                              <div
                                key={citation.id}
                                style={getCitationStyle(citation)}
                                className="citation-marker-container"
                              >
                                {/* Subtle underline on cited text */}
                                <div 
                                  className={`citation-underline ${isSelected ? 'selected' : ''}`}
                                  onClick={() => setSelectedCitationId(
                                    selectedCitationId === citation.id ? null : citation.id
                                  )}
                                />
                                
                                {/* Citation number badge - positioned at end of citation */}
                                <div
                                  onClick={() => setSelectedCitationId(
                                    selectedCitationId === citation.id ? null : citation.id
                                  )}
                                  className={`
                                    citation-badge
                                    ${isSelected ? 'selected' : ''}
                                  `}
                                  style={{
                                    backgroundColor: isSelected ? '#3b82f6' : '#fff',
                                    color: isSelected ? '#fff' : '#374151',
                                    borderColor: isSelected ? '#3b82f6' : '#d1d5db'
                                  }}
                                  title={`${citation.source} - ${Math.round(citation.confidence * 100)}% confidence`}
                                >
                                  {citationIndex + 1}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    );
                  })}
                </Document>
              </div>
            ) : (
              /* Non-PDF file type */
              <div className="flex justify-center p-8 text-gray-500">
                <div className="text-center">
                  {(() => {
                    const IconComponent = getFileIcon(activeDocument.name, activeDocument.mimeType);
                    const iconColor = getFileIconColor(activeDocument.name, activeDocument.mimeType);
                    return <IconComponent className={`w-16 h-16 ${iconColor} opacity-60 mx-auto mb-4`} />;
                  })()}
                  <p>Preview not available for {activeDocument.mimeType}</p>
                  <p className="text-sm text-gray-400">{activeDocument.name}</p>
                </div>
              </div>
            )
          ) : (
            /* Empty State with Recent Files */
            <div className="flex items-center justify-center h-full p-6">
              <div className="text-center max-w-md">
                <RecentFilesView setActiveFile={setActiveFile} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Citation Panel */}
      {selectedCitationId && (
        <div className="p-3 bg-gray-50 border-t border-gray-100">
          {(() => {
            const citation = activeDocument?.citations.find(c => c.id === selectedCitationId);
            if (!citation || !activeDocument) return null;
            const citationIndex = activeDocument.citations
              .filter(c => c.page === citation.page)
              .findIndex(c => c.id === selectedCitationId) + 1;
            
            return (
              <div className="bg-white rounded-lg p-2.5 border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center justify-center w-5 h-5 bg-blue-500 text-white text-xs font-semibold rounded">
                      {citationIndex}
                    </div>
                    <span className="text-xs font-medium text-gray-700">
                      Citation Reference
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedCitationId(null)}
                    className="p-0.5 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600"
                  >
                    <ChevronsRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="text-sm text-gray-700 mb-1.5 leading-relaxed">
                  <p dangerouslySetInnerHTML={{ 
                    __html: `"${formatCitationText(citation.text)}"` 
                  }} />
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span>{citation.source}</span>
                  <span>•</span>
                  <span>Page {citation.page}</span>
                  <span>•</span>
                  <span>{Math.round(citation.confidence * 100)}% confidence</span>
                </div>
              </div>
            );
          })()}
        </div>
      )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Recent Files Component for empty state  
const RecentFilesView: React.FC<{ setActiveFile: (fileId: string) => void }> = ({ setActiveFile }) => {
  const { getRecentFiles } = useFileManagement();
  const recentFiles = getRecentFiles(5); // Show last 5 files
  
  // Helper function to truncate filename while preserving extension
  const truncateFilename = (filename: string, maxLength: number = 25) => {
    if (filename.length <= maxLength) return filename;
    
    const lastDotIndex = filename.lastIndexOf('.');
    const extension = lastDotIndex > 0 ? filename.substring(lastDotIndex) : '';
    const nameWithoutExt = lastDotIndex > 0 ? filename.substring(0, lastDotIndex) : filename;
    
    const availableLength = maxLength - extension.length - 3; // 3 for "..."
    
    if (availableLength > 0) {
      return `${nameWithoutExt.substring(0, availableLength)}...${extension}`;
    } else {
      return `${filename.substring(0, maxLength - 3)}...`;
    }
  };
  
  if (recentFiles.length === 0) {
    return (
      <div className="text-center">
        <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
      </div>
    );
  }
  
  return (
    <div className="w-full">
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {recentFiles.map((file) => (
          <button
            key={file.id}
            onClick={() => setActiveFile(file.id)}
            className="w-full text-left p-2.5 rounded-lg border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all group"
          >
            <div className="flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-gray-400 mt-0.5 group-hover:text-gray-600 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p 
                  className="text-body-small text-primary-content font-medium truncate" 
                  title={file.name}
                >
                  {truncateFilename(file.name, 25)}
                </p>
                <div className="flex items-center gap-1.5 text-caption text-secondary-content">
                  <span className="truncate">{file.source}</span>
                  <span>•</span>
                  <span className="truncate">{file.uploadedAt.toLocaleDateString()}</span>
                  {file.aiAnalysis && (
                    <>
                      <span>•</span>
                      <span className="text-green-600 truncate">AI Analyzed</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SidePeek;
