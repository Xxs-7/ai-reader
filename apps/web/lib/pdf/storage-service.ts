/**
 * IndexedDB 存储服务
 */

import { openDB, type IDBPDatabase } from 'idb'
import type { PdfDocument, PdfFileData, ReadingState } from './types'

const DB_NAME = 'ai-reader-db'
const DB_VERSION = 1
const STORE_PDF_FILES = 'pdf-files'
const STORE_READING_PROGRESS = 'reading-progress'

export class StorageService {
  private static instance: StorageService
  private db: IDBPDatabase | null = null

  private constructor() {}

  /**
   * 获取单例实例
   */
  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService()
    }
    return StorageService.instance
  }

  /**
   * 初始化数据库
   */
  async init(): Promise<void> {
    if (this.db) return

    this.db = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // 创建 PDF 文件存储
        if (!db.objectStoreNames.contains(STORE_PDF_FILES)) {
          const pdfStore = db.createObjectStore(STORE_PDF_FILES, { keyPath: 'id' })
          pdfStore.createIndex('uploadDate', 'metadata.uploadDate')
          pdfStore.createIndex('fileName', 'metadata.fileName')
        }

        // 创建阅读进度存储
        if (!db.objectStoreNames.contains(STORE_READING_PROGRESS)) {
          db.createObjectStore(STORE_READING_PROGRESS, { keyPath: 'pdfId' })
        }
      },
    })
  }

  /**
   * 保存 PDF 文件
   */
  async savePdf(file: File, metadata: PdfDocument): Promise<string> {
    await this.init()
    if (!this.db) throw new Error('数据库未初始化')

    const arrayBuffer = await file.arrayBuffer()
    const pdfData: PdfFileData = {
      id: metadata.id,
      arrayBuffer,
      metadata,
    }

    await this.db.put(STORE_PDF_FILES, pdfData)
    return metadata.id
  }

  /**
   * 获取 PDF 文件
   */
  async getPdf(id: string): Promise<PdfFileData | null> {
    await this.init()
    if (!this.db) throw new Error('数据库未初始化')

    const pdfData = await this.db.get(STORE_PDF_FILES, id)
    if (!pdfData) return null

    // 克隆 ArrayBuffer 以避免 detached 问题
    // IndexedDB 返回的 ArrayBuffer 可能在某些情况下被转移
    return {
      ...pdfData,
      arrayBuffer: pdfData.arrayBuffer.slice(0)
    }
  }

  /**
   * 获取所有 PDF 元数据
   */
  async getAllPdfs(): Promise<PdfDocument[]> {
    await this.init()
    if (!this.db) throw new Error('数据库未初始化')

    const allData = await this.db.getAll(STORE_PDF_FILES)
    return allData.map(data => data.metadata)
  }

  /**
   * 删除 PDF 文件
   */
  async deletePdf(id: string): Promise<void> {
    await this.init()
    if (!this.db) throw new Error('数据库未初始化')

    // 删除 PDF 文件
    await this.db.delete(STORE_PDF_FILES, id)

    // 删除阅读进度
    await this.db.delete(STORE_READING_PROGRESS, id)
  }

  /**
   * 更新元数据
   */
  async updateMetadata(id: string, updates: Partial<PdfDocument>): Promise<void> {
    await this.init()
    if (!this.db) throw new Error('数据库未初始化')

    const pdfData = await this.db.get(STORE_PDF_FILES, id)
    if (!pdfData) throw new Error('PDF 文件不存在')

    pdfData.metadata = { ...pdfData.metadata, ...updates }
    await this.db.put(STORE_PDF_FILES, pdfData)
  }

  /**
   * 保存阅读进度
   */
  async saveProgress(state: ReadingState): Promise<void> {
    await this.init()
    if (!this.db) throw new Error('数据库未初始化')

    await this.db.put(STORE_READING_PROGRESS, state)

    // 更新最后阅读时间和页码
    await this.updateMetadata(state.pdfId, {
      lastReadDate: Date.now(),
      lastReadPage: state.currentPage,
    })
  }

  /**
   * 获取阅读进度
   */
  async getProgress(pdfId: string): Promise<ReadingState | null> {
    await this.init()
    if (!this.db) throw new Error('数据库未初始化')

    const state = await this.db.get(STORE_READING_PROGRESS, pdfId)
    return state || null
  }

  /**
   * 获取数据库大小（估算）
   */
  async getStorageSize(): Promise<number> {
    await this.init()
    if (!this.db) return 0

    const allData = await this.db.getAll(STORE_PDF_FILES)
    return allData.reduce((total, data) => total + data.arrayBuffer.byteLength, 0)
  }
}

// 导出单例实例
export const storageService = StorageService.getInstance()

