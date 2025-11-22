/**
 * Database Service
 * 
 * This service provides an abstraction layer for data storage.
 * Currently uses CSV files for MVP, but can be easily switched to PostgreSQL.
 * 
 * To migrate to PostgreSQL:
 * 1. Create a new implementation in src/services/postgres.ts
 * 2. Update the import in this file
 * 3. All other code remains unchanged
 */

import * as XLSX from 'xlsx';

export interface Document {
  id: number;
  name: string;
  size: number;
  type: string;
  status: 'processing' | 'completed' | 'error';
  uploadTime: Date;
  extractionTime?: Date;
  extractedText: string;
  confidence: number;
  processingTime: number;
  extractedData?: {
    template: string;
    data: Record<string, any>;
    confidenceScores?: Record<string, number>;
    overallConfidence?: number;
    needsReview?: boolean;
    isUltraFastExtracted?: boolean;
    isEdited?: boolean;
    editTime?: number;
  };
  autoDetectedType?: string;
  needsReview?: boolean;
  isUltraFastProcessed?: boolean;
  error?: string;
  batchId?: number;
}

export interface DatabaseConfig {
  storageType: 'csv' | 'postgres';
  csvFilePath?: string;
}

class DatabaseService {
  private config: DatabaseConfig;
  private documents: Document[] = [];
  private csvFilePath: string;

  constructor(config: DatabaseConfig = { storageType: 'csv' }) {
    this.config = config;
    this.csvFilePath = config.csvFilePath || 'areegator_database.csv';
    this.loadFromCSV();
  }

