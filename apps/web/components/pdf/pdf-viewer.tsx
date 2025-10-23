/**
 * PDF 查看器核心组件
 * 使用 react-pdf 库进行渲染
 */

'use client'

import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import { Loader2 } from 'lucide-react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { WordHighlightLayer } from './word-highlight-layer'
import { useWordHighlight } from '@/hooks/pdf/use-word-highlight'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

// 配置 worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

interface PdfViewerProps {
  file: ArrayBuffer | null
  pageNumber: number
  scale: number
  onLoadSuccess?: (pageCount: number) => void
  onPageLoadSuccess?: () => void
  onError?: (error: Error) => void
}

export function PdfViewer({ 
  file, 
  pageNumber, 
  scale, 
  onLoadSuccess,
  onPageLoadSuccess,
  onError 
}: PdfViewerProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
 
  const pageContainerRef = useRef<HTMLDivElement>(null)
  
  // 单词高亮模式
  const { isWordHighlightMode, toggleWordHighlightMode } = useWordHighlight()
  
  // 使用 useMemo 创建稳定的 file 对象引用，避免不必要的重新加载
  // 参考：https://github.com/wojtekmaj/react-pdf/issues/308
  const fileObject = useMemo(() => {
    if (!file) return null
    return { data: file }
  }, [file])

  // 加载 PDF 文档（用于单词高亮）
   const [pdfDocument, setPdfDocument] = useState<PDFDocumentProxy | null>(null)


  // useEffect(() => {
  //   // 确保在客户端环境执行
  //   if (typeof window === 'undefined') return
    
  //   if (!fileObject || !fileObject.data) {
  //     setPdfDocument(null)
  //     return
  //   }
    
  //   const data = structuredClone(fileObject)

  //   let isCancelled = false

  //   const loadDocument = async () => {
  //     try {
  //       const loadingTask = pdfjs.getDocument(data)
  //       const doc = await loadingTask.promise
        
  //       if (!isCancelled) {
  //         console.log('doc',doc)
  //         setPdfDocument(doc)
  //       }
  //     } catch (err) {
  //       console.error('加载 PDF 文档失败:', err)
  //       if (!isCancelled) {
  //         setPdfDocument(null)
  //       }
  //     }
  //   }

  //   loadDocument()

  //   return () => {
  //     isCancelled = true
  //     setPdfDocument(null)
  //   }
  // }, [fileObject])

  // const pdfDocumentCached = useMemo(() => {
  //   if (typeof window === 'undefined') return null
  //   if (!pdfDocument) return null
  //   return structuredClone(pdfDocument)
  // }, [pdfDocument])

  const handleDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setIsLoading(false)
    onLoadSuccess?.(numPages)
  }, [onLoadSuccess])

  const handleDocumentLoadError = useCallback((err: Error) => {
    console.error('加载 PDF 失败:', err)
    setError('PDF 文件已损坏或格式不正确')
    setIsLoading(false)
    onError?.(err)
  }, [onError])

  const handlePageLoadSuccess = useCallback(() => {
    onPageLoadSuccess?.()
  }, [onPageLoadSuccess])

  const handlePageRenderError = useCallback((err: Error) => {
    console.error('渲染页面失败:', err)
    setError('渲染页面失败')
  }, [])

  console.log('fileObject',fileObject)

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 font-semibold">{error}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            请尝试刷新页面
          </p>
        </div>
      </div>
    )
  }

  if (!fileObject) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="relative flex items-center justify-center min-h-full p-4">
      {/* 加载中指示器 */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-black/80 z-10">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}

      {/* 单词高亮模式指示器 */}
      {isWordHighlightMode && (
        <div className="absolute top-4 right-4 z-20 bg-yellow-400 text-black px-3 py-1.5 rounded-lg shadow-lg text-sm font-medium flex items-center gap-2">
          <span className="w-2 h-2 bg-black rounded-full animate-pulse"></span>
          单词选中模式 (按 'i' 退出)
        </div>
      )}

      {/* PDF 文档 */}
      <div ref={pageContainerRef} className="relative">
        <Document
          file={fileObject}
          onLoadSuccess={handleDocumentLoadSuccess}
          // onLoadError={handleDocumentLoadError}
          // loading={
          //   <div className="flex items-center justify-center p-8">
          //     <Loader2 className="w-8 h-8 animate-spin text-primary" />
          //   </div>
          // }
        >
          <Page
            pageNumber={pageNumber}
            scale={scale}
            onLoadSuccess={handlePageLoadSuccess}
            onRenderError={handlePageRenderError}
            renderTextLayer={!isWordHighlightMode}
            renderAnnotationLayer={true}
            loading={
              <div className="flex items-center justify-center p-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            }
            className="shadow-lg"
          />
        </Document>

        {/* 单词高亮层 */}
        {/* {pdfDocumentCached &&
        <WordHighlightLayer
          pdfDocument={pdfDocumentCached}
          pageNumber={pageNumber}
          scale={scale}
          isActive={isWordHighlightMode}
        />
} */}
      </div>
    </div>
  )
}

