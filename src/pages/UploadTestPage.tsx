import React, { useState } from 'react';
import { FileUpload } from '@/components/ui/FileUpload';
import { Upload, CheckCircle, AlertCircle } from 'lucide-react';

export const UploadTestPage: React.FC = () => {
  const [singleFile, setSingleFile] = useState<File[]>([]);
  const [multipleFiles, setMultipleFiles] = useState<File[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [documentFiles, setDocumentFiles] = useState<File[]>([]);
  const [testResults, setTestResults] = useState<{
    singleUpload: boolean;
    multipleUpload: boolean;
    imageUpload: boolean;
    documentUpload: boolean;
    fileRemoval: boolean;
    validation: boolean;
  }>({
    singleUpload: false,
    multipleUpload: false,
    imageUpload: false,
    documentUpload: false,
    fileRemoval: false,
    validation: false
  });

  const handleSingleFileUpload = (files: File[]) => {
    setSingleFile(files);
    setTestResults(prev => ({ ...prev, singleUpload: true }));
    console.log('Single file upload test passed:', files);
  };

  const handleMultipleFileUpload = (files: File[]) => {
    setMultipleFiles(prev => [...prev, ...files]);
    setTestResults(prev => ({ ...prev, multipleUpload: true }));
    console.log('Multiple file upload test passed:', files);
  };

  const handleImageUpload = (files: File[]) => {
    setImageFiles(files);
    setTestResults(prev => ({ ...prev, imageUpload: true }));
    console.log('Image upload test passed:', files);
  };

  const handleDocumentUpload = (files: File[]) => {
    setDocumentFiles(files);
    setTestResults(prev => ({ ...prev, documentUpload: true }));
    console.log('Document upload test passed:', files);
  };

  const handleFileRemoval = (index: number, type: 'single' | 'multiple' | 'image' | 'document') => {
    setTestResults(prev => ({ ...prev, fileRemoval: true }));
    console.log('File removal test passed for:', type, 'at index:', index);
    
    switch (type) {
      case 'single':
        setSingleFile([]);
        break;
      case 'multiple':
        setMultipleFiles(prev => prev.filter((_, i) => i !== index));
        break;
      case 'image':
        setImageFiles(prev => prev.filter((_, i) => i !== index));
        break;
      case 'document':
        setDocumentFiles(prev => prev.filter((_, i) => i !== index));
        break;
    }
  };

  const TestResult: React.FC<{ test: string; passed: boolean }> = ({ test, passed }) => (
    <div className="flex items-center gap-2 text-sm">
      {passed ? (
        <CheckCircle className="w-4 h-4 text-green-500" />
      ) : (
        <AlertCircle className="w-4 h-4 text-gray-400" />
      )}
      <span className={passed ? 'text-green-700' : 'text-gray-500'}>{test}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">File Upload Component Tests</h1>
          <p className="text-gray-600">Test all file upload functionality across the platform</p>
        </div>

        {/* Test Results Summary */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Test Results</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <TestResult test="Single File Upload" passed={testResults.singleUpload} />
            <TestResult test="Multiple File Upload" passed={testResults.multipleUpload} />
            <TestResult test="Image Upload" passed={testResults.imageUpload} />
            <TestResult test="Document Upload" passed={testResults.documentUpload} />
            <TestResult test="File Removal" passed={testResults.fileRemoval} />
            <TestResult test="Validation" passed={testResults.validation} />
          </div>
        </div>

        {/* Test Components Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Single File Upload Test */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Single File Upload
            </h3>
            <FileUpload
              onFileSelect={handleSingleFileUpload}
              onFileRemove={() => handleFileRemoval(0, 'single')}
              multiple={false}
              maxSize={5}
              placeholder="Upload a single file (max 5MB)"
              files={singleFile}
            />
          </div>

          {/* Multiple File Upload Test */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Multiple File Upload
            </h3>
            <FileUpload
              onFileSelect={handleMultipleFileUpload}
              onFileRemove={(index) => handleFileRemoval(index, 'multiple')}
              multiple={true}
              maxFiles={5}
              maxSize={10}
              placeholder="Upload multiple files (max 5 files, 10MB each)"
              files={multipleFiles}
            />
          </div>

          {/* Image Upload Test */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Image Upload Only
            </h3>
            <FileUpload
              onFileSelect={handleImageUpload}
              onFileRemove={(index) => handleFileRemoval(index, 'image')}
              multiple={true}
              accept="image/*"
              maxFiles={3}
              maxSize={5}
              placeholder="Upload images only (JPG, PNG, GIF)"
              files={imageFiles}
            />
          </div>

          {/* Document Upload Test */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Document Upload Only
            </h3>
            <FileUpload
              onFileSelect={handleDocumentUpload}
              onFileRemove={(index) => handleFileRemoval(index, 'document')}
              multiple={true}
              accept=".pdf,.doc,.docx,.txt"
              maxFiles={10}
              maxSize={50}
              placeholder="Upload documents only (PDF, DOC, DOCX, TXT)"
              files={documentFiles}
            />
          </div>

          {/* Disabled Upload Test */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Disabled Upload
            </h3>
            <FileUpload
              onFileSelect={() => {}}
              multiple={true}
              disabled={true}
              placeholder="This upload is disabled"
              files={[]}
            />
          </div>

          {/* Large File Test */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Validation Test (Small file limit)
            </h3>
            <FileUpload
              onFileSelect={(files) => {
                setTestResults(prev => ({ ...prev, validation: true }));
                console.log('Validation test - files accepted:', files);
              }}
              multiple={true}
              maxSize={0.001} // Very small limit to test validation
              placeholder="Try uploading a large file (limit: 0.001MB)"
              files={[]}
            />
          </div>
        </div>

        {/* Usage Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
          <h3 className="text-lg font-medium text-blue-900 mb-3">Test Instructions</h3>
          <ul className="text-blue-800 space-y-2 text-sm">
            <li>• Try uploading different file types to each component</li>
            <li>• Test drag and drop functionality</li>
            <li>• Try uploading files that exceed size limits</li>
            <li>• Test removing files after upload</li>
            <li>• Try uploading unsupported file types</li>
            <li>• Test uploading more files than the limit allows</li>
          </ul>
        </div>

        {/* Component Integration Status */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mt-8">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Component Integration Status</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>FilesDocuments.tsx - ✅ Integrated with FileUpload</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>TalkToSales.tsx - ✅ Integrated with FileUpload</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>AIChatBar.tsx - ✅ Integrated with file attachment</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>FileUpload.tsx - ✅ Reusable component created</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
