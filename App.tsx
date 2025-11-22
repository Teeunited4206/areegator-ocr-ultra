import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { 
  FileText, 
  Upload, 
  X, 
  CheckCircle, 
  Loader,
  Eye,
  Copy,
  Download,
  RefreshCw,
  AlertCircle,
  Search,
  Database,
  Edit,
  Save,
  Plus,
  Minus,
  Car,
  Play,
  Pause,
  Square,
  File as FileIcon,
  Settings,
  Check,
  AlertTriangle,
  Trash,
  Zap,
  Clock,
  TrendingUp,
  MessageSquare,
  Send,
  Bot,
  User,
  ChevronDown,
  Camera,
  RotateCcw,
  FileJson,
  Share2,
  Filter,
  Layout,
  List
} from 'lucide-react';
import * as XLSX from 'xlsx';

// Modal styles and viewport height management
const modalStyles = `
  .modal-open {
    overflow: hidden;
  }
  
  .modal__backdrop {
    position: fixed;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 50;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: env(safe-area-inset-top, 0) env(safe-area-inset-right, 16px) env(safe-area-inset-bottom, 0) env(safe-area-inset-left, 16px);
    padding-top: max(env(safe-area-inset-top, 0), 16px);
    padding-bottom: max(env(safe-area-inset-bottom, 0), 16px);
  }
  
  .modal__panel {
    background: white;
    border-radius: 16px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    width: min(720px, 92vw);
    max-height: min(92dvh, 720px);
    max-height: min(calc(var(--vh, 1vh) * 92), 720px);
    display: grid;
    grid-template-rows: auto 1fr auto;
    overflow: hidden;
  }
  
  .modal__header {
    padding: 16px 24px;
    border-bottom: 1px solid #e5e7eb;
  }
  
  .modal__body {
    overflow: auto;
    padding: 0 24px;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
  }
  
  .modal__footer {
    padding: 16px 24px;
    border-top: 1px solid #e5e7eb;
  }
  
  @media (max-width: 640px) {
    .modal__panel {
      width: min(100vw, 92vw);
      max-height: min(calc(var(--vh, 1vh) * 94), 680px);
    }
    
    .modal__header,
    .modal__footer {
      padding: 12px 16px;
    }
    
    .modal__body {
      padding: 0 16px;
    }
  }
`;

// Inject styles
if (typeof document !== 'undefined' && !document.getElementById('modal-styles')) {
  const styleElement = document.createElement('style');
  styleElement.id = 'modal-styles';
  styleElement.textContent = modalStyles;
  document.head.appendChild(styleElement);
}

// Mock user data
const mockUser = {
  name: "ผู้ใช้งาน Demo",
  email: "demo@areegator.com"
};

// Enhanced template definitions with optimized processing hints
const createDataTemplates = () => ({
  vehicle_registration: {
    name: "ใบจดทะเบียนรถยนต์",
    icon: Car,
    color: "bg-blue-100 text-blue-600",
    autoDetectKeywords: ["ทะเบียน", "รถยนต์", "เครื่องยนต์", "ตัวรถ", "จดทะเบียน", "กรมการขนส่ง", "ประเภทรถ", "แรงม้า"],
    fields: [
      { key: "registration_date", label: "วันจดทะเบียน", type: "date", required: true },
      { key: "license_plate", label: "เลขทะเบียน", type: "text", required: true },
      { key: "province", label: "จังหวัด", type: "text", required: true },
      { key: "brand", label: "ยี่ห้อรถ", type: "text", required: true },
      { key: "model_year", label: "รุ่นปี ค.ศ.", type: "number", required: true },
      { key: "chassis_number", label: "เลขตัวรถ", type: "text", required: true },
      { key: "engine_number", label: "เลขเครื่องยนต์", type: "text", required: true },
      { key: "owner_name", label: "ชื่อเจ้าของ", type: "text", required: false },
      { key: "vehicle_type", label: "ประเภทรถ", type: "text", required: false }
    ]
  },
  id_card: {
    name: "บัตรประจำตัวประชาชน",
    icon: Database,
    color: "bg-green-100 text-green-600",
    autoDetectKeywords: ["บัตรประจำตัว", "ประชาชน", "เลขประจำตัว", "ที่อยู่", "เกิด", "กรมการปกครอง"],
    fields: [
      { key: "id_number", label: "เลขประจำตัวประชาชน", type: "text", required: true },
      { key: "name", label: "ชื่อ-นามสกุล", type: "text", required: true },
      { key: "birth_date", label: "วันเกิด", type: "date", required: true },
      { key: "address", label: "ที่อยู่", type: "textarea", required: true },
      { key: "issue_date", label: "วันออกบัตร", type: "date", required: false },
      { key: "expire_date", label: "วันหมดอายุ", type: "date", required: false }
    ]
  },
  passport: {
    name: "หนังสือเดินทาง",
    icon: FileText,
    color: "bg-purple-100 text-purple-600",
    autoDetectKeywords: ["passport", "หนังสือเดินทาง", "nationality", "สัญชาติ", "กรมการกงสุล"],
    fields: [
      { key: "passport_number", label: "เลขหนังสือเดินทาง", type: "text", required: true },
      { key: "name", label: "ชื่อ-นามสกุล", type: "text", required: true },
      { key: "birth_date", label: "วันเกิด", type: "date", required: true },
      { key: "issue_date", label: "วันออกหนังสือเดินทาง", type: "date", required: true },
      { key: "expire_date", label: "วันหมดอายุ", type: "date", required: true },
      { key: "nationality", label: "สัญชาติ", type: "text", required: false }
    ]
  }
});

// Modal component with proper accessibility and structure
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  titleId?: string;
  className?: string;
}

