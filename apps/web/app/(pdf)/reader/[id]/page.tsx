/**
 * PDF 阅读页面
 */

'use client'

import { useRef, useState, useEffect, RefObject } from 'react'
import { useParams } from 'next/navigation'
import { Loader2, AlertCircle } from 'lucide-react'
import { PdfToolbar } from '@/components/pdf/pdf-toolbar'
import { PdfViewer } from '@/components/pdf/pdf-viewer'
import { usePdfDocument } from '@/hooks/pdf/use-pdf-document'
import { usePdfNavigation } from '@/hooks/pdf/use-pdf-navigation'
import { usePdfZoom } from '@/hooks/pdf/use-pdf-zoom'
import { storageService } from '@/lib/pdf/storage-service'
import type { PDFPageProxy } from 'pdfjs-dist'

export default function ReaderPage() {
  const params = useParams()
  const id = params.id as string

  const containerRef = useRef<HTMLDivElement>(null)
  const [currentPageProxy, setCurrentPageProxy] = useState<PDFPageProxy | null>(null)

  // 加载 PDF 文档
  const { document, metadata, isLoading, error, pdfService } = usePdfDocument(id)

  // 页面导航
  const { currentPage, goToPage, nextPage, prevPage, canGoNext, canGoPrev } = usePdfNavigation({
    pageCount: metadata?.pageCount || 0,
    initialPage: metadata?.lastReadPage || 1,
  })

  // 缩放控制
  const {
    zoom,
    zoomIn,
    zoomOut,
    fitWidth,
    fitPage,
    actualSize,
    canZoomIn,
    canZoomOut,
  } = usePdfZoom({
    containerRef: containerRef as RefObject<HTMLElement>,
    currentPage: currentPageProxy,
  })

  // 加载当前页面
  useEffect(() => {
    if (!document) return

    const loadPage = async () => {
      try {
        const page = await pdfService.getPage(currentPage)
        setCurrentPageProxy(page)
      } catch (err) {
        console.error('加载页面失败:', err)
      }
    }

    loadPage()
  }, [document, currentPage, pdfService])

  // 保存阅读进度
  useEffect(() => {
    if (!id || !document) return

    const saveProgress = async () => {
      await storageService.saveProgress({
        pdfId: id,
        currentPage,
        zoom,
        scrollPosition: 0,
      })
    }

    // 延迟保存，避免频繁写入
    const timer = setTimeout(saveProgress, 1000)
    return () => clearTimeout(timer)
  }, [id, document, currentPage, zoom])

  // 加载中
  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50 dark:bg-black">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">正在加载 PDF...</p>
        </div>
      </div>
    )
  }

  // 错误状态
  if (error || !document || !metadata) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50 dark:bg-black">
        <div className="text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            加载失败
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {error?.message || 'PDF 文件不存在或已损坏'}
          </p>
          <a
            href="/library"
            className="inline-block px-4 py-2 bg-primary text-white rounded hover:bg-primary/90 transition"
          >
            返回列表
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-black">
      {/* 工具栏 */}
      <PdfToolbar
        fileName={metadata.fileName}
        currentPage={currentPage}
        pageCount={metadata.pageCount}
        zoom={zoom}
        canZoomIn={canZoomIn}
        canZoomOut={canZoomOut}
        canGoPrev={canGoPrev}
        canGoNext={canGoNext}
        onPrevPage={prevPage}
        onNextPage={nextPage}
        onGoToPage={goToPage}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onFitWidth={fitWidth}
        onFitPage={fitPage}
        onActualSize={actualSize}
      />

      {/* PDF 查看器 */}
      <div ref={containerRef} className="flex-1 overflow-auto">
        <PdfViewer page={currentPageProxy} zoom={zoom} />
      </div>
    </div>
  )
}

