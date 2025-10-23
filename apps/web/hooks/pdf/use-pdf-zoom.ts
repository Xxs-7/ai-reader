/**
 * PDF 缩放控制 Hook
 * 使用 react-pdf，简化缩放逻辑
 */

'use client'

import { useState, useCallback, useEffect, type RefObject } from 'react'
import { ZOOM_PRESETS, type ZoomMode } from '@/lib/pdf/types'

interface UsePdfZoomOptions {
  containerRef: RefObject<HTMLElement>
  initialZoom?: number
  onZoomChange?: (zoom: number) => void
}

export function usePdfZoom({
  containerRef,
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
    if (!containerRef.current) return
    
    // react-pdf 会自动处理适应宽度，我们设置一个合理的缩放值
    // 基于容器宽度估算合适的缩放比例（假设标准 A4 页面宽度约 595pt）
    const containerWidth = containerRef.current.clientWidth
    const estimatedScale = (containerWidth - 64) / 595 // 减去 padding
    updateZoom(Math.min(estimatedScale, ZOOM_PRESETS.MAX), 'fit-width')
  }, [containerRef, updateZoom])

  const fitPage = useCallback(() => {
    if (!containerRef.current) return
    
    // 基于容器高度估算合适的缩放比例（假设标准 A4 页面高度约 842pt）
    const containerWidth = containerRef.current.clientWidth
    const containerHeight = containerRef.current.clientHeight
    const scaleX = (containerWidth - 64) / 595
    const scaleY = (containerHeight - 64) / 842
    const estimatedScale = Math.min(scaleX, scaleY)
    updateZoom(Math.min(estimatedScale, ZOOM_PRESETS.MAX), 'fit-page')
  }, [containerRef, updateZoom])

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

