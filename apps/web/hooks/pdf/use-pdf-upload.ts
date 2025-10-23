/**
 * PDF 文件上传 Hook
 */

'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { FileValidator } from '@/lib/pdf/file-validator'
import { storageService } from '@/lib/pdf/storage-service'
import { PdfService } from '@/lib/pdf/pdf-service'
import type { UploadState, PdfDocument } from '@/lib/pdf/types'

export function usePdfUpload() {
  const router = useRouter()
  const [uploadState, setUploadState] = useState<UploadState>({
    status: 'idle',
    progress: 0,
  })

  const upload = useCallback(async (file: File): Promise<string | null> => {
    // 1. 验证文件
    const validation = FileValidator.validate(file)
    if (!validation.valid) {
      setUploadState({
        status: 'error',
        progress: 0,
        error: validation.error,
      })
      return null
    }

    try {
      // 2. 开始上传
      setUploadState({ status: 'uploading', progress: 10 })

      // 3. 读取文件
      const arrayBuffer = await file.arrayBuffer()
      setUploadState({ status: 'uploading', progress: 30 })

      // 4. 使用 PDF.js 解析文件获取元数据
      const pdfService = new PdfService()
      const document = await pdfService.loadDocument(arrayBuffer)
      setUploadState({ status: 'processing', progress: 50 })

      const pageCount = document.numPages

      // 5. 生成缩略图（使用第一页）
      let thumbnail = ''
      try {
        const firstPage = await pdfService.getPage(1)
        thumbnail = await pdfService.generateThumbnail(firstPage)
      } catch (error) {
        console.error('生成缩略图失败:', error)
      }
      setUploadState({ status: 'processing', progress: 70 })

      // 6. 创建元数据
      const metadata: PdfDocument = {
        id: `pdf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        fileName: file.name,
        fileSize: file.size,
        pageCount,
        uploadDate: Date.now(),
        thumbnail,
      }

      // 7. 保存到 IndexedDB
      await storageService.savePdf(file, metadata)
      setUploadState({ status: 'processing', progress: 90 })

      // 8. 清理资源
      pdfService.cleanup()

      // 9. 完成
      setUploadState({ status: 'success', progress: 100 })

      // 10. 跳转到阅读页面
      setTimeout(() => {
        router.push(`/reader/${metadata.id}`)
      }, 500)

      return metadata.id
    } catch (error) {
      console.error('上传失败:', error)
      setUploadState({
        status: 'error',
        progress: 0,
        error: error instanceof Error ? error.message : '上传失败，请重试',
      })
      return null
    }
  }, [router])

  const reset = useCallback(() => {
    setUploadState({ status: 'idle', progress: 0 })
  }, [])

  return {
    upload,
    uploadState,
    reset,
  }
}

