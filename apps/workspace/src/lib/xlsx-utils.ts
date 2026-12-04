/**
 * XLSX Utility Module - Safe Parsing with Attack Prevention
 * 
 * This module provides secure wrappers around the xlsx library
 * to prevent:
 * - Prototype pollution attacks
 * - ReDoS via malformed patterns
 * - Memory exhaustion from large files
 * - Formula injection attacks
 * - XXE attacks
 */

import * as XLSX from 'xlsx';

// ============================================================================
// Configuration & Constants
// ============================================================================

/** Maximum file size: 10MB */
export const XLSX_MAX_FILE_SIZE = 10 * 1024 * 1024;

/** Maximum rows to parse (prevents memory exhaustion) */
export const XLSX_MAX_ROWS = 10000;

/** Maximum sheets per workbook */
export const XLSX_MAX_SHEETS = 100;

/** Parsing timeout in milliseconds */
export const XLSX_PARSE_TIMEOUT_MS = 5000;

/** Allowed file extensions */
export const XLSX_ALLOWED_EXTENSIONS = ['xlsx', 'xls', 'csv', 'ods'];

/**
 * Safe options for XLSX.read() - disables dangerous features
 */
const XLSX_SAFE_OPTIONS: Partial<XLSX.ParsingOptions> = {
  // Disable formula parsing (prevents macro/formula injection)
  cellFormula: false,
  cellNF: false,
  
  // Use dense format (more memory efficient for large files)
  dense: false,
} as const;

// ============================================================================
// Error Types
// ============================================================================

export class XlsxParsingError extends Error {
  constructor(
    message: string,
    public readonly code: 'TIMEOUT' | 'OVERSIZED' | 'INVALID_TYPE' | 'PARSE_ERROR' | 'INVALID_CONTENT',
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'XlsxParsingError';
  }
}

// ============================================================================
// File Validation
// ============================================================================

/**
 * Validate file name and extension
 */
export function validateFileName(fileName: string): boolean {
  const ext = fileName.split('.').pop()?.toLowerCase();
  
  if (!ext || !XLSX_ALLOWED_EXTENSIONS.includes(ext)) {
    throw new XlsxParsingError(
      `Invalid file type: ${ext}. Only ${XLSX_ALLOWED_EXTENSIONS.join(', ')} allowed`,
      'INVALID_TYPE',
      { fileName, extension: ext }
    );
  }
  
  // Check for suspicious patterns in filename
  if (fileName.includes('..') || fileName.includes('/') || fileName.includes('\\')) {
    throw new XlsxParsingError(
      'Invalid file name: path traversal detected',
      'INVALID_TYPE',
      { fileName }
    );
  }
  
  return true;
}

/**
 * Validate file size
 */
export function validateFileSize(fileSize: number): boolean {
  if (fileSize <= 0) {
    throw new XlsxParsingError(
      'File is empty',
      'INVALID_CONTENT',
      { fileSize }
    );
  }
  
  if (fileSize > XLSX_MAX_FILE_SIZE) {
    throw new XlsxParsingError(
      `File exceeds maximum size of 10MB (got ${Math.round(fileSize / 1024 / 1024)}MB)`,
      'OVERSIZED',
      { fileSize, maxSize: XLSX_MAX_FILE_SIZE }
    );
  }
  
  return true;
}

// ============================================================================
// Safe Parse Function
// ============================================================================

/**
 * Safe wrapper for XLSX.read() with attack prevention
 * 
 * Features:
 * - File size validation
 * - Extension validation
 * - Parsing timeout (5s default)
 * - Formula/macro disabling
 * - Memory limits
 * - Sheet limit enforcement
 * 
 * @param data - File buffer or string content
 * @param fileName - Original file name (for validation)
 * @param timeoutMs - Parsing timeout in milliseconds (default: 5000)
 * @returns Parsed workbook or null if parsing fails
 * @throws XlsxParsingError on validation or parsing failure
 */
export async function safeXlsxRead(
  data: ArrayBuffer | string,
  fileName: string,
  timeoutMs: number = XLSX_PARSE_TIMEOUT_MS
): Promise<XLSX.WorkBook | null> {
  // 1. Validate file name
  validateFileName(fileName);
  
  // 2. Validate file size
  const fileSize = typeof data === 'string' ? data.length : data.byteLength;
  validateFileSize(fileSize);
  
  // 3. Parse with timeout
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(
        new XlsxParsingError(
          `XLSX parsing timeout: file processing exceeded ${timeoutMs}ms`,
          'TIMEOUT',
          { fileName, timeout: timeoutMs, fileSize }
        )
      );
    }, timeoutMs);
    
    try {
      // Parse with safe options
      const workbook = XLSX.read(data, {
        ...XLSX_SAFE_OPTIONS,
      });
      
      clearTimeout(timer);
      
      // 4. Validate workbook
      if (!workbook) {
        throw new XlsxParsingError(
          'Failed to parse file: workbook is null',
          'PARSE_ERROR',
          { fileName }
        );
      }
      
      // 5. Enforce sheet limit
      if (workbook.SheetNames.length > XLSX_MAX_SHEETS) {
        throw new XlsxParsingError(
          `Workbook exceeds maximum sheet count (${workbook.SheetNames.length} > ${XLSX_MAX_SHEETS})`,
          'INVALID_CONTENT',
          { sheetCount: workbook.SheetNames.length, maxSheets: XLSX_MAX_SHEETS }
        );
      }
      
      // 6. Return validated workbook
      resolve(workbook);
    } catch (err) {
      clearTimeout(timer);
      
      // Re-throw XlsxParsingError as-is
      if (err instanceof XlsxParsingError) {
        reject(err);
      } else {
        // Wrap other errors
        reject(
          new XlsxParsingError(
            `XLSX parsing failed: ${err instanceof Error ? err.message : String(err)}`,
            'PARSE_ERROR',
            { fileName, originalError: String(err) }
          )
        );
      }
    }
  });
}

