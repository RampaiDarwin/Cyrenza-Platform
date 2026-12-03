import type { ComponentType } from 'react';
import { FileText, File, Image as ImageIcon, Archive, FileXls as FileSpreadsheet, FileCode, FileAudio, FileVideo } from '@phosphor-icons/react';

/**
 * File type configuration with logos and fallback icons.
 */
export interface FileTypeConfig {
  logo?: string;
  icon?: ComponentType<{ className?: string }>;
  color: string;
  label: string;
}

export const getFileTypeConfig = (filename: string): FileTypeConfig => {
  const ext = filename.split('.').pop()?.toLowerCase() || '';

  // Microsoft Office files - use local logos
  if (['doc', 'docx'].includes(ext)) {
    return { logo: '/Logos/microsoft-word.svg', color: 'text-blue-600', label: 'Word' };
  }
  if (['xls', 'xlsx'].includes(ext)) {
    return { logo: '/Logos/microsoft-excel.svg', color: 'text-green-600', label: 'Excel' };
  }
  if (['ppt', 'pptx'].includes(ext)) {
    return { logo: '/Logos/microsoft-powerpoint.svg', color: 'text-orange-600', label: 'PowerPoint' };
  }
  if (['one', 'onetoc2'].includes(ext)) {
    return { logo: '/Logos/microsoft-onenote.svg', color: 'text-purple-600', label: 'OneNote' };
  }

  // PDF - Adobe Acrobat logo (local)
  if (['pdf'].includes(ext)) {
    return { logo: '/Logos/adobe-acrobat.svg', color: 'text-red-500', label: 'PDF' };
  }

  // Images
  if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp', 'ico'].includes(ext)) {
    return { icon: ImageIcon, color: 'text-pink-500', label: 'Image' };
  }

  // Spreadsheets (non-Microsoft)
  if (['csv'].includes(ext)) {
    return { icon: FileSpreadsheet, color: 'text-green-500', label: 'CSV' };
  }

  // Code files
  if (['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'cpp', 'c', 'html', 'css', 'json', 'xml', 'yaml', 'yml', 'md'].includes(ext)) {
    return { icon: FileCode, color: 'text-purple-500', label: 'Code' };
  }

  // Archives
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
    return { icon: Archive, color: 'text-amber-500', label: 'Archive' };
  }

  // Audio
  if (['mp3', 'wav', 'ogg', 'flac', 'aac'].includes(ext)) {
    return { icon: FileAudio, color: 'text-cyan-500', label: 'Audio' };
  }

  // Video
  if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext)) {
    return { icon: FileVideo, color: 'text-indigo-500', label: 'Video' };
  }

  // Text files
  if (['txt', 'rtf'].includes(ext)) {
    return { icon: FileText, color: 'text-muted-foreground', label: 'Text' };
  }

  // Default
  return { icon: File, color: 'text-muted-foreground', label: 'File' };
};
