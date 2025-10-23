/**
 * PDF 文档加载 Hook
 */

'use client'

import { useState, useEffect, useCallback } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { storageService } from '@/lib/pdf/storage-service'
import { PdfService } from '@/lib/pdf/pdf-service'
import type { PdfDocument } from '@/lib/pdf/types'

export function usePdfDocument(id?: string) {
  const [document, setDocument] = useState<PDFDocumentProxy | null>(null)
  const [metadata, setMetadata] = useState<PdfDocument | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [pdfService] = useState(() => new PdfService())

  const loadDocument = useCallback(async (pdfId: string) => {
    setIsLoading(true)
    setError(null)

    try {
      // 1. 从 IndexedDB 读取 PDF 数据
      const pdfData = await storageService.getPdf(pdfId)
      if (!pdfData) {
        throw new Error('PDF 文件不存在')
      }

      // 2. 加载 PDF 文档
      const doc = await pdfService.loadDocument(pdfData.arrayBuffer)
      
      setDocument(doc)
      setMetadata(pdfData.metadata)
    } catch (err) {
      console.error('加载 PDF 失败:', err)
      setError(err instanceof Error ? err : new Error('加载 PDF 失败'))
    } finally {
      setIsLoading(false)
    }
  }, [pdfService])

  // 自动加载
  useEffect(() => {
    if (id) {
      loadDocument(id)
    }

    // 清理资源
    return () => {
      pdfService.cleanup()
    }
  }, [id, loadDocument, pdfService])

  return {
    document,
    metadata,
    isLoading,
    error,
    loadDocument,
    pdfService,
  }
}

