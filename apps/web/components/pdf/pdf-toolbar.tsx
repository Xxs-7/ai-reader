/**
 * PDF 工具栏组件
 */

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  RotateCcw,
} from 'lucide-react'
import { Button } from '@workspace/ui/components/button'

interface PdfToolbarProps {
  fileName: string
  currentPage: number
  pageCount: number
  zoom: number
  canZoomIn: boolean
  canZoomOut: boolean
  canGoPrev: boolean
  canGoNext: boolean
  onPrevPage: () => void
  onNextPage: () => void
  onGoToPage: (page: number) => void
  onZoomIn: () => void
  onZoomOut: () => void
  onFitWidth: () => void
  onFitPage: () => void
  onActualSize: () => void
}

export function PdfToolbar({
  fileName,
  currentPage,
  pageCount,
  zoom,
  canZoomIn,
  canZoomOut,
  canGoPrev,
  canGoNext,
  onPrevPage,
  onNextPage,
  onGoToPage,
  onZoomIn,
  onZoomOut,
  onFitWidth,
  onFitPage,
  onActualSize,
}: PdfToolbarProps) {
  const router = useRouter()
  const [pageInput, setPageInput] = useState(currentPage.toString())

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPageInput(e.target.value)
  }

  const handlePageInputSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const page = parseInt(pageInput, 10)
    if (!isNaN(page)) {
      onGoToPage(page)
    }
    setPageInput(currentPage.toString())
  }

  const handleBack = () => {
    router.push('/library')
  }

  return (
    <div className="bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        {/* 左侧：返回按钮和文件名 */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleBack}
            className="flex-shrink-0"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
          <div className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
            {fileName}
          </div>
        </div>

        {/* 中间：页面导航 */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onPrevPage}
            disabled={!canGoPrev}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <form onSubmit={handlePageInputSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={pageInput}
              onChange={handlePageInputChange}
              onFocus={(e) => e.target.select()}
              className="w-12 px-2 py-1 text-sm text-center border rounded dark:bg-gray-900 dark:border-gray-700"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              / {pageCount}
            </span>
          </form>

          <Button
            variant="outline"
            size="sm"
            onClick={onNextPage}
            disabled={!canGoNext}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {/* 右侧：缩放控制 */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onZoomOut}
            disabled={!canZoomOut}
            title="缩小 (Ctrl + -)"
          >
            <ZoomOut className="w-4 h-4" />
          </Button>

          <div className="min-w-[60px] text-sm text-center font-medium">
            {Math.round(zoom * 100)}%
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={onZoomIn}
            disabled={!canZoomIn}
            title="放大 (Ctrl + +)"
          >
            <ZoomIn className="w-4 h-4" />
          </Button>

          <div className="w-px h-6 bg-gray-300 dark:bg-gray-700 mx-2" />

          <Button
            variant="outline"
            size="sm"
            onClick={onFitWidth}
            title="适应宽度"
          >
            <Maximize2 className="w-4 h-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onFitPage}
            title="适应页面"
          >
            <Minimize2 className="w-4 h-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onActualSize}
            title="实际大小 (Ctrl + 0)"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

