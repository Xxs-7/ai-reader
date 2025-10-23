/**
 * PDF 存储管理 Hook
 */

'use client'

import { useState, useEffect, useCallback } from 'react'
import { storageService } from '@/lib/pdf/storage-service'
import type { PdfDocument } from '@/lib/pdf/types'

export function usePdfStorage() {
  const [pdfs, setPdfs] = useState<PdfDocument[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const loadPdfs = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const allPdfs = await storageService.getAllPdfs()
      // 按上传时间倒序排列
      const sorted = allPdfs.sort((a, b) => b.uploadDate - a.uploadDate)
      setPdfs(sorted)
    } catch (err) {
      console.error('加载 PDF 列表失败:', err)
      setError(err instanceof Error ? err : new Error('加载失败'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  const deletePdf = useCallback(async (id: string) => {
    try {
      await storageService.deletePdf(id)
      setPdfs(prev => prev.filter(pdf => pdf.id !== id))
      return true
    } catch (err) {
      console.error('删除 PDF 失败:', err)
      setError(err instanceof Error ? err : new Error('删除失败'))
      return false
    }
  }, [])

  useEffect(() => {
    loadPdfs()
  }, [loadPdfs])

  return {
    pdfs,
    isLoading,
    error,
    loadPdfs,
    deletePdf,
  }
}

