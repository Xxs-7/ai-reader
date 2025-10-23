/**
 * PDF 上传组件
 */

'use client'

import { useCallback, useState, type DragEvent } from 'react'
import { Upload, FileText, Loader2, CheckCircle, XCircle } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { usePdfUpload } from '@/hooks/pdf/use-pdf-upload'
import { FileValidator } from '@/lib/pdf/file-validator'

export function PdfUploader() {
  const { upload, uploadState, reset } = usePdfUpload()
  const [isDragging, setIsDragging] = useState(false)

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      upload(files[0]!)
    }
  }, [upload])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      upload(files[0]!)
    }
  }, [upload])

  const handleClick = useCallback(() => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.pdf,application/pdf'
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files
      if (files && files.length > 0) {
        upload(files[0]!)
      }
    }
    input.click()
  }, [upload])

  const isUploading = uploadState.status === 'uploading' || uploadState.status === 'processing'
  const isSuccess = uploadState.status === 'success'
  const isError = uploadState.status === 'error'

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-12 
          transition-all duration-200 cursor-pointer
          ${isDragging ? 'border-primary bg-primary/5 scale-105' : 'border-gray-300 dark:border-gray-700'}
          ${isUploading ? 'pointer-events-none opacity-60' : 'hover:border-primary hover:bg-gray-50 dark:hover:bg-gray-900'}
          ${isSuccess ? 'border-green-500 bg-green-50 dark:bg-green-950' : ''}
          ${isError ? 'border-red-500 bg-red-50 dark:bg-red-950' : ''}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={isUploading || isSuccess ? undefined : handleClick}
      >
        <div className="flex flex-col items-center justify-center gap-4">
          {/* 图标 */}
          <div className="relative">
            {!isUploading && !isSuccess && !isError && (
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Upload className="w-8 h-8 text-primary" />
              </div>
            )}
            {isUploading && (
              <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
              </div>
            )}
            {isSuccess && (
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            )}
            {isError && (
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-950 flex items-center justify-center">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
            )}
          </div>

          {/* 文本 */}
          <div className="text-center">
            {!isUploading && !isSuccess && !isError && (
              <>
                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  点击或拖拽上传 PDF 文件
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  支持最大 50MB 的 PDF 文件
                </p>
              </>
            )}
            {isUploading && (
              <>
                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {uploadState.status === 'uploading' ? '正在上传...' : '正在处理...'}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  {uploadState.progress}%
                </p>
              </>
            )}
            {isSuccess && (
              <>
                <p className="text-lg font-semibold text-green-700 dark:text-green-400">
                  上传成功！
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  正在跳转到阅读页面...
                </p>
              </>
            )}
            {isError && (
              <>
                <p className="text-lg font-semibold text-red-700 dark:text-red-400">
                  上传失败
                </p>
                <p className="text-sm text-red-600 dark:text-red-400 mt-2">
                  {uploadState.error}
                </p>
              </>
            )}
          </div>

          {/* 进度条 */}
          {isUploading && (
            <div className="w-full max-w-xs h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${uploadState.progress}%` }}
              />
            </div>
          )}

          {/* 重试按钮 */}
          {isError && (
            <Button onClick={reset} size="sm">
              重试
            </Button>
          )}
        </div>
      </div>

      {/* 提示信息 */}
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800 dark:text-blue-300">
            <p className="font-semibold mb-1">支持的功能：</p>
            <ul className="list-disc list-inside space-y-1 text-blue-700 dark:text-blue-400">
              <li>文件存储在浏览器本地，支持离线访问</li>
              <li>自动保存阅读进度</li>
              <li>支持页面缩放和文本选择</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

