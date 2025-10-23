/**
 * PDF 查看器核心组件
 */

'use client'

import { useRef, useEffect, useState } from 'react'
import type { PDFPageProxy } from 'pdfjs-dist'
import { Loader2 } from 'lucide-react'

interface PdfViewerProps {
  page: PDFPageProxy | null
  zoom: number
  onRenderComplete?: () => void
}

export function PdfViewer({ page, zoom, onRenderComplete }: PdfViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const renderTaskRef = useRef<any>(null)
  const [isRendering, setIsRendering] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!page || !canvasRef.current) return

    const canvas = canvasRef.current
    let isCancelled = false

    const renderPage = async () => {
      // 取消之前的渲染任务（如果存在）
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel()
        renderTaskRef.current = null
      }

      setIsRendering(true)
      setError(null)

      try {
        // 获取设备像素比，用于高 DPI 屏幕
        const devicePixelRatio = window.devicePixelRatio || 1
        const viewport = page.getViewport({ scale: zoom * devicePixelRatio })
        const context = canvas.getContext('2d')

        if (!context) {
          throw new Error('无法获取 Canvas 上下文')
        }

        // 设置 Canvas 的实际像素尺寸（考虑设备像素比）
        canvas.width = viewport.width
        canvas.height = viewport.height

        // 设置 Canvas 的 CSS 显示尺寸（逻辑像素）
        canvas.style.width = `${viewport.width / devicePixelRatio}px`
        canvas.style.height = `${viewport.height / devicePixelRatio}px`

        // 渲染页面
        const renderContext = {
          canvasContext: context,
          viewport: viewport,
          canvas: canvas,
        }

        // 保存渲染任务引用
        const renderTask = page.render(renderContext)
        renderTaskRef.current = renderTask

        await renderTask.promise

        if (!isCancelled) {
          renderTaskRef.current = null
          onRenderComplete?.()
        }
      } catch (err: any) {
        if (!isCancelled) {
          // PDF.js 取消渲染时会抛出特定错误，不应该显示为错误
          if (err?.name === 'RenderingCancelledException') {
            console.log('渲染已取消（正常行为）')
          } else {
            console.error('渲染页面失败:', err)
            setError('渲染页面失败')
          }
        }
      } finally {
        if (!isCancelled) {
          setIsRendering(false)
        }
      }
    }

    renderPage()

    return () => {
      isCancelled = true
      // 组件卸载或依赖变化时，取消正在进行的渲染任务
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel()
        renderTaskRef.current = null
      }
    }
  }, [page, zoom, onRenderComplete])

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

  return (
    <div className="relative flex items-center justify-center min-h-full p-4">
      {isRendering && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-black/80 z-10">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="shadow-lg max-w-full h-auto"
        style={{
          opacity: isRendering ? 0.5 : 1,
          transition: 'opacity 0.2s',
        }}
      />
    </div>
  )
}