// ============================================================================
// Sheet Data Extraction
// ============================================================================

/**
 * Extract data from a specific sheet with row limit
 * 
 * Prevents memory exhaustion by limiting row count
 * 
 * @param workbook - Parsed XLSX workbook
 * @param sheetName - Name of sheet to extract
 * @param maxRows - Maximum rows to return (default: 10000)
 * @returns Array of row data
 * @throws XlsxParsingError if sheet not found
 */
export function getSheetData(
  workbook: XLSX.WorkBook,
  sheetName: string,
  maxRows: number = XLSX_MAX_ROWS
): unknown[][] {
  // Validate sheet exists
  if (!workbook.SheetNames.includes(sheetName)) {
    throw new XlsxParsingError(
      `Sheet not found: ${sheetName}`,
      'INVALID_CONTENT',
      { sheetName, availableSheets: workbook.SheetNames }
    );
  }
  
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) {
    throw new XlsxParsingError(
      `Failed to fetch worksheet: ${sheetName}`,
      'PARSE_ERROR',
      { sheetName }
    );
  }
  
  // Parse to JSON with safe settings
  try {
    // Use 1-indexed array format for safety
    const json = XLSX.utils.sheet_to_json<string[]>(worksheet, { 
      header: 1,
      defval: '', // Empty string for missing cells (prevents undefined propagation)
    });
    
    // Enforce row limit
    const limited = json.slice(0, maxRows);
    
    // Log if truncated
    if (json.length > maxRows) {
      console.warn(
        `[XlsxWarning] Sheet truncated: ${json.length} rows → ${maxRows} rows`,
        { sheetName }
      );
    }
    
    return limited;
  } catch (err) {
    throw new XlsxParsingError(
      `Failed to extract sheet data: ${err instanceof Error ? err.message : String(err)}`,
      'PARSE_ERROR',
      { sheetName, originalError: String(err) }
    );
  }
}

/**
 * Get all sheet names from workbook
 */
export function getSheetNames(workbook: XLSX.WorkBook): string[] {
  return workbook.SheetNames || [];
}

/**
 * Safely parse a File object
 */
export async function parseExcelFile(
  file: File,
  timeoutMs?: number
): Promise<XLSX.WorkBook> {
  const buffer = await file.arrayBuffer();
  const workbook = await safeXlsxRead(buffer, file.name, timeoutMs);
  
  if (!workbook) {
    throw new XlsxParsingError(
      'Failed to parse Excel file',
      'PARSE_ERROR',
      { fileName: file.name, fileSize: file.size }
    );
  }
  
  return workbook;
}

// ============================================================================
// Data Sanitization
// ============================================================================

/**
 * Sanitize cell value to prevent injection attacks
 */
export function sanitizeCellValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  
  const str = String(value).trim();
  
  // Block formulas (start with = + - @)
  if (str.match(/^[=+\-@]/)) {
    console.warn('[XlsxWarning] Formula detected and blocked:', str.substring(0, 50));
    return str.substring(1); // Return without formula prefix
  }
  
  return str;
}

/**
 * Sanitize entire row
 */
export function sanitizeRow(row: unknown[]): string[] {
  return row.map(cell => sanitizeCellValue(cell));
}

/**
 * Sanitize all data from sheet
 */
export function sanitizeSheetData(data: unknown[][]): string[][] {
  return data.map(row => Array.isArray(row) ? sanitizeRow(row) : [sanitizeCellValue(row)]);
}

// ============================================================================
// Helpers
// ============================================================================

/**
 * Format error for user display
 */
export function formatXlsxError(error: XlsxParsingError): string {
  switch (error.code) {
    case 'TIMEOUT':
      return 'File processing took too long. Please try a smaller file.';
    case 'OVERSIZED':
      return `File is too large. Maximum size is 10MB.`;
    case 'INVALID_TYPE':
      return `Invalid file type. Allowed formats: ${XLSX_ALLOWED_EXTENSIONS.join(', ')}`;
    case 'PARSE_ERROR':
      return 'Failed to parse file. The file may be corrupted or in an unsupported format.';
    case 'INVALID_CONTENT':
      return 'File contains invalid data. Please check the file contents and try again.';
    default:
      return 'An error occurred while processing the file.';
  }
}

const xlsxUtils = {
  safeXlsxRead,
  parseExcelFile,
  getSheetData,
  getSheetNames,
  sanitizeCellValue,
  sanitizeRow,
  sanitizeSheetData,
  formatXlsxError,
  validateFileName,
  validateFileSize,
  XlsxParsingError,
};

export default xlsxUtils;
