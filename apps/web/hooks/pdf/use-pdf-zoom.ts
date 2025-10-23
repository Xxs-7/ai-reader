/**
 * PDF 缩放控制 Hook
 */

'use client'

import { useState, useCallback, useEffect, type RefObject } from 'react'
import type { PDFPageProxy } from 'pdfjs-dist'
import { calculateFitWidthScale, calculateFitPageScale } from '@/lib/pdf/pdf-service'
import { ZOOM_PRESETS, type ZoomMode } from '@/lib/pdf/types'

interface UsePdfZoomOptions {
  containerRef: RefObject<HTMLElement>
  currentPage: PDFPageProxy | null
  initialZoom?: number
  onZoomChange?: (zoom: number) => void
}

export function usePdfZoom({
  containerRef,
  currentPage,
  initialZoom = ZOOM_PRESETS.DEFAULT,
  onZoomChange,
}: UsePdfZoomOptions) {
  const [zoom, setZoom] = useState(initialZoom)
  const [zoomMode, setZoomMode] = useState<ZoomMode>('custom')

  const clampZoom = useCallback((value: number) => {
    return Math.max(ZOOM_PRESETS.MIN, Math.min(value, ZOOM_PRESETS.MAX))
  }, [])

  const updateZoom = useCallback((newZoom: number, mode: ZoomMode = 'custom') => {
    const clampedZoom = clampZoom(newZoom)
    setZoom(clampedZoom)
    setZoomMode(mode)
    onZoomChange?.(clampedZoom)
  }, [clampZoom, onZoomChange])

  const zoomIn = useCallback(() => {
    updateZoom(zoom + ZOOM_PRESETS.STEP)
  }, [zoom, updateZoom])

  const zoomOut = useCallback(() => {
    updateZoom(zoom - ZOOM_PRESETS.STEP)
  }, [zoom, updateZoom])

  const fitWidth = useCallback(() => {
    if (!containerRef.current || !currentPage) return

    const containerWidth = containerRef.current.clientWidth
    const scale = calculateFitWidthScale(currentPage, containerWidth - 32) // 减去 padding
    updateZoom(scale, 'fit-width')
  }, [containerRef, currentPage, updateZoom])

  const fitPage = useCallback(() => {
    if (!containerRef.current || !currentPage) return

    const containerWidth = containerRef.current.clientWidth
    const containerHeight = containerRef.current.clientHeight
    const scale = calculateFitPageScale(
      currentPage,
      containerWidth - 32,
      containerHeight - 32
    )
    updateZoom(scale, 'fit-page')
  }, [containerRef, currentPage, updateZoom])

  const actualSize = useCallback(() => {
    updateZoom(ZOOM_PRESETS.DEFAULT, 'actual-size')
  }, [updateZoom])

  // Ctrl + 滚轮缩放
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        const delta = e.deltaY > 0 ? -ZOOM_PRESETS.STEP : ZOOM_PRESETS.STEP
        updateZoom(zoom + delta)
      }
    }

    container.addEventListener('wheel', handleWheel, { passive: false })
    return () => container.removeEventListener('wheel', handleWheel)
  }, [containerRef, zoom, updateZoom])

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case '+':
          case '=':
            e.preventDefault()
            zoomIn()
            break
          case '-':
          case '_':
            e.preventDefault()
            zoomOut()
            break
          case '0':
            e.preventDefault()
            actualSize()
            break
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [zoomIn, zoomOut, actualSize])

  return {
    zoom,
    zoomMode,
    setZoom: updateZoom,
    zoomIn,
    zoomOut,
    fitWidth,
    fitPage,
    actualSize,
    canZoomIn: zoom < ZOOM_PRESETS.MAX,
    canZoomOut: zoom > ZOOM_PRESETS.MIN,
  }
}