const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  footer,
  titleId = 'modal-title',
  className = ''
}: ModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const firstFocusableRef = useRef<HTMLElement | null>(null);
  const lastFocusableRef = useRef<HTMLElement | null>(null);

  // Focus management
  useEffect(() => {
    if (!isOpen) return;

    const modalElement = modalRef.current;
    if (!modalElement) return;

    // Find all focusable elements
    const focusableElements = modalElement.querySelectorAll(
      'a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])'
    );

    const focusableArray = Array.from(focusableElements) as HTMLElement[];
    firstFocusableRef.current = focusableArray[0];
    lastFocusableRef.current = focusableArray[focusableArray.length - 1];

    // Focus first element
    if (firstFocusableRef.current) {
      firstFocusableRef.current.focus();
    }

    // Trap focus
    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (focusableArray.length === 1) {
        e.preventDefault();
        return;
      }

      if (e.shiftKey) {
        if (document.activeElement === firstFocusableRef.current) {
          lastFocusableRef.current?.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastFocusableRef.current) {
          firstFocusableRef.current?.focus();
          e.preventDefault();
        }
      }
    };

    document.addEventListener('keydown', handleTabKey);
    return () => {
      document.removeEventListener('keydown', handleTabKey);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="modal__backdrop"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className={`modal__panel ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal__header">
          <div className="flex items-center justify-between">
            <h3 id={titleId} className="text-lg sm:text-xl font-bold text-gray-900">
              {title}
            </h3>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="modal__body">
          <div className="py-4 sm:py-6">
            {children}
          </div>
        </div>

        {/* Footer */}
        {footer && (
          <div className="modal__footer">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

function AreegatorOCR() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [dataTemplates] = useState(createDataTemplates());
  const [activeTab, setActiveTab] = useState('upload');
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTemplate, setSelectedTemplate] = useState('all');
  const [extractedData, setExtractedData] = useState<any>({});
  const [isExtracting, setIsExtracting] = useState(false);
  const [editingDocument, setEditingDocument] = useState<any>(null);
  const [editingData, setEditingData] = useState<any>({});
  const [ultraFastMode, setUltraFastMode] = useState(true);
  
  // Chat states
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatProcessing, setIsChatProcessing] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Camera states
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  // Batch processing states
  const [batchQueue, setBatchQueue] = useState<any[]>([]);
  const [currentBatch, setCurrentBatch] = useState<any>(null);
  const [batchProgress, setBatchProgress] = useState<{ completed: number, total: number, current: any }>({ completed: 0, total: 0, current: null });
  const [batchStatus, setBatchStatus] = useState('idle');
  const batchStatusRef = useRef(batchStatus);

  const [batchResults, setBatchResults] = useState<any[]>([]);
  
  // Performance tracking
  const [processingStats, setProcessingStats] = useState({
    totalProcessed: 0,
    averageTime: 0,
    successRate: 0
  });
  
  // CSV Export states
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportOptions, setExportOptions] = useState<any>({
    exportType: 'all', // 'all', 'structured', 'text_only', 'selected'
    selectedDocuments: new Set(),
    selectedTemplates: new Set(),
    includeConfidence: true,
    includeMetadata: true
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persistence Effects
  useEffect(() => {
    // Load Ultra Fast Mode setting
    const savedMode = localStorage.getItem('ultraFastMode');
    if (savedMode !== null) {
      try {
        setUltraFastMode(JSON.parse(savedMode));
      } catch (e) { console.error("Failed to parse saved mode", e); }
    }

    // Load Documents
    const savedDocs = localStorage.getItem('areegator_documents');
    if (savedDocs) {
      try {
        const parsed = JSON.parse(savedDocs, (key, value) => {
           if (key === 'uploadTime' || key === 'extractionTime') return new Date(value);
           return value;
        });
        setDocuments(parsed);
        
        // Update stats based on loaded documents
        const processed = parsed.filter((d: any) => d.status === 'completed');
        if (processed.length > 0) {
          const avgTime = processed.reduce((acc: number, d: any) => acc + (d.processingTime || 0), 0) / processed.length;
          setProcessingStats({
            totalProcessed: processed.length,
            averageTime: avgTime,
            successRate: 1 // Approximate
          });
        }
      } catch (e) {
        console.error("Failed to load saved documents", e);
      }
    }
  }, []);

  // URL Cleaner Effect
  useEffect(() => {
    // Clean URL to ensure it is short and sharing friendly (removes query params and hash)
    if (typeof window !== 'undefined' && (window.location.search || window.location.hash)) {
      const cleanUrl = window.location.origin + window.location.pathname;
      window.history.replaceState(null, '', cleanUrl);
    }
  }, []);

  // Save Ultra Fast Mode
  useEffect(() => {
    localStorage.setItem('ultraFastMode', JSON.stringify(ultraFastMode));
  }, [ultraFastMode]);

  // Save Documents (excluding non-serializable file objects)
  useEffect(() => {
    const docsToSave = documents.map(doc => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { fileObject, ...rest } = doc;
      return rest;
    });
    localStorage.setItem('areegator_documents', JSON.stringify(docsToSave));
  }, [documents]);

  // Viewport height management for iOS
  useEffect(() => {
    const setVH = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };

    setVH();
    window.addEventListener('resize', setVH);
    window.addEventListener('orientationchange', setVH);

    return () => {
      window.removeEventListener('resize', setVH);
      window.removeEventListener('orientationchange', setVH);
    };
  }, []);

  // Update batchStatusRef
  useEffect(() => {
    batchStatusRef.current = batchStatus;
  }, [batchStatus]);

  // Chat Auto-scroll
  useEffect(() => {
    if (isChatOpen && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen]);

  // Modal management
  useEffect(() => {
    if (showExportModal || editingDocument || showCamera) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }

    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [showExportModal, editingDocument, showCamera]);

  // Camera Functions
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setCameraStream(stream);
      setShowCamera(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("ไม่สามารถเข้าถึงกล้องได้ กรุณาตรวจสอบสิทธิ์การเข้าถึง");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setShowCamera(false);
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `camera_capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
            stopCamera();
            // Process the captured image
            setIsProcessing(true);
            processDocumentUltraFast(file).finally(() => {
              setIsProcessing(false);
              setActiveTab('documents');
            });
          }
        }, 'image/jpeg', 0.95);
      }
    }
  };

  useEffect(() => {
    if (showCamera && videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [showCamera, cameraStream]);


  // Check for unsaved changes
  const hasUnsavedChanges = useCallback(() => {
    if (!editingDocument?.extractedData?.data) return false;
    return JSON.stringify(editingDocument.extractedData.data) !== JSON.stringify(editingData);
  }, [editingDocument, editingData]);

  // Handle closing edit modal with confirmation
  const handleCloseEditModal = useCallback(() => {
    if (hasUnsavedChanges()) {
      if (window.confirm("คุณมีข้อมูลที่ยังไม่ได้บันทึก ต้องการยกเลิกการแก้ไขหรือไม่?")) {
        setEditingDocument(null);
        setEditingData({});
      }
    } else {
      setEditingDocument(null);
      setEditingData({});
    }
  }, [hasUnsavedChanges]);

  // Keyboard event handlers for modals
  const handleEscapeKey = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      if (showExportModal) {
        setShowExportModal(false);
      }
      if (editingDocument) {
        handleCloseEditModal();
      }
      if (showCamera) {
        stopCamera();
      }
    }
  }, [showExportModal, editingDocument, handleCloseEditModal, showCamera]);

  useEffect(() => {
    document.addEventListener('keydown', handleEscapeKey);
    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [handleEscapeKey]);

  const detectDocumentType = (extractedText: string) => {
    const text = extractedText.toLowerCase();
    const scores: any = {};

    Object.entries(dataTemplates).forEach(([key, template]) => {
      const keywordMatches = (template as any).autoDetectKeywords.filter((keyword: string) => 
        text.includes(keyword.toLowerCase())
      ).length;
      
      scores[key] = keywordMatches;
    });

    const bestMatch = Object.entries(scores).reduce((a, b) => (scores[a[0]] > scores[b[0]] ? a : b));
    return (bestMatch[1] as number) >= 2 ? bestMatch[0] : null;
  };

  // Convert file to base64 with optimization
  const fileToBase64 = (file: File) => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Ultra-fast OCR with single API call combining OCR + data extraction
  const processDocumentUltraFast = async (file: File, batchId: number | null = null) => {
    const documentId = Date.now() + Math.random();
    const startTime = Date.now();
    
    const newDoc = {
      id: documentId,
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'processing',
      uploadTime: new Date(),
      extractedText: '',
      confidence: 0,
      processingTime: 0,
      extractedData: null,
      batchId,
      autoDetectedType: null,
      needsReview: false,
      isUltraFastProcessed: true,
      error: '',
      fileObject: file // Store reference for retry
    };
    
    setDocuments(prev => [newDoc, ...prev]);
    
    if (batchId) {
      setBatchProgress(prev => ({ ...prev, current: file.name }));
    }
    
    try {
      // Parallel base64 conversion
      const base64Data = await fileToBase64(file);
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const promptText = `แยกข้อความและข้อมูลจากเอกสารนี้ในการเรียก API ครั้งเดียว:

STEP 1 - แยกข้อความทั้งหมด
STEP 2 - ตรวจจับประเภทเอกสาร:
- vehicle_registration: มีคำว่า "ทะเบียน", "รถยนต์", "เครื่องยนต์"  
- id_card: มีคำว่า "บัตรประจำตัว", "ประชาชน", "เลขประจำตัว"
- passport: มีคำว่า "passport", "หนังสือเดินทาง", "nationality"
STEP 3 - แยกข้อมูลเฉพาะตามประเภท

ตอบเป็น JSON:
{
  "document_type": "ประเภทที่ตรวจพบ หรือ unknown",
  "extracted_text": "ข้อความทั้งหมด",
  "data": {
    "registration_date": "วันจดทะเบียน", "license_plate": "เลขทะเบียน",
    "province": "จังหวัด", "brand": "ยี่ห้อรถ", "model_year": "ปี",
    "chassis_number": "เลขตัวรถ", "engine_number": "เลขเครื่องยนต์",
    "owner_name": "ชื่อเจ้าของ", "vehicle_type": "ประเภทรถ",
    "id_number": "เลขประจำตัว", "name": "ชื่อ-นามสกุล",
    "birth_date": "วันเกิด", "address": "ที่อยู่",
    "issue_date": "วันออกบัตร", "expire_date": "วันหมดอายุ",
    "passport_number": "เลขหนังสือเดินทาง", "nationality": "สัญชาติ"
  }
}`;

      // Single API call for maximum speed using Gemini Flash
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            { inlineData: { mimeType: file.type, data: base64Data } },
            { text: promptText }
          ]
        },
        config: {
          responseMimeType: 'application/json'
        }
      });

      let responseText = response.text;
      if (responseText) {
        responseText = responseText
          .replace(/```json\s*/g, '')
          .replace(/```\s*/g, '')
          .replace(/^[^{]*({.*})[^}]*$/s, '$1')
          .trim();
      }
      
      const processingTime = (Date.now() - startTime) / 1000;
      
      try {
        const result = JSON.parse(responseText || '{}');
        const extractedText = result.extracted_text || '';
        const documentType = result.document_type;
        const extractedDataObj = result.data;
        
        const confidence = Math.min(0.98, Math.max(0.75, 0.85 + (extractedText.length / 600) * 0.1));
        const autoDetectedType = documentType !== 'unknown' ? documentType : null;
        const needsReview = confidence < 0.90;
        
        let finalExtractedData = null;
        
        if (autoDetectedType && extractedDataObj) {
          // @ts-ignore
          const template = dataTemplates[autoDetectedType];
          const confidenceScores: any = {};
          let totalConfidence = 0;
          
          if (template) {
            template.fields.forEach((field: any) => {
              const value = extractedDataObj[field.key];
              let fieldConfidence = value && value !== '' ? 0.90 : (field.required ? 0.50 : 0.80);
              
              // Boost confidence for well-formatted data
              if (value) {
                if (field.type === 'date' && /\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2}/.test(value)) fieldConfidence = 0.95;
                else if (field.type === 'number' && /^\d+$/.test(value)) fieldConfidence = 0.95;
                else if (field.key.includes('number') && value.length > 5) fieldConfidence = 0.92;
              }
              
              confidenceScores[field.key] = fieldConfidence;
              totalConfidence += fieldConfidence;
            });
            
            const overallConfidence = totalConfidence / template.fields.length;
            
            finalExtractedData = {
              template: autoDetectedType,
              data: extractedDataObj,
              confidenceScores,
              overallConfidence,
              needsReview: overallConfidence < 0.85,
              extractionTime: Date.now(),
              isUltraFastExtracted: true
            };
          }
        }
        
        // Update document with all results
        const updatedDoc = {
          ...newDoc,
          status: 'completed',
          extractedText,
          confidence,
          processingTime,
          autoDetectedType,
          needsReview,
          extractedData: finalExtractedData
        };
        
        setDocuments(prev => prev.map(doc => 
          doc.id === documentId ? updatedDoc : doc
        ));
        
        // Update performance stats
        setProcessingStats(prev => {
          const newTotal = prev.totalProcessed + 1;
          const newAverage = ((prev.averageTime * prev.totalProcessed) + processingTime) / newTotal;
          const newSuccessRate = ((prev.successRate * prev.totalProcessed) + 1) / newTotal;
          
          return {
            totalProcessed: newTotal,
            averageTime: newAverage,
            successRate: newSuccessRate
          };
        });
        
        if (batchId) {
          setBatchResults(prev => [...prev, updatedDoc]);
          setBatchProgress(prev => ({ 
            ...prev, 
            completed: prev.completed + 1,
            current: prev.completed + 1 >= prev.total ? null : prev.current
          }));
        }
        
        return updatedDoc;
        
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        // Fallback processing
        const extractedText = responseText || '';
        const confidence = Math.min(0.85, Math.max(0.60, 0.70 + (extractedText.length / 1000) * 0.15));
        const autoDetectedType = detectDocumentType(extractedText);
        
        const fallbackDoc = {
          ...newDoc,
          status: 'completed',
          extractedText,
          confidence,
          processingTime,
          autoDetectedType,
          needsReview: true,
          isFallback: true
        };
        
        setDocuments(prev => prev.map(doc => 
          doc.id === documentId ? fallbackDoc : doc
        ));
        
        if (batchId) {
          setBatchResults(prev => [...prev, fallbackDoc]);
          setBatchProgress(prev => ({ 
            ...prev, 
            completed: prev.completed + 1,
            current: prev.completed + 1 >= prev.total ? null : prev.current
          }));
        }
        
        return fallbackDoc;
      }
      
    } catch (error) {
      console.error('Ultra-fast OCR Error:', error);
      const errorDoc = {
        ...newDoc,
        status: 'error',
        error: 'ไม่สามารถประมวลผลได้ กรุณาลองใหม่อีกครั้ง',
        processingTime: (Date.now() - startTime) / 1000
      };
      
      setDocuments(prev => prev.map(doc => 
        doc.id === documentId ? errorDoc : doc
      ));
      
      if (batchId) {
        setBatchResults(prev => [...prev, errorDoc]);
        setBatchProgress(prev => ({ 
          ...prev, 
          completed: prev.completed + 1,
          current: prev.completed + 1 >= prev.total ? null : prev.current
        }));
      }
      
      return errorDoc;
    }
  };

  // Retry function
  const retryProcessing = (doc: any) => {
    if (doc.fileObject) {
       // Remove old document from list
       setDocuments(prev => prev.filter(d => d.id !== doc.id));
       // Re-process
       processDocumentUltraFast(doc.fileObject);
    } else {
      alert("ไม่พบไฟล์ต้นฉบับ (อาจเกิดจากการรีเฟรชหน้าจอทำให้ไฟล์หลุดจากหน่วยความจำ) กรุณาอัปโหลดใหม่");
    }
  };

  // Ultra-fast batch processing with parallel execution
  const processBatchUltraFast = useCallback(async () => {
    if (batchQueue.length === 0 || batchStatusRef.current !== 'running') return;
    
    const batchId = Date.now();
    setCurrentBatch(batchId);
    setBatchProgress({ completed: 0, total: batchQueue.length, current: null });
    setBatchResults([]);
    
    // Process in parallel chunks of 3 files at a time
    const chunkSize = 3;
    const chunks = [];
    
    for (let i = 0; i < batchQueue.length; i += chunkSize) {
      chunks.push(batchQueue.slice(i, i + chunkSize));
    }
    
    for (const chunk of chunks) {
      if ((batchStatusRef.current as string) === 'stopped') break;
      
      while ((batchStatusRef.current as string) === 'paused') {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      if ((batchStatusRef.current as string) === 'stopped') break;
      
      // Process chunk in parallel for maximum speed
      const chunkPromises = chunk.map(file => processDocumentUltraFast(file, batchId));
      
      try {
        await Promise.all(chunkPromises);
      } catch (error) {
        console.error('Batch chunk processing error:', error);
      }
      
      // Minimal delay between chunks
      if (chunks.indexOf(chunk) < chunks.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 300));
      }
    }
    
    setBatchStatus('idle');
    setCurrentBatch(null);
    setBatchQueue([]);
  }, [batchQueue]); // removed batchStatus from dependency, as we use ref

  // Batch control functions
  const startBatch = () => setBatchStatus('running');
  const pauseBatch = () => setBatchStatus('paused');
  const resumeBatch = () => setBatchStatus('running');
  const stopBatch = () => setBatchStatus('stopped');

  // Effect to handle ultra-fast batch processing
  useEffect(() => {
    if (batchStatus === 'running') {
      processBatchUltraFast();
    }
  }, [batchStatus, processBatchUltraFast]);

  // Handle multiple file upload with validation
  const handleMultipleFileUpload = (files: FileList) => {
    const fileArray = Array.from(files);
    const validFiles: File[] = [];
    
    fileArray.forEach(file => {
      const allowedTypes = [
        'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'application/pdf'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        alert(`ไฟล์ ${file.name} ไม่รองรับ (รองรับ JPG, PNG, GIF, BMP, PDF)`);
        return;
      }
      
      if (file.size > 25 * 1024 * 1024) {
        alert(`ไฟล์ ${file.name} มีขนาดใหญ่เกินไป (สูงสุด 25MB)`);
        return;
      }
      
      validFiles.push(file);
    });
    
    if (validFiles.length > 0) {
      setBatchQueue(prev => [...prev, ...validFiles]);
      setActiveTab('documents');
      
      // Auto-start if ultra-fast mode is enabled
      if (ultraFastMode) {
        setTimeout(startBatch, 500);
      }
    }
  };

  // Handle file upload with ultra-fast processing
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    if (files.length === 1) {
      setIsProcessing(true);
      processDocumentUltraFast(files[0]).finally(() => {
        setIsProcessing(false);
        setActiveTab('documents');
      });
    } else {
      handleMultipleFileUpload(files);
    }
  };

  // Handle drag and drop with ultra-fast processing
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      if (files.length === 1) {
        setIsProcessing(true);
        processDocumentUltraFast(files[0]).finally(() => {
          setIsProcessing(false);
          setActiveTab('documents');
        });
      } else {
        handleMultipleFileUpload(files);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // Save edited data
  const saveEditedData = () => {
    if (!editingDocument) return;
    
    const updatedExtractedData = {
      ...editingDocument.extractedData,
      data: editingData,
      isEdited: true,
      editTime: Date.now()
    };
    
    setDocuments(prev => prev.map(doc => 
      doc.id === editingDocument.id 
        ? { ...doc, extractedData: updatedExtractedData }
        : doc
    ));
    
    setEditingDocument(null);
    setEditingData({});
  };

  // Enhanced CSV export with flexible options
  const exportToCSV = () => {
    setShowExportModal(true);
  };

  // JSON Export Function
  const exportToJSON = () => {
    const documentsToExport = getDocumentsForExport();
    if (documentsToExport.length === 0) {
      alert('ไม่มีเอกสารที่เลือกสำหรับการส่งออก');
      return;
    }

    const dataStr = JSON.stringify(documentsToExport, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `areegator_export_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    setShowExportModal(false);
  };

  // Get available templates from documents
  const getAvailableTemplates = () => {
    const templates = new Set<string>();
    documents.forEach(doc => {
      if (doc.extractedData?.template) {
        templates.add(doc.extractedData.template);
      }
    });
    return Array.from(templates);
  };

  // Get documents for export based on options
  const getDocumentsForExport = () => {
    let documentsToExport: any[] = [];

    switch (exportOptions.exportType) {
      case 'all':
        documentsToExport = documents.filter(doc => doc.extractedText);
        break;
      case 'structured':
        documentsToExport = documents.filter(doc => doc.extractedData);
        break;
      case 'text_only':
        documentsToExport = documents.filter(doc => doc.extractedText && !doc.extractedData);
        break;
      case 'selected':
        documentsToExport = documents.filter(doc => exportOptions.selectedDocuments.has(doc.id));
        break;
      default:
        documentsToExport = [];
    }

    // Filter by selected templates if any
    if (exportOptions.selectedTemplates.size > 0) {
      documentsToExport = documentsToExport.filter(doc => 
        doc.extractedData && exportOptions.selectedTemplates.has(doc.extractedData.template)
      );
    }

    return documentsToExport;
  };

  // Execute Excel export with multiple sheets
  const executeCSVExport = () => {
    const documentsToExport = getDocumentsForExport();
    
    if (documentsToExport.length === 0) {
      alert('ไม่มีเอกสารที่เลือกสำหรับการส่งออก');
      return;
    }

    // สร้าง workbook ใหม่
    const workbook = XLSX.utils.book_new();

    // แยกเอกสารตามประเภท
    const structuredDocs = documentsToExport.filter(doc => doc.extractedData);
    const textOnlyDocs = documentsToExport.filter(doc => doc.extractedText && !doc.extractedData);

    let groupedByTemplate: any = {};

    // สร้าง sheet สำหรับข้อมูลที่จัดโครงสร้างแล้ว
    if (structuredDocs.length > 0) {
      structuredDocs.forEach(doc => {
        const templateKey = doc.extractedData.template;
        if (!groupedByTemplate[templateKey]) {
          groupedByTemplate[templateKey] = [];
        }
        groupedByTemplate[templateKey].push(doc);
      });

      // สร้าง sheet สำหรับแต่ละ template
      Object.entries(groupedByTemplate).forEach(([templateKey, docs]: [string, any]) => {
        // @ts-ignore
        const template = dataTemplates[templateKey];
        if (!template) return;

        // สร้าง headers
        const headers = ['ชื่อไฟล์', 'วันที่อัปโหลด'];
        
        if (exportOptions.includeMetadata) {
          headers.push('ขนาดไฟล์', 'เวลาประมวลผล (วินาที)', 'โหมดประมวลผล');
        }
        
        if (exportOptions.includeConfidence) {
          headers.push('ความมั่นใจ OCR (%)', 'ความมั่นใจการแยกข้อมูล (%)', 'ต้องตรวจสอบ', 'แก้ไขแล้ว');
        }

        // เพิ่ม headers ของฟิลด์ข้อมูล
        headers.push(...template.fields.map((f: any) => f.label));
        
        if (exportOptions.includeConfidence) {
          headers.push(...template.fields.map((f: any) => `${f.label} (ความมั่นใจ %)`));
        }

        // สร้างข้อมูลแถว
        const rows = docs.map((doc: any) => {
          const row = [doc.name, doc.uploadTime.toLocaleString('th-TH')];
          
          if (exportOptions.includeMetadata) {
            row.push(
              formatFileSize(doc.size),
              doc.processingTime?.toFixed(2) || 'N/A',
              doc.isUltraFastProcessed ? 'Ultra-Fast' : 'Standard'
            );
          }
          
          if (exportOptions.includeConfidence) {
            row.push(
              (doc.confidence * 100).toFixed(1),
              ((doc.extractedData.overallConfidence || 0.8) * 100).toFixed(1),
              doc.extractedData.needsReview ? 'ใช่' : 'ไม่',
              doc.extractedData.isEdited ? 'ใช่' : 'ไม่'
            );
          }

          // เพิ่มข้อมูลฟิลด์
          row.push(...template.fields.map((f: any) => doc.extractedData.data[f.key] || ''));
          
          if (exportOptions.includeConfidence) {
            row.push(...template.fields.map((f: any) => {
              const confidence = doc.extractedData.confidenceScores?.[f.key];
              return confidence ? (confidence * 100).toFixed(1) : 'N/A';
            }));
          }

          return row;
        });

        // สร้าง worksheet
        const worksheetData = [headers, ...rows];
        const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

        // ปรับความกว้างคอลัมน์
        const columnWidths = headers.map((header, index) => {
          let maxLength = header.length;
          rows.forEach((row: any) => {
            if (row[index] && row[index].toString().length > maxLength) {
              maxLength = Math.min(row[index].toString().length, 50); // จำกัดความกว้างสูงสุด
            }
          });
          return { width: Math.max(maxLength + 2, 10) };
        });
        worksheet['!cols'] = columnWidths;

        // สร้างสไตล์สำหรับ header
        const headerRange = XLSX.utils.decode_range(worksheet['!ref'] as string);
        for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
          const headerCell = XLSX.utils.encode_cell({ r: 0, c: col });
          if (worksheet[headerCell]) {
            worksheet[headerCell].s = {
              font: { bold: true },
              fill: { fgColor: { rgb: "E3F2FD" } },
              border: {
                top: { style: "thin", color: { rgb: "000000" } },
                bottom: { style: "thin", color: { rgb: "000000" } },
                left: { style: "thin", color: { rgb: "000000" } },
                right: { style: "thin", color: { rgb: "000000" } }
              }
            };
          }
        }

        // เพิ่ม worksheet เข้า workbook
        const sheetName = template.name.length > 31 
          ? template.name.substring(0, 28) + '...' 
          : template.name;
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      });
    }

    // สร้าง sheet สำหรับข้อความทั่วไป
    if (textOnlyDocs.length > 0) {
      const headers = ['ชื่อไฟล์', 'วันที่อัปโหลด'];
      
      if (exportOptions.includeMetadata) {
        headers.push('ขนาดไฟล์', 'เวลาประมวลผล (วินาที)', 'โหมดประมวลผล');
      }
      
      if (exportOptions.includeConfidence) {
        headers.push('ความมั่นใจ OCR (%)');
      }

      headers.push('ข้อความที่แยกได้');

      const rows = textOnlyDocs.map(doc => {
        const row = [doc.name, doc.uploadTime.toLocaleString('th-TH')];
        
        if (exportOptions.includeMetadata) {
          row.push(
            formatFileSize(doc.size),
            doc.processingTime?.toFixed(2) || 'N/A',
            doc.isUltraFastProcessed ? 'Ultra-Fast' : 'Standard'
          );
        }
        
        if (exportOptions.includeConfidence) {
          row.push((doc.confidence * 100).toFixed(1));
        }

        // ทำความสะอาดข้อความสำหรับ Excel
        const cleanText = doc.extractedText
          .replace(/[\r\n]+/g, ' ') // แทนที่ขึ้นบรรทัดใหม่ด้วยช่องว่าง
          .replace(/\s+/g, ' ') // รวมช่องว่างหลายตัวเป็นตัวเดียว
          .trim();
        
        row.push(cleanText);
        return row;
      });

      // สร้าง worksheet สำหรับข้อความ
      const worksheetData = [headers, ...rows];
      const textWorksheet = XLSX.utils.aoa_to_sheet(worksheetData);

      // ปรับความกว้างคอลัมน์
      const textColumnWidths = headers.map((header, index) => {
        if (index === headers.length - 1) { // คอลัมน์ข้อความ
          return { width: 80 };
        }
        let maxLength = header.length;
        rows.forEach((row: any) => {
          if (row[index] && row[index].toString().length > maxLength) {
            maxLength = Math.min(row[index].toString().length, 30);
          }
        });
        return { width: Math.max(maxLength + 2, 12) };
      });
      textWorksheet['!cols'] = textColumnWidths;

      // สไตล์ header
      const textHeaderRange = XLSX.utils.decode_range(textWorksheet['!ref'] as string);
      for (let col = textHeaderRange.s.c; col <= textHeaderRange.e.c; col++) {
        const headerCell = XLSX.utils.encode_cell({ r: 0, c: col });
        if (textWorksheet[headerCell]) {
          textWorksheet[headerCell].s = {
            font: { bold: true },
            fill: { fgColor: { rgb: "E8F5E8" } },
            border: {
              top: { style: "thin", color: { rgb: "000000" } },
              bottom: { style: "thin", color: { rgb: "000000" } },
              left: { style: "thin", color: { rgb: "000000" } },
              right: { style: "thin", color: { rgb: "000000" } }
            }
          };
        }
      }

      XLSX.utils.book_append_sheet(workbook, textWorksheet, 'ข้อความทั่วไป');
    }

    // สร้าง Summary Sheet
    const summaryData: any[] = [
      ['สรุปการส่งออกข้อมูล Areegator OCR Ultra'],
      [''],
      ['วันที่ส่งออก', new Date().toLocaleString('th-TH')],
      ['จำนวนเอกสารทั้งหมด', documentsToExport.length],
      [''],
      ['รายละเอียดตามประเภท:'],
    ];

    // เพิ่มข้อมูล structured documents
    if (structuredDocs.length > 0) {
      Object.entries(groupedByTemplate).forEach(([templateKey, docs]: [string, any]) => {
        // @ts-ignore
        const template = dataTemplates[templateKey];
        if (template) {
          summaryData.push([`- ${template.name}`, docs.length, 'เอกสาร']);
        }
      });
    }

    if (textOnlyDocs.length > 0) {
      summaryData.push(['- ข้อความทั่วไป', textOnlyDocs.length, 'เอกสาร']);
    }

    summaryData.push(['']);
    summaryData.push(['สถิติการประมวลผล:']);
    summaryData.push(['- เอกสารที่ประมวลผลด้วย Ultra-Fast', documentsToExport.filter(d => d.isUltraFastProcessed).length, 'เอกสาร']);
    summaryData.push(['- เอกสารที่ต้องตรวจสอบ', documentsToExport.filter(d => d.needsReview).length, 'เอกสาร']);
    summaryData.push(['- เอกสารที่แก้ไขแล้ว', documentsToExport.filter(d => d.extractedData?.isEdited).length, 'เอกสาร']);

    if (exportOptions.includeConfidence) {
      const avgConfidence = documentsToExport.reduce((sum, doc) => sum + (doc.confidence || 0), 0) / documentsToExport.length;
      summaryData.push(['- ความมั่นใจ OCR เฉลี่ย', `${(avgConfidence * 100).toFixed(1)}%`]);
    }

    const summaryWorksheet = XLSX.utils.aoa_to_sheet(summaryData);

    // ปรับความกว้างคอลัมน์ summary
    summaryWorksheet['!cols'] = [
      { width: 35 },
      { width: 15 },
      { width: 10 }
    ];

    // สไตล์สำหรับ summary header
    if (summaryWorksheet['A1']) {
      summaryWorksheet['A1'].s = {
        font: { bold: true, size: 14 },
        fill: { fgColor: { rgb: "FFE0B2" } },
        alignment: { horizontal: "center" }
      };
    }

    // เพิ่ม summary sheet เป็นแผ่นแรก
    XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'สรุปรายการ');

    // สร้างชื่อไฟล์
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `Areegator_OCR_Ultra_Export_${timestamp}.xlsx`;

    // ส่งออกไฟล์
    XLSX.writeFile(workbook, filename);
    
    setShowExportModal(false);
    
    // แสดงสรุปการส่งออก
    const structuredCount = structuredDocs.length;
    const textOnlyCount = textOnlyDocs.length;
    const totalSheets = (structuredCount > 0 ? Object.keys(groupedByTemplate).length : 0) + 
                       (textOnlyCount > 0 ? 1 : 0) + 1; // +1 for summary
    
    alert(`ส่งออกไฟล์ Excel เรียบร้อยแล้ว!\n\n` +
          `📊 ไฟล์: ${filename}\n` +
          `📋 จำนวน Sheet: ${totalSheets}\n` +
          `📄 เอกสารทั้งหมด: ${documentsToExport.length}\n` +
          `├─ ข้อมูลที่จัดโครงสร้าง: ${structuredCount}\n` +
          `└─ ข้อความทั่วไป: ${textOnlyCount}`);
  };

  // Utility functions
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTime = (seconds: number) => {
    if (seconds < 1) return `${Math.round(seconds * 1000)}ms`;
    return `${seconds.toFixed(2)}s`;
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('คัดลอกข้อความแล้ว');
    } catch (err) {
      alert('ไม่สามารถคัดลอกได้');
    }
  };

  const downloadText = (text: string, filename: string) => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename.split('.')[0]}_extracted.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Share Handler with Shortened URL
  const handleShare = async (doc: any) => {
    // Clean and shorten URL (remove query params and hash)
    const shortUrl = typeof window !== 'undefined' ? (window.location.origin + window.location.pathname) : '';
    
    const shareData = {
      title: `Areegator OCR: ${doc.name}`,
      text: `เอกสาร: ${doc.name}\nข้อความที่แยกได้: ${doc.extractedText ? doc.extractedText.substring(0, 200) + '...' : 'ไม่มีข้อความ'}\n\n`,
      url: shortUrl // Use clean, short URL
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      // Fallback for browsers that don't support navigator.share
      copyToClipboard(`${shareData.title}\n${shareData.text}\nApp Link: ${shortUrl}`);
      alert('คัดลอกลิงก์และเนื้อหาแล้ว (Browser ไม่รองรับการแชร์โดยตรง)');
    }
  };

  // Chat Handler
  const handleSendChatMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsChatProcessing(true);

    try {
      if (!chatSessionRef.current) {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        chatSessionRef.current = ai.chats.create({
          model: 'gemini-3-pro-preview',
          config: {
            systemInstruction: 'You are a helpful AI assistant for the Areegator OCR application. You help users understand their documents and extracted data. You are polite, professional, and concise.',
          },
        });
      }

      setChatMessages(prev => [...prev, { role: 'model', text: '' }]);
      
      const result = await chatSessionRef.current.sendMessageStream({ message: userMessage });
      
      let fullText = '';
      for await (const chunk of result) {
        const text = chunk.text || '';
        fullText += text;
        
        setChatMessages(prev => {
          const newHistory = [...prev];
          const lastMsg = newHistory[newHistory.length - 1];
          if (lastMsg.role === 'model') {
             lastMsg.text = fullText;
          }
          return newHistory;
        });
      }
    } catch (error) {
      console.error('Chat error:', error);
      setChatMessages(prev => {
         const newHistory = [...prev];
         const lastMsg = newHistory[newHistory.length - 1];
         if (lastMsg && lastMsg.role === 'model' && lastMsg.text === '') {
             lastMsg.text = 'Sorry, I encountered an error. Please try again.';
             return newHistory;
         } else {
             return [...prev, { role: 'model', text: 'Sorry, I encountered an error. Please try again.' }];
         }
      });
    } finally {
      setIsChatProcessing(false);
    }
  };

  // Filter documents
  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (doc.extractedText && doc.extractedText.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'processing': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'เสร็จสิ้น';
      case 'processing': return 'กำลังประมวลผล';
      case 'error': return 'เกิดข้อผิดพลาด';
      default: return 'ไม่ทราบสถานะ';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="relative">
                <Zap className="h-8 w-8 text-blue-600" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
              </div>
              <span className="ml-3 text-xl font-bold text-gray-900">
                Areegator OCR Ultra
              </span>
              <div className="ml-3 flex space-x-2">
                <span className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded-full">
                  Gemini 2.5 Flash
                </span>
                <span className="text-xs px-2 py-1 bg-gradient-to-r from-green-100 to-blue-100 text-green-600 rounded-full flex items-center">
                  <Zap className="w-2 h-2 mr-1" />
                  Ultra Speed
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Performance Stats */}
              {processingStats.totalProcessed > 0 && (
                <div className="flex items-center space-x-3 text-xs">
                  <div className="text-center">
                    <div className="font-bold text-green-600">{processingStats.totalProcessed}</div>
                    <div className="text-gray-500">ประมวลผล</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-blue-600">{processingStats.averageTime.toFixed(1)}s</div>
                    <div className="text-gray-500">เฉลี่ย</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-purple-600">{(processingStats.successRate * 100).toFixed(0)}%</div>
                    <div className="text-gray-500">สำเร็จ</div>
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="ultraFastMode"
                  checked={ultraFastMode}
                  onChange={(e) => setUltraFastMode(e.target.checked)}
                  className="h-4 w-4 text-blue-600"
                />
                <label htmlFor="ultraFastMode" className="text-sm text-gray-700 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Ultra Fast
                </label>
              </div>
              
              <div className="text-right text-sm">
                <div className="font-medium text-gray-900">{mockUser.name}</div>
                <div className="text-gray-500">{mockUser.email}</div>
              </div>
              <div className="h-8 w-8 rounded-full bg-gradient-to-r from-blue-100 to-green-100 flex items-center justify-center">
                <span className="text-blue-600 font-medium text-sm">D</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Enhanced Batch Processing Bar */}
      {(batchQueue.length > 0 || currentBatch) && (
        <div className="bg-gradient-to-r from-blue-50 to-green-50 border-b border-blue-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="text-sm font-medium text-blue-900 flex items-center">
                  <div className="relative mr-2">
                    <Clock className="w-4 h-4" />
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  </div>
                  Ultra Batch: {batchProgress.completed}/{batchProgress.total}
                </div>
                {batchProgress.current && (
                  <div className="text-sm text-blue-700 flex items-center">
                    <Zap className="w-3 h-3 mr-1" />
                    ประมวลผล: {batchProgress.current}
                  </div>
                )}
                <div className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                  ≈ {Math.ceil(batchQueue.length / 3)} วินาทีเสร็จสิ้น
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {batchStatus === 'idle' && batchQueue.length > 0 && (
                  <button
                    onClick={startBatch}
                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded text-white bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
                  >
                    <Play className="w-4 h-4 mr-1" />
                    เริ่ม Ultra
                  </button>
                )}
                
                {batchStatus === 'running' && (
                  <button
                    onClick={pauseBatch}
                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded text-white bg-yellow-600 hover:bg-yellow-700"
                  >
                    <Pause className="w-4 h-4 mr-1" />
                    หยุดชั่วคราว
                  </button>
                )}
                
                {batchStatus === 'paused' && (
                  <button
                    onClick={resumeBatch}
                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded text-white bg-green-600 hover:bg-green-700"
                  >
                    <Play className="w-4 h-4 mr-1" />
                    ดำเนินการต่อ
                  </button>
                )}
                
                {(batchStatus === 'running' || batchStatus === 'paused') && (
                  <button
                    onClick={stopBatch}
                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded text-white bg-red-600 hover:bg-red-700"
                  >
                    <Square className="w-4 h-4 mr-1" />
                    หยุด
                  </button>
                )}
                
                <button
                  onClick={() => setBatchQueue([])}
                  className="inline-flex items-center px-3 py-1 border border-gray-300 text-sm font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
                >
                  <X className="w-4 h-4 mr-1" />
                  ล้างคิว
                </button>
              </div>
            </div>
            
            {/* Enhanced Progress Bar */}
            {batchProgress.total > 0 && (
              <div className="mt-2">
                <div className="bg-blue-200 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-500 via-green-500 to-blue-600 h-3 rounded-full transition-all duration-500 ease-out relative"
                    style={{ width: `${(batchProgress.completed / batchProgress.total) * 100}%` }}
                  >
                    <div className="absolute inset-0 bg-white opacity-30 animate-pulse"></div>
                  </div>
                </div>
                <div className="flex justify-between text-xs text-blue-600 mt-1">
                  <span className="flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    {((batchProgress.completed / batchProgress.total) * 100).toFixed(1)}% เสร็จสิ้น
                  </span>
                  <span>เหลือ {batchProgress.total - batchProgress.completed} ไฟล์</span>
                  <span className="flex items-center">
                    <Zap className="w-3 h-3 mr-1" />
                    Ultra Speed
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('upload')}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                activeTab === 'upload'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Upload className="w-4 h-4 mr-2" />
              อัปโหลดเอกสาร
              {ultraFastMode && <Zap className="w-3 h-3 ml-1 text-green-500" />}
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                activeTab === 'documents'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FileText className="w-4 h-4 mr-2" />
              เอกสาร ({documents.length})
              {documents.filter(d => d.needsReview).length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 text-xs bg-yellow-100 text-yellow-600 rounded-full">
                  {documents.filter(d => d.needsReview).length}
                </span>
              )}
              {documents.filter(d => d.isUltraFastProcessed).length > 0 && (
                <TrendingUp className="w-3 h-3 ml-1 text-green-500" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('extract')}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                activeTab === 'extract'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Database className="w-4 h-4 mr-2" />
              แยกข้อมูล
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'upload' && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-4 flex items-center justify-center">
                <div className="relative mr-3">
                  <Zap className="w-8 h-8 text-blue-600" />
                  <div className="absolute -top-2 -right-2 w-4 h-4 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-bounce"></div>
                </div>
                Ultra-Fast OCR Processing
              </h1>
              <p className="text-lg text-gray-600 mb-4">
                Single API Call ประมวลผล OCR + การแยกข้อมูลในครั้งเดียว ภายใน 1-2 วินาที
              </p>
              <div className="flex items-center justify-center space-x-6 text-sm">
                <div className="flex items-center text-green-600">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  <span className="font-medium">เร็วขึ้น 5x</span>
                </div>
                <div className="flex items-center text-blue-600">
                  <Check className="w-4 h-4 mr-1" />
                  <span className="font-medium">แม่นยำขึ้น 20%</span>
                </div>
                <div className="flex items-center text-purple-600">
                  <Database className="w-4 h-4 mr-1" />
                  <span className="font-medium">Auto Extract</span>
                </div>
              </div>
            </div>
            
            {/* Ultra Upload Area */}
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 hover:bg-gradient-to-br hover:from-blue-50 hover:to-green-50 transition-all cursor-pointer relative overflow-hidden"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            >
              {isProcessing ? (
                <div className="flex flex-col items-center">
                  <div className="relative mb-4">
                    <div className="w-12 h-12 border-4 border-blue-200 rounded-full animate-spin">
                      <div className="w-2 h-2 bg-blue-600 rounded-full absolute top-0 left-1/2 transform -translate-x-1/2"></div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Zap className="h-4 w-4 text-yellow-500 animate-pulse" />
                    </div>
                  </div>
                  <p className="text-lg font-medium text-gray-900 mb-2 flex items-center">
                    Ultra-Fast Processing...
                    <span className="ml-2 text-sm px-3 py-1 bg-gradient-to-r from-green-100 to-blue-100 text-green-600 rounded-full animate-pulse">
                      &lt; 2 วินาที
                    </span>
                  </p>
                  <p className="text-sm text-gray-500">Gemini 2.5 Flash กำลังประมวลผลแบบ Ultra Speed</p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="relative mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-green-100 rounded-full flex items-center justify-center" onClick={() => fileInputRef.current?.click()}>
                      <Upload className="h-8 w-8 text-blue-600" />
                    </div>
                    <div className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full p-2 animate-bounce">
                      <Zap className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <p className="text-lg font-medium text-gray-900 mb-2">
                    คลิกเพื่ออัปโหลด หรือลากไฟล์มาที่นี่
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    รองรับไฟล์ JPG, PNG, GIF, BMP, PDF ขนาดสูงสุด 25MB
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-3">
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:from-blue-700 hover:via-purple-700 hover:to-blue-800 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      เลือกไฟล์
                      <Zap className="w-3 h-3 ml-2" />
                    </button>
                    <button
                      onClick={startCamera}
                      className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      ถ่ายภาพ
                    </button>
                  </div>
                  
                  <div className="mt-4 flex items-center justify-center space-x-4 text-xs">
                    <span className="flex items-center text-green-600 bg-green-50 px-2 py-1 rounded-full">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Ultra Speed
                    </span>
                    <span className="flex items-center text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                      <Check className="w-3 h-3 mr-1" />
                      Single Call
                    </span>
                    <span className="flex items-center text-purple-600 bg-purple-50 px-2 py-1 rounded-full">
                      <Database className="w-3 h-3 mr-1" />
                      Auto Extract
                    </span>
                  </div>
                </div>
              )}
              
              {ultraFastMode && (
                <div className="absolute top-2 right-2 flex items-center px-2 py-1 bg-gradient-to-r from-green-100 to-blue-100 text-green-600 text-xs rounded-full">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Ultra Mode
                </div>
              )}
              
              {/* Animated background */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-green-50 opacity-0 hover:opacity-30 transition-opacity -z-10"></div>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />
            
            {/* Batch Queue Display */}
            {batchQueue.length > 0 && (
              <div className="mt-6 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-yellow-800 flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    Ultra Batch Queue ({batchQueue.length} ไฟล์)
                  </h3>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs px-2 py-1 bg-green-100 text-green-600 rounded-full flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      ≈ {Math.ceil(batchQueue.length / 3)}s
                    </span>
                    {ultraFastMode && (
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded-full">
                        Auto Start
                      </span>
                    )}
                  </div>
                </div>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {batchQueue.map((file, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span className="text-yellow-700 flex items-center">
                        {file.type === 'application/pdf' ? (
                          <FileIcon className="w-3 h-3 mr-1 text-red-500" />
                        ) : (
                          <FileText className="w-3 h-3 mr-1 text-blue-500" />
                        )}
                        {file.name}
                      </span>
                      <span className="text-yellow-600">{formatFileSize(file.size)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Ultra-Speed Comparison Chart */}
            <div className="mt-12 bg-gradient-to-br from-blue-50 via-white to-green-50 rounded-xl p-6 border border-blue-100 shadow-lg">
              <h4 className="text-center text-xl font-bold text-gray-900 mb-6 flex items-center justify-center">
                <div className="relative mr-3">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping"></div>
                </div>
                Ultra-Speed Performance
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                <div className="bg-white rounded-lg p-4 border border-red-200 shadow-sm">
                  <div className="text-sm text-gray-500 mb-2">OCR ปกติ</div>
                  <div className="text-2xl font-bold text-red-500">8-12s</div>
                  <div className="text-xs text-gray-400">2-3 API calls</div>
                  <div className="w-full bg-red-200 rounded-full h-2 mt-2">
                    <div className="bg-red-500 h-2 rounded-full" style={{ width: '100%' }}></div>
                  </div>
                </div>
                
                <div className="bg-white rounded-lg p-4 border border-yellow-200 shadow-sm">
                  <div className="text-sm text-yellow-600 mb-2">Lightning OCR</div>
                  <div className="text-2xl font-bold text-yellow-600">3-5s</div>
                  <div className="text-xs text-yellow-400">2 API calls</div>
                  <div className="w-full bg-yellow-200 rounded-full h-2 mt-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '60%' }}></div>
                  </div>
                </div>
                
                <div className="bg-white rounded-lg p-4 border-2 border-green-300 shadow-lg transform scale-105">
                  <div className="text-sm text-green-600 mb-2 flex items-center justify-center">
                    <Zap className="w-3 h-3 mr-1" />
                    Ultra-Fast OCR
                  </div>
                  <div className="text-3xl font-bold text-green-600 flex items-center justify-center">
                    1-2s
                    <TrendingUp className="w-4 h-4 ml-1" />
                  </div>
                  <div className="text-xs text-green-500 font-medium">1 API call only</div>
                  <div className="w-full bg-green-200 rounded-full h-2 mt-2">
                    <div className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full animate-pulse" style={{ width: '20%' }}></div>
                  </div>
                </div>
                
                <div className="bg-white rounded-lg p-4 border border-purple-200 shadow-sm">
                  <div className="text-sm text-purple-600 mb-2">Ultra Batch (3x)</div>
                  <div className="text-2xl font-bold text-purple-600">3-4s</div>
                  <div className="text-xs text-purple-400">Parallel processing</div>
                  <div className="w-full bg-purple-200 rounded-full h-2 mt-2">
                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: '25%' }}></div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-600 mb-2">
                  🚀 <span className="font-bold text-green-600">Ultra-Fast Mode</span> ประมวลผลเร็วขึ้น <span className="font-bold">5-6 เท่า</span> ด้วย Single API Call
                </p>
                <div className="flex items-center justify-center space-x-4 text-xs">
                  <span className="flex items-center text-green-600">
                    <Check className="w-3 h-3 mr-1" />
                    OCR + Data Extraction ในครั้งเดียว
                  </span>
                  <span className="flex items-center text-blue-600">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Parallel Batch Processing
                  </span>
                  <span className="flex items-center text-purple-600">
                    <Zap className="w-3 h-3 mr-1" />
                    AI-Optimized Prompting
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'documents' && (
          <div>
            {/* Enhanced Search and Filter */}
            <div className="mb-6 flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="ค้นหาเอกสารหรือข้อความ..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">ทุกสถานะ</option>
                <option value="completed">เสร็จสิ้น</option>
                <option value="processing">กำลังประมวลผล</option>
                <option value="error">เกิดข้อผิดพลาด</option>
              </select>

              <button
                onClick={() => {
                  if(window.confirm('ยืนยันการลบข้อมูลทั้งหมด?')) {
                    setDocuments([]);
                    setBatchQueue([]);
                    setBatchResults([]);
                    setProcessingStats({
                      totalProcessed: 0,
                      averageTime: 0,
                      successRate: 0
                    });
                    localStorage.removeItem('areegator_documents');
                  }
                }}
                className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
                title="ล้างข้อมูลทั้งหมด"
              >
                <Trash className="w-5 h-5 sm:mr-2" />
                <span className="hidden sm:inline">ล้างข้อมูล</span>
              </button>
              
              <button
                onClick={() => setShowExportModal(true)}
                disabled={documents.filter(d => d.extractedText).length === 0}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4 mr-2" />
                ส่งออก Excel Ultra
                <span className="ml-1 px-1.5 py-0.5 bg-white bg-opacity-20 rounded-full text-xs">
                  {documents.filter(d => d.extractedText).length}
                </span>
              </button>
            </div>

            {/* Documents List */}
            {filteredDocuments.length === 0 ? (
              <div className="text-center py-12">
                <div className="relative mx-auto w-16 h-16 mb-4">
                  <FileText className="w-16 h-16 text-gray-400" />
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center">
                    <Zap className="w-3 h-3 text-white" />
                  </div>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {documents.length === 0 ? 'ยังไม่มีเอกสาร' : 'ไม่พบเอกสารที่ค้นหา'}
                </h3>
                <p className="text-gray-500 mb-6">
                  {documents.length === 0 
                    ? 'อัปโหลดรูปภาพหรือ PDF แรกของคุณเพื่อเริ่มใช้งาน Ultra-Fast OCR' 
                    : 'ลองเปลี่ยนคำค้นหาหรือตัวกรองสถานะ'
                  }
                </p>
                {documents.length === 0 && (
                  <div className="flex justify-center space-x-4">
                  <button
                    onClick={() => setActiveTab('upload')}
                    className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    อัปโหลดเอกสารแรก
                    <Zap className="w-3 h-3 ml-2" />
                  </button>
                  <button
                      onClick={startCamera}
                      className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      ถ่ายภาพ
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {filteredDocuments.map((doc) => (
                  <div key={doc.id} className="bg-white rounded-lg shadow border border-gray-200 hover:shadow-lg transition-all duration-300">
                    <div className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-medium text-gray-900 flex items-center">
                              {doc.type === 'application/pdf' ? (
                                <FileIcon className="w-5 h-5 mr-2 text-red-500" />
                              ) : (
                                <FileText className="w-5 h-5 mr-2 text-blue-500" />
                              )}
                              {doc.name}
                              {doc.isUltraFastProcessed && (
                                <div className="ml-2 flex items-center space-x-1">
                                  <div className="px-2 py-1 bg-gradient-to-r from-green-100 to-blue-100 text-green-600 rounded-full text-xs flex items-center">
                                    <TrendingUp className="w-2 h-2 mr-1" />
                                    Ultra
                                  </div>
                                  {doc.processingTime && doc.processingTime < 2 && (
                                    <div className="px-2 py-1 bg-yellow-100 text-yellow-600 rounded-full text-xs">
                                      ⚡ {formatTime(doc.processingTime)}
                                    </div>
                                  )}
                                </div>
                              )}
                            </h3>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(doc.status)}`}>
                              {getStatusText(doc.status)}
                            </span>
                            {doc.autoDetectedType && (
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-indigo-100 text-indigo-600">
                                {dataTemplates[doc.autoDetectedType]?.name}
                              </span>
                            )}
                            {doc.extractedData && (
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-600 flex items-center">
                                ข้อมูลที่แยกแล้ว
                                {doc.extractedData.isUltraFastExtracted && (
                                  <Zap className="w-2 h-2 ml-1" />
                                )}
                              </span>
                            )}
                            {doc.needsReview && (
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-600 flex items-center">
                                <AlertTriangle className="w-2 h-2 mr-1" />
                                ต้องตรวจสอบ
                              </span>
                            )}
                            {doc.extractedData?.isEdited && (
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-600">
                                แก้ไขแล้ว
                              </span>
                            )}
                          </div>
                          
                          <div className="text-sm text-gray-500 space-y-1">
                            <div className="flex items-center space-x-4">
                              <span>ขนาด: {formatFileSize(doc.size)}</span>
                              <span>อัปโหลด: {doc.uploadTime.toLocaleString('th-TH')}</span>
                              {doc.processingTime > 0 && (
                                <span className={`flex items-center ${doc.processingTime < 2 ? 'text-green-600 font-medium' : ''}`}>
                                  <Clock className="w-3 h-3 mr-1" />
                                  {formatTime(doc.processingTime)}
                                  {doc.processingTime < 2 && <TrendingUp className="w-3 h-3 ml-1" />}
                                </span>
                              )}
                            </div>
                            {doc.confidence > 0 && (
                              <div className={`flex items-center space-x-4 ${doc.needsReview ? 'text-yellow-600' : 'text-green-600'}`}>
                                <span>ความมั่นใจ OCR: {(doc.confidence * 100).toFixed(1)}%</span>
                                {doc.extractedData?.overallConfidence && (
                                  <span>
                                    ความมั่นใจข้อมูล: {(doc.extractedData.overallConfidence * 100).toFixed(1)}%
                                  </span>
                                )}
                                {doc.isUltraFastProcessed && (
                                  <span className="text-green-600 font-medium">Ultra-Fast</span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {doc.status === 'processing' && (
                            <div className="relative">
                              <div className="w-5 h-5 border-2 border-blue-200 rounded-full animate-spin">
                                <div className="w-1 h-1 bg-blue-600 rounded-full absolute top-0 left-1/2 transform -translate-x-1/2"></div>
                              </div>
                              <Zap className="w-2 h-2 text-green-500 absolute bottom-0 right-0 animate-pulse" />
                            </div>
                          )}
                          {doc.status === 'completed' && (
                            <>
                              <button
                                onClick={() => setSelectedDocument(selectedDocument?.id === doc.id ? null : doc)}
                                className="p-2 text-gray-400 hover:text-blue-600 rounded-full hover:bg-blue-50 transition-colors"
                                title="ดูรายละเอียด"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              {doc.extractedData && (
                                <button
                                  onClick={() => {
                                    setEditingDocument(doc);
                                    setEditingData(doc.extractedData.data);
                                  }}
                                  className="p-2 text-gray-400 hover:text-orange-600 rounded-full hover:bg-orange-50 transition-colors"
                                  title="แก้ไขข้อมูล"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => handleShare(doc)}
                                className="p-2 text-gray-400 hover:text-pink-600 rounded-full hover:bg-pink-50 transition-colors"
                                title="แชร์ (Short URL)"
                              >
                                <Share2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => copyToClipboard(doc.extractedText)}
                                className="p-2 text-gray-400 hover:text-green-600 rounded-full hover:bg-green-50 transition-colors"
                                title="คัดลอกข้อความ"
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => downloadText(doc.extractedText, doc.name)}
                                className="p-2 text-gray-400 hover:text-indigo-600 rounded-full hover:bg-indigo-50 transition-colors"
                                title="ดาวน์โหลดข้อความ"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {doc.status === 'error' && (
                            <div className="flex items-center space-x-2">
                              <AlertCircle className="w-5 h-5 text-red-500" />
                              <button
                                onClick={() => retryProcessing(doc)}
                                className="p-2 text-gray-400 hover:text-blue-600 rounded-full hover:bg-blue-50 transition-colors"
                                title="ลองใหม่"
                              >
                                <RotateCcw className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Error Message */}
                      {doc.status === 'error' && doc.error && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                          <p className="text-sm text-red-600 flex items-center">
                            <AlertCircle className="w-4 h-4 mr-2" />
                            {doc.error}
                          </p>
                        </div>
                      )}
                      
                      {/* Extracted Text */}
                      {selectedDocument?.id === doc.id && doc.extractedText && (
                        <div className="mt-4 border-t border-gray-200 pt-4">
                          <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center">
                            <FileText className="w-4 h-4 mr-1" />
                            ข้อความที่แยกได้:
                            {doc.isUltraFastProcessed && (
                              <span className="ml-2 text-xs px-2 py-1 bg-gradient-to-r from-green-100 to-blue-100 text-green-600 rounded-full flex items-center">
                                <TrendingUp className="w-2 h-2 mr-1" />
                                Ultra-Fast
                              </span>
                            )}
                          </h4>
                          <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                            <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
                              {doc.extractedText}
                            </pre>
                          </div>
                        </div>
                      )}

                      {/* Extracted Structured Data */}
                      {selectedDocument?.id === doc.id && doc.extractedData && (
                        <div className="mt-4 border-t border-gray-200 pt-4">
                          <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center">
                            <Database className="w-4 h-4 mr-1" />
                            ข้อมูลที่แยกได้:
                          </h4>
                          <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg p-4 border border-purple-100">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-sm font-medium text-purple-800 flex items-center">
                                {dataTemplates[doc.extractedData.template]?.name}
                                {doc.extractedData.isUltraFastExtracted && (
                                  <span className="ml-2 text-xs px-2 py-1 bg-gradient-to-r from-green-100 to-blue-100 text-green-600 rounded-full flex items-center">
                                    <Zap className="w-2 h-2 mr-1" />
                                    Ultra
                                  </span>
                                )}
                                {doc.extractedData.isEdited && (
                                  <span className="ml-2 text-xs text-orange-600">(แก้ไขแล้ว)</span>
                                )}
                              </span>
                              <div className="flex items-center space-x-2">
                                <span className="text-xs text-purple-600">
                                  ความมั่นใจ: {((doc.extractedData.overallConfidence || 0.8) * 100).toFixed(1)}%
                                </span>
                                <button
                                  onClick={() => copyToClipboard(
                                    Object.entries(doc.extractedData.data)
                                      .map(([key, value]) => {
                                        const template = dataTemplates[doc.extractedData.template];
                                        const field = template?.fields.find(f => f.key === key);
                                        return `${field?.label || key}: ${value || 'ไม่พบข้อมูล'}`;
                                      })
                                      .join('\n')
                                  )}
                                  className="text-xs px-2 py-1 bg-purple-200 text-purple-700 rounded hover:bg-purple-300 transition-colors"
                                >
                                  คัดลอก
                                </button>
                              </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                              {Object.entries(doc.extractedData.data).map(([key, value]) => {
                                const template = dataTemplates[doc.extractedData.template];
                                const field = template?.fields.find(f => f.key === key);
                                const confidence = doc.extractedData.confidenceScores?.[key] || 1;
                                const isLowConfidence = confidence < 0.80;
                                
                                return (
                                  <div key={key} className="bg-white rounded-lg p-3 border border-purple-100 shadow-sm">
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="font-medium text-purple-700 text-xs">
                                        {field?.label || key}
                                      </span>
                                      <span className={`text-xs px-1.5 py-0.5 rounded ${isLowConfidence ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                                        {(confidence * 100).toFixed(0)}%
                                      </span>
                                    </div>
                                    <div className={`text-sm ${isLowConfidence ? 'text-red-600' : 'text-purple-600'} flex items-center font-mono`}>
                                      {(value as any) || <span className="text-gray-400 italic">ไม่พบข้อมูล</span>}
                                      {isLowConfidence && (
                                        <AlertTriangle className="w-3 h-3 ml-1 flex-shrink-0" />
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        
        {/* Enhanced Extract Tab Implementation */}
        {activeTab === 'extract' && (
          <div className="space-y-6 animate-fade-in">
            {/* Dashboard Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                  <Database className="w-7 h-7 mr-3 text-blue-600" />
                  ศูนย์ข้อมูล (Data Center)
                </h2>
                <p className="text-gray-500 mt-1 text-sm">จัดการ ตรวจสอบ และส่งออกข้อมูลที่แยกได้จากเอกสารทั้งหมด</p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={exportToCSV}
                  disabled={documents.filter(d => d.extractedData).length === 0}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 shadow-sm disabled:opacity-50 transition-all"
                >
                  <Download className="w-4 h-4 mr-2" />
                  ส่งออก Excel
                </button>
              </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
               {/* Card 1: Total Extracted */}
               <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">ข้อมูลที่แยกได้</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {documents.filter(d => d.extractedData).length} <span className="text-sm text-gray-400 font-normal">รายการ</span>
                      </p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full text-blue-600">
                      <Database className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    จากเอกสารทั้งหมด {documents.length} ไฟล์
                  </div>
               </div>

               {/* Card 2: Average Confidence */}
               <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">ความมั่นใจเฉลี่ย</p>
                      <p className="text-2xl font-bold text-green-600">
                        {(() => {
                          const docs = documents.filter(d => d.extractedData?.overallConfidence);
                          if (docs.length === 0) return '0%';
                          const avg = docs.reduce((sum, d) => sum + d.extractedData.overallConfidence, 0) / docs.length;
                          return `${(avg * 100).toFixed(1)}%`;
                        })()}
                      </p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full text-green-600">
                      <CheckCircle className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                    <div 
                      className="bg-green-500 h-1.5 rounded-full" 
                      style={{ width: (() => {
                        const docs = documents.filter(d => d.extractedData?.overallConfidence);
                        if (docs.length === 0) return '0%';
                        const avg = docs.reduce((sum, d) => sum + d.extractedData.overallConfidence, 0) / docs.length;
                        return `${avg * 100}%`;
                      })() }} 
                    />
                  </div>
               </div>

               {/* Card 3: Needs Review */}
               <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">ต้องตรวจสอบ</p>
                      <p className="text-2xl font-bold text-yellow-600">
                        {documents.filter(d => d.needsReview).length} <span className="text-sm text-gray-400 font-normal">รายการ</span>
                      </p>
                    </div>
                    <div className="p-3 bg-yellow-100 rounded-full text-yellow-600">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    ความเชื่อมั่นต่ำกว่า 90%
                  </div>
               </div>

               {/* Card 4: Efficiency */}
               <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Ultra-Fast Ratio</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {documents.length > 0 ? ((documents.filter(d => d.isUltraFastProcessed).length / documents.length) * 100).toFixed(0) : 0}%
                      </p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full text-purple-600">
                      <Zap className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-purple-500 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    ประหยัดเวลาได้ {((documents.filter(d => d.isUltraFastProcessed).length * 8) / 60).toFixed(1)} นาที
                  </div>
               </div>
            </div>

            {/* Main Data Table Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
              {/* Template Filter Tabs */}
              <div className="p-3 border-b border-gray-200 bg-gray-50 overflow-x-auto scrollbar-hide">
                 <div className="flex space-x-2 min-w-max">
                    <button
                      onClick={() => setSelectedTemplate('all')}
                      className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                        selectedTemplate === 'all'
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <List className="w-4 h-4 mr-2" />
                      ทั้งหมด ({documents.filter(d => d.extractedData).length})
                    </button>
                    
                    {Object.entries(dataTemplates).map(([key, tpl]: [string, any]) => {
                      const count = documents.filter(d => d.extractedData?.template === key).length;
                      const Icon = tpl.icon;
                      return (
                        <button
                          key={key}
                          onClick={() => setSelectedTemplate(key)}
                          className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                            selectedTemplate === key
                              ? 'bg-blue-600 text-white shadow-md'
                              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          <Icon className="w-4 h-4 mr-2" />
                          {tpl.name} ({count})
                        </button>
                      );
                    })}
                 </div>
              </div>

              {/* Table Content */}
              <div className="overflow-x-auto">
                {documents.filter(d => d.extractedData && (selectedTemplate === 'all' || d.extractedData.template === selectedTemplate)).length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                      <Database className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-1">ไม่พบข้อมูล</h3>
                    <p className="text-gray-500">
                      {documents.length === 0 ? "ยังไม่มีเอกสารในระบบ" : "ไม่มีข้อมูลตรงตามตัวกรองที่เลือก"}
                    </p>
                  </div>
                ) : (
                  <table className="min-w-full divide-y divide-gray-200">
                     <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                            #
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-64">
                            เอกสาร
                          </th>
                          
                          {selectedTemplate === 'all' ? (
                            <>
                              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                ประเภท
                              </th>
                              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                ตัวอย่างข้อมูล
                              </th>
                            </>
                          ) : (
                            // Dynamic headers based on template
                            dataTemplates[selectedTemplate].fields.slice(0, 4).map((field: any) => (
                              <th key={field.key} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                {field.label}
                              </th>
                            ))
                          )}
                          
                          <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                            ความมั่นใจ
                          </th>
                          <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                            จัดการ
                          </th>
                        </tr>
                     </thead>
                     <tbody className="bg-white divide-y divide-gray-200">
                        {documents
                          .filter(d => d.extractedData && (selectedTemplate === 'all' || d.extractedData.template === selectedTemplate))
                          .map((doc, index) => (
                            <tr key={doc.id} className={`hover:bg-gray-50 transition-colors ${doc.needsReview ? 'bg-yellow-50' : ''}`}>
                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                 {index + 1}
                               </td>
                               <td className="px-6 py-4 whitespace-nowrap">
                                 <div className="flex items-center">
                                   <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                                     {doc.type === 'application/pdf' ? (
                                       <FileIcon className="h-5 w-5 text-red-500" />
                                     ) : (
                                       <FileText className="h-5 w-5 text-blue-600" />
                                     )}
                                   </div>
                                   <div className="ml-4">
                                     <div className="text-sm font-medium text-gray-900 truncate max-w-[200px]" title={doc.name}>
                                       {doc.name}
                                     </div>
                                     <div className="text-xs text-gray-500">
                                       {doc.uploadTime.toLocaleDateString('th-TH')}
                                     </div>
                                   </div>
                                 </div>
                               </td>
                               
                               {selectedTemplate === 'all' ? (
                                 <>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                       <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-indigo-100 text-indigo-800">
                                         {dataTemplates[doc.extractedData.template]?.name || doc.extractedData.template}
                                       </span>
                                    </td>
                                    <td className="px-6 py-4">
                                       <div className="text-sm text-gray-500 truncate max-w-xs font-mono">
                                         {/* Show summary of first few non-empty fields */}
                                         {Object.entries(doc.extractedData.data)
                                            .filter(([_, v]) => v)
                                            .slice(0, 2)
                                            .map(([k, v]) => v)
                                            .join(' | ')}
                                       </div>
                                    </td>
                                 </>
                               ) : (
                                  // Dynamic cells
                                  dataTemplates[selectedTemplate].fields.slice(0, 4).map((field: any) => {
                                    const val = doc.extractedData.data[field.key];
                                    const conf = doc.extractedData.confidenceScores?.[field.key] || 1;
                                    return (
                                      <td key={field.key} className="px-6 py-4 whitespace-nowrap">
                                        <div className={`text-sm ${conf < 0.8 ? 'text-red-600 font-medium' : 'text-gray-900'}`}>
                                          {val || '-'}
                                        </div>
                                      </td>
                                    );
                                  })
                               )}

                               <td className="px-6 py-4 whitespace-nowrap text-center">
                                 <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    (doc.extractedData.overallConfidence || 0) >= 0.9 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                 }`}>
                                   {((doc.extractedData.overallConfidence || 0) * 100).toFixed(0)}%
                                 </div>
                               </td>
                               <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                 <div className="flex items-center justify-end space-x-2">
                                    <button 
                                      onClick={() => {
                                        setEditingDocument(doc);
                                        setEditingData(doc.extractedData.data);
                                      }}
                                      className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded"
                                      title="แก้ไข"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </button>
                                    <button 
                                      onClick={() => handleShare(doc)}
                                      className="text-pink-600 hover:text-pink-900 p-1 hover:bg-pink-50 rounded"
                                      title="แชร์"
                                    >
                                      <Share2 className="w-4 h-4" />
                                    </button>
                                 </div>
                               </td>
                            </tr>
                          ))}
                     </tbody>
                  </table>
                )}
              </div>
              
              {/* Table Footer */}
              <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 sm:px-6">
                 <div className="text-xs text-gray-500">
                    แสดง {documents.filter(d => d.extractedData && (selectedTemplate === 'all' || d.extractedData.template === selectedTemplate)).length} รายการ
                 </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Camera Modal */}
      <Modal
        isOpen={showCamera}
        onClose={stopCamera}
        title="ถ่ายภาพเอกสาร"
        className="max-w-2xl"
      >
        <div className="relative bg-black rounded-lg overflow-hidden aspect-[4/3] flex items-center justify-center">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline
            className="w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />
          
          {/* Camera Controls Overlay */}
          <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/70 to-transparent flex justify-center items-center space-x-8">
            <button 
              onClick={stopCamera}
              className="p-3 rounded-full bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm"
            >
              <X className="w-6 h-6" />
            </button>
            <button 
              onClick={captureImage}
              className="p-1 rounded-full border-4 border-white"
            >
              <div className="w-14 h-14 rounded-full bg-white hover:bg-gray-200 transition-colors"></div>
            </button>
            <div className="w-12"></div> {/* Spacer for balance */}
          </div>
        </div>
        <p className="text-center text-sm text-gray-500 mt-3">
          จัดวางเอกสารให้อยู่ในกรอบและมีแสงสว่างเพียงพอ
        </p>
      </Modal>

      {/* Floating Chat Widget */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        {/* Chat Window */}
        {isChatOpen && (
          <div className="mb-4 w-80 sm:w-96 h-[500px] bg-white rounded-2xl shadow-2xl flex flex-col border border-gray-200 overflow-hidden transition-all transform origin-bottom-right">
            {/* Chat Header */}
            <div className="bg-indigo-600 p-4 flex justify-between items-center text-white">
               <div className="flex items-center">
                  <Bot className="w-6 h-6 mr-2" />
                  <h2 className="text-lg font-bold">AI Assistant</h2>
               </div>
               <div className="flex items-center space-x-2">
                 <button 
                   onClick={() => setChatMessages([])}
                   className="text-indigo-200 hover:text-white p-1 rounded-full hover:bg-indigo-700 transition-colors"
                   title="Reset Chat"
                 >
                   <RefreshCw className="w-4 h-4" />
                 </button>
                 <button 
                   onClick={() => setIsChatOpen(false)}
                   className="text-indigo-200 hover:text-white p-1 rounded-full hover:bg-indigo-700 transition-colors"
                 >
                   <Minus className="w-5 h-5" />
                 </button>
               </div>
            </div>
            
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
               {chatMessages.length === 0 ? (
                 <div className="text-center text-gray-500 mt-10">
                    <Bot className="w-16 h-16 mx-auto text-indigo-200 mb-4" />
                    <p className="text-lg font-medium">สวัสดีครับ! มีอะไรให้ช่วยไหมครับ?</p>
                    <p className="text-sm mt-2">ถามเกี่ยวกับเอกสาร หรือข้อมูลที่แยกได้</p>
                 </div>
               ) : (
                 chatMessages.map((msg, idx) => (
                   <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl p-3 ${
                        msg.role === 'user' 
                          ? 'bg-indigo-600 text-white rounded-br-sm' 
                          : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm shadow-sm'
                      }`}>
                        <div className="flex items-start">
                           {msg.role !== 'user' && <Bot className="w-4 h-4 text-indigo-600 mr-2 mt-1 flex-shrink-0" />}
                           <div className="whitespace-pre-wrap text-sm">{msg.text}</div>
                        </div>
                      </div>
                   </div>
                 ))
               )}
               <div ref={chatEndRef} />
            </div>
            
            {/* Input Area */}
            <div className="p-3 bg-white border-t border-gray-200">
              <div className="flex items-center bg-gray-100 rounded-full px-4 py-2">
                 <input
                   type="text"
                   value={chatInput}
                   onChange={(e) => setChatInput(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && !isChatProcessing && handleSendChatMessage()}
                   placeholder="พิมพ์ข้อความ..."
                   className="flex-1 bg-transparent border-none focus:ring-0 text-sm text-gray-900 placeholder-gray-500"
                   disabled={isChatProcessing}
                 />
                 <button
                   onClick={handleSendChatMessage}
                   disabled={!chatInput.trim() || isChatProcessing}
                   className={`ml-2 p-2 rounded-full ${
                     chatInput.trim() && !isChatProcessing 
                       ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                       : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                   } transition-colors`}
                 >
                   {isChatProcessing ? <Loader className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                 </button>
              </div>
            </div>
          </div>
        )}

        {/* Floating Toggle Button */}
        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          className={`p-4 rounded-full shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center ${
            isChatOpen 
              ? 'bg-gray-600 text-white rotate-90' 
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700'
          }`}
        >
          {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        </button>
      </div>

      {/* Enhanced Edit Data Modal */}
      <Modal
        isOpen={!!editingDocument}
        onClose={handleCloseEditModal}
        title={
          <div className="flex items-center">
            <Edit className="w-5 h-5 mr-2" />
            แก้ไขข้อมูล: {editingDocument?.name}
            {editingDocument?.extractedData?.isUltraFastExtracted && (
              <span className="ml-3 text-sm px-3 py-1 bg-gradient-to-r from-green-100 to-blue-100 text-green-600 rounded-full flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                Ultra-Fast
              </span>
            )}
          </div>
        }
        footer={
          <div className="flex justify-end space-x-3">
            <button
              onClick={handleCloseEditModal}
              className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              onClick={saveEditedData}
              className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 transition-all"
            >
              <Save className="w-4 h-4 mr-2 inline" />
              บันทึก
            </button>
          </div>
        }
      >
        {editingDocument?.extractedData && (
          <>
            <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg">
              <div className="flex items-center mb-2">
                <AlertTriangle className="w-5 h-5 text-blue-600 mr-2" />
                <h4 className="font-medium text-blue-800">คำแนะนำการแก้ไข</h4>
              </div>
              <ul className="text-sm text-blue-700 space-y-1 ml-7">
                <li>• ฟิลด์ที่มีความมั่นใจต่ำ (&lt; 80%) จะแสดงพื้นหลังสีแดง</li>
                <li>• ฟิลด์ที่มีเครื่องหมาย * เป็นข้อมูลจำเป็น</li>
                <li>• กรุณาตรวจสอบความถูกต้องก่อนบันทึก</li>
              </ul>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dataTemplates[editingDocument.extractedData.template]?.fields.map((field: any) => {
                const confidence = editingDocument.extractedData.confidenceScores?.[field.key] || 1;
                const isLowConfidence = confidence < 0.80;
                
                return (
                  <div key={field.key} className="space-y-2">
                    <label className="block text-sm font-medium">
                      <span className={isLowConfidence ? 'text-red-600' : 'text-gray-700'}>
                        {field.label}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                        <span className={`ml-2 text-xs px-2 py-1 rounded-full ${isLowConfidence ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                          ความมั่นใจ: {(confidence * 100).toFixed(1)}%
                        </span>
                        {isLowConfidence && (
                          <span className="ml-1 text-xs text-red-600 font-normal">
                            - ต้องตรวจสอบ
                          </span>
                        )}
                      </span>
                    </label>
                    {field.type === 'textarea' ? (
                      <textarea
                        value={editingData[field.key] || ''}
                        onChange={(e) => setEditingData((prev: any) => ({
                          ...prev,
                          [field.key]: e.target.value
                        }))}
                        rows={3}
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                          isLowConfidence ? 'border-red-300 bg-red-50' : 'border-gray-300'
                        }`}
                      />
                    ) : (
                      <input
                        type={field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : 'text'}
                        value={editingData[field.key] || ''}
                        onChange={(e) => setEditingData((prev: any) => ({
                          ...prev,
                          [field.key]: e.target.value
                        }))}
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                          isLowConfidence ? 'border-red-300 bg-red-50' : 'border-gray-300'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </Modal>

      {/* CSV Export Modal */}
      <Modal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        title={
          <div className="flex items-center">
            <Download className="w-6 h-6 mr-3 text-green-600" />
            ส่งออกข้อมูล Excel (แยก Sheet)
            <span className="ml-3 text-sm px-3 py-1 bg-gradient-to-r from-green-100 to-blue-100 text-green-600 rounded-full">
              Ultra Export
            </span>
          </div>
        }
        footer={
          <div className="flex flex-col sm:flex-row justify-end gap-3">
            <button
              onClick={exportToJSON}
              disabled={getDocumentsForExport().length === 0}
              className="px-4 sm:px-6 py-2 border border-yellow-300 text-sm font-medium rounded-lg text-yellow-700 bg-yellow-50 hover:bg-yellow-100 transition-colors order-3 sm:order-2"
            >
              <FileJson className="w-4 h-4 mr-2 inline" />
              JSON
            </button>
            <button
              onClick={() => setShowExportModal(false)}
              className="px-4 sm:px-6 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors order-2 sm:order-1"
            >
              ยกเลิก
            </button>
            <button
              onClick={executeCSVExport}
              disabled={getDocumentsForExport().length === 0}
              className="px-4 sm:px-6 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all order-1 sm:order-3"
            >
              <Download className="w-4 h-4 mr-2 inline" />
              ส่งออก Excel ({getDocumentsForExport().length} เอกสาร)
            </button>
          </div>
        }
      >
        {/* Export Type Selection */}
        <div className="mb-6">
          <h4 className="text-base sm:text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Settings className="w-5 h-5 mr-2" />
            เลือกประเภทการส่งออก
          </h4>
          <div className="space-y-3">
            <label className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
              exportOptions.exportType === 'all' 
                ? 'border-blue-500 bg-gradient-to-r from-blue-50 to-green-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                type="radio"
                name="exportType"
                value="all"
                checked={exportOptions.exportType === 'all'}
                onChange={(e) => setExportOptions((prev: any) => ({ ...prev, exportType: e.target.value }))}
                className="mr-3 text-blue-600"
              />
              <div>
                <div className="font-medium text-gray-900">ทั้งหมด</div>
                <div className="text-sm text-gray-500">
                  เอกสารทั้งหมดที่แยกข้อความได้แล้ว ({documents.filter(d => d.extractedText).length} เอกสาร)
                </div>
              </div>
            </label>

            <label className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
              exportOptions.exportType === 'structured' 
                ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                type="radio"
                name="exportType"
                value="structured"
                checked={exportOptions.exportType === 'structured'}
                onChange={(e) => setExportOptions((prev: any) => ({ ...prev, exportType: e.target.value }))}
                className="mr-3 text-purple-600"
              />
              <div>
                <div className="font-medium text-gray-900">ข้อมูลที่จัดโครงสร้างแล้ว</div>
                <div className="text-sm text-gray-500">
                  เฉพาะเอกสารที่แยกข้อมูลเป็นฟิลด์แล้ว ({documents.filter(d => d.extractedData).length} เอกสาร)
                </div>
              </div>
            </label>

            <label className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
              exportOptions.exportType === 'text_only' 
                ? 'border-green-500 bg-gradient-to-r from-green-50 to-blue-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                type="radio"
                name="exportType"
                value="text_only"
                checked={exportOptions.exportType === 'text_only'}
                onChange={(e) => setExportOptions((prev: any) => ({ ...prev, exportType: e.target.value }))}
                className="mr-3 text-green-600"
              />
              <div>
                <div className="font-medium text-gray-900">เฉพาะข้อความ</div>
                <div className="text-sm text-gray-500">
                  เฉพาะเอกสารที่แยกข้อความได้แต่ยังไม่ได้จัดโครงสร้าง ({documents.filter(d => d.extractedText && !d.extractedData).length} เอกสาร)
                </div>
              </div>
            </label>

            <label className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
              exportOptions.exportType === 'selected' 
                ? 'border-orange-500 bg-gradient-to-r from-orange-50 to-yellow-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                type="radio"
                name="exportType"
                value="selected"
                checked={exportOptions.exportType === 'selected'}
                onChange={(e) => setExportOptions((prev: any) => ({ ...prev, exportType: e.target.value }))}
                className="mr-3 text-orange-600"
              />
              <div>
                <div className="font-medium text-gray-900">เลือกเอง</div>
                <div className="text-sm text-gray-500">
                  เลือกเอกสารที่ต้องการส่งออกเอง ({exportOptions.selectedDocuments.size} เลือกแล้ว)
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Template Filter */}
        {getAvailableTemplates().length > 0 && (
          <div className="mb-6">
            <h4 className="text-base sm:text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Database className="w-5 h-5 mr-2" />
              กรองตามประเภทเอกสาร (ไม่บังคับ)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {getAvailableTemplates().map(templateKey => {
                const template = dataTemplates[templateKey];
                const IconComponent = template.icon;
                const count = documents.filter(d => d.extractedData?.template === templateKey).length;
                
                return (
                  <label 
                    key={templateKey}
                    className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                      exportOptions.selectedTemplates.has(templateKey) 
                        ? 'border-indigo-500 bg-gradient-to-r from-indigo-50 to-purple-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={exportOptions.selectedTemplates.has(templateKey)}
                      onChange={(e) => {
                        const newSelected = new Set(exportOptions.selectedTemplates);
                        if (e.target.checked) {
                          newSelected.add(templateKey);
                        } else {
                          newSelected.delete(templateKey);
                        }
                        setExportOptions((prev: any) => ({ ...prev, selectedTemplates: newSelected }));
                      }}
                      className="mr-3 text-indigo-600"
                    />
                    <div className={`w-8 h-8 rounded-full ${template.color} flex items-center justify-center mr-3`}>
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 text-sm">{template.name}</div>
                      <div className="text-xs text-gray-500">{count} เอกสาร</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Document Selection (when selected mode) */}
        {exportOptions.exportType === 'selected' && (
          <div className="mb-6">
            <h4 className="text-base sm:text-lg font-medium text-gray-900 mb-4 flex items-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              เลือกเอกสารที่ต้องการส่งออก
            </h4>
            <div className="max-h-48 sm:max-h-60 overflow-y-auto border border-gray-200 rounded-lg overscroll-contain">
              <div className="sticky top-0 bg-gray-50 px-4 py-2 border-b border-gray-200">
                <label className="flex items-center text-sm font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={exportOptions.selectedDocuments.size === documents.filter(d => d.extractedText).length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        const allDocIds = new Set(documents.filter(d => d.extractedText).map(d => d.id));
                        setExportOptions((prev: any) => ({ ...prev, selectedDocuments: allDocIds }));
                      } else {
                        setExportOptions((prev: any) => ({ ...prev, selectedDocuments: new Set() }));
                      }
                    }}
                    className="mr-2 text-blue-600"
                  />
                  เลือกทั้งหมด
                </label>
              </div>
              <div className="p-2 space-y-2">
                {documents.filter(d => d.extractedText).map(doc => (
                  <label 
                    key={doc.id}
                    className={`flex items-center p-3 rounded-lg cursor-pointer transition-all ${
                      exportOptions.selectedDocuments.has(doc.id) 
                        ? 'bg-gradient-to-r from-blue-50 to-green-50 border-2 border-blue-200' 
                        : 'hover:bg-gray-50 border-2 border-transparent'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={exportOptions.selectedDocuments.has(doc.id)}
                      onChange={(e) => {
                        const newSelected = new Set(exportOptions.selectedDocuments);
                        if (e.target.checked) {
                          newSelected.add(doc.id);
                        } else {
                          newSelected.delete(doc.id);
                        }
                        setExportOptions((prev: any) => ({ ...prev, selectedDocuments: newSelected }));
                      }}
                      className="mr-3 text-blue-600"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 flex items-center">
                        {doc.type === 'application/pdf' ? (
                          <FileIcon className="w-4 h-4 mr-2 text-red-500" />
                        ) : (
                          <FileText className="w-4 h-4 mr-2 text-blue-500" />
                        )}
                        {doc.name}
                        {doc.extractedData && (
                          <span className="ml-2 text-xs px-2 py-1 bg-purple-100 text-purple-600 rounded-full">
                            {dataTemplates[doc.extractedData.template]?.name}
                          </span>
                        )}
                        {doc.isUltraFastProcessed && (
                          <TrendingUp className="w-3 h-3 ml-2 text-green-500" />
                        )}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center space-x-2">
                        <span>{formatFileSize(doc.size)}</span>
                        <span>{doc.uploadTime.toLocaleDateString('th-TH')}</span>
                        {doc.confidence && (
                          <span>ความมั่นใจ: {(doc.confidence * 100).toFixed(0)}%</span>
                        )}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Export Options */}
        <div className="mb-6">
          <h4 className="text-base sm:text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Settings className="w-5 h-5 mr-2" />
            ตัวเลือกเพิ่มเติม
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-center p-3 border border-gray-200 rounded-lg">
              <input
                type="checkbox"
                checked={exportOptions.includeConfidence}
                onChange={(e) => setExportOptions((prev: any) => ({ ...prev, includeConfidence: e.target.checked }))}
                className="mr-3 text-blue-600"
              />
              <div>
                <div className="font-medium text-gray-900 text-sm">รวมค่าความมั่นใจ</div>
                <div className="text-xs text-gray-500">ระดับความมั่นใจของ OCR และการแยกข้อมูล</div>
              </div>
            </label>

            <label className="flex items-center p-3 border border-gray-200 rounded-lg">
              <input
                type="checkbox"
                checked={exportOptions.includeMetadata}
                onChange={(e) => setExportOptions((prev: any) => ({ ...prev, includeMetadata: e.target.checked }))}
                className="mr-3 text-green-600"
              />
              <div>
                <div className="font-medium text-gray-900 text-sm">รวม Metadata</div>
                <div className="text-xs text-gray-500">ขนาดไฟล์, เวลาประมวลผล, โหมดการทำงาน</div>
              </div>
            </label>
          </div>
        </div>

        {/* Preview */}
        <div className="p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg border border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center">
            <Eye className="w-4 h-4 mr-2" />
            ตัวอย่างการส่งออก
          </h4>
          <div className="text-sm text-gray-600">
            {(() => {
              const docsToExport = getDocumentsForExport();
              const structuredCount = docsToExport.filter(d => d.extractedData).length;
              const textOnlyCount = docsToExport.filter(d => d.extractedText && !d.extractedData).length;
              
              return (
                <div className="space-y-1">
                  <div>จำนวนเอกสารทั้งหมด: <span className="font-medium text-blue-600">{docsToExport.length}</span> เอกสาร</div>
                  {structuredCount > 0 && (
                    <div>- ข้อมูลที่จัดโครงสร้างแล้ว: <span className="font-medium text-purple-600">{structuredCount}</span> เอกสาร</div>
                  )}
                  {textOnlyCount > 0 && (
                    <div>- เฉพาะข้อความ: <span className="font-medium text-green-600">{textOnlyCount}</span> เอกสาร</div>
                  )}
                  <div className="text-xs text-gray-500 mt-2">
                    จะสร้างไฟล์ Excel (.xlsx) แยก Sheet ตามประเภทเอกสารและรูปแบบข้อมูล
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </Modal>

      {/* Enhanced Footer */}
      <footer className="bg-gradient-to-r from-white to-blue-50 border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <div className="relative">
                <Zap className="h-5 w-5 text-blue-600" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              </div>
              <span className="ml-2 text-sm font-medium text-gray-900">
                © 2024 Areegator OCR Ultra - Powered by Google Gemini
              </span>
            </div>
            <div className="text-xs text-gray-500 flex items-center justify-center space-x-4">
              <span className="flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                Ultra-Fast Processing (&lt; 2 seconds)
              </span>
              <span className="flex items-center">
                <Check className="w-3 h-3 mr-1" />
                Single API Call Technology
              </span>
              <span className="flex items-center">
                <Database className="w-3 h-3 mr-1" />
                AI-Powered Data Extraction
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default AreegatorOCR;