  /**
   * Load documents from CSV file
   */
  private loadFromCSV(): void {
    try {
      // Try to load from localStorage first (for browser compatibility)
      const csvData = localStorage.getItem('areegator_csv_data');
      if (csvData) {
        const workbook = XLSX.read(csvData, { type: 'string' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        this.documents = jsonData.map((row: any) => ({
          id: row.id || Date.now() + Math.random(),
          name: row.name || '',
          size: row.size || 0,
          type: row.type || '',
          status: row.status || 'completed',
          uploadTime: row.uploadTime ? new Date(row.uploadTime) : new Date(),
          extractionTime: row.extractionTime ? new Date(row.extractionTime) : undefined,
          extractedText: row.extractedText || '',
          confidence: parseFloat(row.confidence) || 0,
          processingTime: parseFloat(row.processingTime) || 0,
          extractedData: row.extractedData ? JSON.parse(row.extractedData) : undefined,
          autoDetectedType: row.autoDetectedType || undefined,
          needsReview: row.needsReview === 'true' || row.needsReview === true,
          isUltraFastProcessed: row.isUltraFastProcessed === 'true' || row.isUltraFastProcessed === true,
          error: row.error || undefined,
          batchId: row.batchId ? parseInt(row.batchId) : undefined,
        }));
      }
    } catch (error) {
      console.error('Error loading CSV data:', error);
      this.documents = [];
    }
  }

  /**
   * Save documents to CSV file
   */
  private saveToCSV(): void {
    try {
      // Convert documents to CSV format
      const csvData = this.documents.map(doc => ({
        id: doc.id,
        name: doc.name,
        size: doc.size,
        type: doc.type,
        status: doc.status,
        uploadTime: doc.uploadTime.toISOString(),
        extractionTime: doc.extractionTime?.toISOString() || '',
        extractedText: doc.extractedText,
        confidence: doc.confidence,
        processingTime: doc.processingTime,
        extractedData: doc.extractedData ? JSON.stringify(doc.extractedData) : '',
        autoDetectedType: doc.autoDetectedType || '',
        needsReview: doc.needsReview || false,
        isUltraFastProcessed: doc.isUltraFastProcessed || false,
        error: doc.error || '',
        batchId: doc.batchId || '',
      }));

      // Create workbook
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(csvData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Documents');

      // Convert to CSV string
      const csvString = XLSX.write(workbook, { type: 'string', bookType: 'csv' });
      
      // Save to localStorage (for browser compatibility)
      localStorage.setItem('areegator_csv_data', csvString);
      
      // Also save as downloadable file reference
      localStorage.setItem('areegator_csv_last_updated', new Date().toISOString());
    } catch (error) {
      console.error('Error saving CSV data:', error);
    }
  }

  /**
   * Get all documents
   */
  async getAllDocuments(): Promise<Document[]> {
    return [...this.documents];
  }

  /**
   * Get document by ID
   */
  async getDocumentById(id: number): Promise<Document | null> {
    return this.documents.find(doc => doc.id === id) || null;
  }

  /**
   * Create a new document
   */
  async createDocument(document: Omit<Document, 'id'>): Promise<Document> {
    const newDoc: Document = {
      ...document,
      id: Date.now() + Math.random(),
    };
    this.documents.push(newDoc);
    this.saveToCSV();
    return newDoc;
  }

  /**
   * Update a document
   */
  async updateDocument(id: number, updates: Partial<Document>): Promise<Document | null> {
    const index = this.documents.findIndex(doc => doc.id === id);
    if (index === -1) return null;

    this.documents[index] = { ...this.documents[index], ...updates };
    this.saveToCSV();
    return this.documents[index];
  }

  /**
   * Delete a document
   */
  async deleteDocument(id: number): Promise<boolean> {
    const index = this.documents.findIndex(doc => doc.id === id);
    if (index === -1) return false;

    this.documents.splice(index, 1);
    this.saveToCSV();
    return true;
  }

  /**
   * Delete all documents
   */
  async deleteAllDocuments(): Promise<boolean> {
    this.documents = [];
    this.saveToCSV();
    return true;
  }

  /**
   * Import documents from CSV file
   */
  async importFromCSV(file: File): Promise<{ success: boolean; count: number; error?: string }> {
    try {
      const fileData = await file.arrayBuffer();
      const workbook = XLSX.read(fileData);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      const importedDocs: Document[] = jsonData.map((row: any) => ({
        id: row.id || Date.now() + Math.random(),
        name: row.name || '',
        size: row.size || 0,
        type: row.type || '',
        status: row.status || 'completed',
        uploadTime: row.uploadTime ? new Date(row.uploadTime) : new Date(),
        extractionTime: row.extractionTime ? new Date(row.extractionTime) : undefined,
        extractedText: row.extractedText || '',
        confidence: parseFloat(row.confidence) || 0,
        processingTime: parseFloat(row.processingTime) || 0,
        extractedData: row.extractedData ? (typeof row.extractedData === 'string' ? JSON.parse(row.extractedData) : row.extractedData) : undefined,
        autoDetectedType: row.autoDetectedType || undefined,
        needsReview: row.needsReview === 'true' || row.needsReview === true,
        isUltraFastProcessed: row.isUltraFastProcessed === 'true' || row.isUltraFastProcessed === true,
        error: row.error || undefined,
        batchId: row.batchId ? parseInt(row.batchId) : undefined,
      }));

      // Merge with existing documents (avoid duplicates by ID)
      importedDocs.forEach(doc => {
        const existingIndex = this.documents.findIndex(d => d.id === doc.id);
        if (existingIndex === -1) {
          this.documents.push(doc);
        } else {
          this.documents[existingIndex] = doc;
        }
      });

      this.saveToCSV();
      return { success: true, count: importedDocs.length };
    } catch (error) {
      console.error('Error importing CSV:', error);
      return { success: false, count: 0, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Export documents to CSV file
   */
  async exportToCSV(): Promise<Blob> {
    const csvData = this.documents.map(doc => ({
      id: doc.id,
      name: doc.name,
      size: doc.size,
      type: doc.type,
      status: doc.status,
      uploadTime: doc.uploadTime.toISOString(),
      extractionTime: doc.extractionTime?.toISOString() || '',
      extractedText: doc.extractedText,
      confidence: doc.confidence,
      processingTime: doc.processingTime,
      extractedData: doc.extractedData ? JSON.stringify(doc.extractedData) : '',
      autoDetectedType: doc.autoDetectedType || '',
      needsReview: doc.needsReview || false,
      isUltraFastProcessed: doc.isUltraFastProcessed || false,
      error: doc.error || '',
      batchId: doc.batchId || '',
    }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(csvData);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Documents');

    const csvString = XLSX.write(workbook, { type: 'string', bookType: 'csv' });
    return new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  }

  /**
   * Get statistics
   */
  async getStatistics(): Promise<{
    total: number;
    completed: number;
    processing: number;
    error: number;
    averageConfidence: number;
    averageProcessingTime: number;
  }> {
    const total = this.documents.length;
    const completed = this.documents.filter(d => d.status === 'completed').length;
    const processing = this.documents.filter(d => d.status === 'processing').length;
    const error = this.documents.filter(d => d.status === 'error').length;
    
    const completedDocs = this.documents.filter(d => d.status === 'completed');
    const averageConfidence = completedDocs.length > 0
      ? completedDocs.reduce((sum, d) => sum + d.confidence, 0) / completedDocs.length
      : 0;
    const averageProcessingTime = completedDocs.length > 0
      ? completedDocs.reduce((sum, d) => sum + d.processingTime, 0) / completedDocs.length
      : 0;

    return {
      total,
      completed,
      processing,
      error,
      averageConfidence,
      averageProcessingTime,
    };
  }
}

// Export singleton instance
export const database = new DatabaseService({ storageType: 'csv' });

// Export for future PostgreSQL implementation
export { DatabaseService };


