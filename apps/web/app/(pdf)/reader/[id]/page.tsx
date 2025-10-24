/**
 * PDF 阅读页面
 * 使用 react-pdf 库
 */

'use client'

import { useRef, useEffect, RefObject, useCallback, useState } from 'react'
import { useParams } from 'next/navigation'
import { Loader2, AlertCircle } from 'lucide-react'
import { PdfToolbar } from '@/components/pdf/pdf-toolbar'
import { CardPanel } from '@/components/pdf/card-panel'
// import { PdfViewer } from '@/components/pdf/pdf-viewer'
import { usePdfDocument } from '@/hooks/pdf/use-pdf-document'
import { usePdfNavigation } from '@/hooks/pdf/use-pdf-navigation'
import { usePdfZoom } from '@/hooks/pdf/use-pdf-zoom'
import { useTextSelection } from '@/hooks/pdf/use-text-selection'
import { storageService } from '@/lib/pdf/storage-service'
import { CardInfo } from '@/lib/pdf/card-types'
import dynamic from 'next/dynamic';

const PdfViewer = dynamic(() => import('../../../../components/pdf/pdf-viewer').then(mod => ({ default: mod.PdfViewer })), {
  ssr: false,
});

export default function ReaderPage() {
  const params = useParams()
  const id = params.id as string

  const containerRef = useRef<HTMLDivElement>(null)
  
  // 卡片管理状态
  const [cards, setCards] = useState<CardInfo[]>([])

  // 加载 PDF 文档
  const { file, metadata, isLoading, error } = usePdfDocument(id)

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
  })

  // 文本选择和卡片创建
  const { selectedText, isCreatingCard, error: selectionError } = useTextSelection({
    containerRef: containerRef as RefObject<HTMLElement>,
    onCardCreated: (card) => {
      setCards(prev => [card, ...prev])
    }
  })

  // 处理文档加载成功
  const handleDocumentLoadSuccess = useCallback((pageCount: number) => {
    console.log(`PDF 加载成功，共 ${pageCount} 页`)
  }, [])

  // 卡片管理回调
  const handleRemoveCard = useCallback((cardId: string) => {
    setCards(prev => prev.filter(card => card.id !== cardId))
  }, [])

  const handleClearAllCards = useCallback(() => {
    setCards([])
  }, [])

  // 保存阅读进度
  useEffect(() => {
    if (!id || !file) return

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
  }, [id, file, currentPage, zoom])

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
  if (error || !file || !metadata) {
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

      {/* 主要内容区域 */}
      <div className="flex-1 flex overflow-hidden">
        {/* PDF 查看器 */}
        <div ref={containerRef} className="flex-1 overflow-auto">
          <PdfViewer 
            file={file}
            pageNumber={currentPage}
            scale={zoom}
            onLoadSuccess={handleDocumentLoadSuccess}
          />
        </div>

        {/* 右侧卡片面板 */}
        <CardPanel
          cards={cards}
          onRemoveCard={handleRemoveCard}
          onClearAll={handleClearAllCards}
        />
      </div>

      {/* 选中文本提示 */}
      {selectedText && (
        <div className="absolute bottom-4 right-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-3 max-w-sm">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            已选中文本：
          </div>
          <div className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
            "{selectedText}"
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            按 'i' 键创建卡片
          </div>
        </div>
      )}

      {/* 创建卡片状态提示 */}
      {isCreatingCard && (
        <div className="absolute bottom-4 right-4 bg-blue-500 text-white rounded-lg shadow-lg p-3 flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">正在创建卡片...</span>
        </div>
      )}

      {/* 错误提示 */}
      {selectionError && (
        <div className="absolute bottom-4 right-4 bg-red-500 text-white rounded-lg shadow-lg p-3">
          <div className="text-sm">{selectionError}</div>
        </div>
      )}
    </div>
  )
}

