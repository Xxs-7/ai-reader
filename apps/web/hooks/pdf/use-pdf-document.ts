/**
 * PDF 文档加载 Hook
 * 使用 react-pdf 库，不再需要手动管理 PDFDocumentProxy
 */

'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { storageService } from '@/lib/pdf/storage-service'
import type { PdfDocument } from '@/lib/pdf/types'

export function usePdfDocument(id?: string) {
  const [fileData, setFileData] = useState<ArrayBuffer | null>(null)
  const [metadata, setMetadata] = useState<PdfDocument | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  // 使用 useMemo 稳定 file 引用，避免不必要的重新渲染
  const file = useMemo(() => fileData, [fileData])

  const loadDocument = useCallback(async (pdfId: string) => {
    setIsLoading(true)
    setError(null)

    try {
      // 从 IndexedDB 读取 PDF 数据
      const pdfData = await storageService.getPdf(pdfId)
      if (!pdfData) {
        throw new Error('PDF 文件不存在')
      }

      setFileData(pdfData.arrayBuffer)
      setMetadata(pdfData.metadata)
    } catch (err) {
      console.error('加载 PDF 失败:', err)
      setError(err instanceof Error ? err : new Error('加载 PDF 失败'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  // 自动加载
  useEffect(() => {
    if (id) {
      loadDocument(id)
    }

    // 清理资源
    return () => {
      setFileData(null)
      setMetadata(null)
    }
  }, [id, loadDocument])

  return {
    file,
    metadata,
    isLoading,
    error,
    loadDocument,
  }
}

