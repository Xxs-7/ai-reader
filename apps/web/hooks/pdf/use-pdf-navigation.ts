/**
 * PDF 页面导航 Hook
 */

'use client'

import { useState, useCallback, useEffect } from 'react'

interface UsePdfNavigationOptions {
  pageCount: number
  initialPage?: number
  onPageChange?: (page: number) => void
}

export function usePdfNavigation({
  pageCount,
  initialPage = 1,
  onPageChange,
}: UsePdfNavigationOptions) {
  const [currentPage, setCurrentPage] = useState(initialPage)

  // 确保页码在有效范围内
  const clampPage = useCallback((page: number) => {
    return Math.max(1, Math.min(page, pageCount))
  }, [pageCount])

  const goToPage = useCallback((page: number) => {
    const clampedPage = clampPage(page)
    setCurrentPage(clampedPage)
    onPageChange?.(clampedPage)
  }, [clampPage, onPageChange])

  const nextPage = useCallback(() => {
    if (currentPage < pageCount) {
      goToPage(currentPage + 1)
    }
  }, [currentPage, pageCount, goToPage])

  const prevPage = useCallback(() => {
    if (currentPage > 1) {
      goToPage(currentPage - 1)
    }
  }, [currentPage, goToPage])

  const canGoNext = currentPage < pageCount
  const canGoPrev = currentPage > 1

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 防止在输入框中触发
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      switch (e.key) {
        case 'ArrowDown':
        case 'PageDown':
          e.preventDefault()
          nextPage()
          break
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault()
          prevPage()
          break
        case 'Home':
          e.preventDefault()
          goToPage(1)
          break
        case 'End':
          e.preventDefault()
          goToPage(pageCount)
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [nextPage, prevPage, goToPage, pageCount])

  return {
    currentPage,
    goToPage,
    nextPage,
    prevPage,
    canGoNext,
    canGoPrev,
  }
}

