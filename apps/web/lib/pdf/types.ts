/**
 * PDF 相关类型定义
 */

// PDF 文档元数据
export interface PdfDocument {
  id: string                  // 文档唯一 ID
  fileName: string            // 文件名
  fileSize: number            // 文件大小（字节）
  pageCount: number           // 总页数
  uploadDate: number          // 上传时间戳
  lastReadDate?: number       // 最后阅读时间
  lastReadPage?: number       // 最后阅读页码
  thumbnail?: string          // 缩略图（base64）
}

// PDF 文件数据
export interface PdfFileData {
  id: string
  arrayBuffer: ArrayBuffer    // PDF 文件二进制数据
  metadata: PdfDocument
}

// 阅读状态
export interface ReadingState {
  pdfId: string               // PDF ID
  currentPage: number         // 当前页码
  zoom: number                // 缩放比例
  scrollPosition: number      // 滚动位置
}

// 上传状态
export interface UploadState {
  status: 'idle' | 'uploading' | 'processing' | 'success' | 'error'
  progress: number            // 0-100
  error?: string
}

// 文件校验结果
export interface ValidationResult {
  valid: boolean
  error?: string
}

// 缩放模式
export type ZoomMode = 'custom' | 'fit-width' | 'fit-page' | 'actual-size'

// 缩放预设
export const ZOOM_PRESETS = {
  MIN: 0.25,
  MAX: 4.0,
  STEP: 0.25,
  DEFAULT: 1.0,
} as const

