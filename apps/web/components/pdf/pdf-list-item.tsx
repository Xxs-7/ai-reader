/**
 * PDF 列表项组件
 */

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Trash2, Calendar, FileType } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { FileValidator } from '@/lib/pdf/file-validator'
import type { PdfDocument } from '@/lib/pdf/types'

interface PdfListItemProps {
  pdf: PdfDocument
  onDelete: (id: string) => void
}

export function PdfListItem({ pdf, onDelete }: PdfListItemProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleOpen = () => {
    router.push(`/reader/${pdf.id}`)
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    await onDelete(pdf.id)
    setIsDeleting(false)
    setShowDeleteConfirm(false)
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) {
      return '今天'
    } else if (days === 1) {
      return '昨天'
    } else if (days < 7) {
      return `${days} 天前`
    } else {
      return date.toLocaleDateString('zh-CN')
    }
  }

  return (
    <>
      <div className="group bg-white dark:bg-gray-950 rounded-lg border border-gray-200 dark:border-gray-800 hover:border-primary dark:hover:border-primary transition-all duration-200 overflow-hidden">
        <div className="flex gap-4 p-4">
          {/* 缩略图 */}
          <div
            className="flex-shrink-0 w-24 h-32 bg-gray-100 dark:bg-gray-900 rounded border border-gray-200 dark:border-gray-800 overflow-hidden cursor-pointer"
            onClick={handleOpen}
          >
            {pdf.thumbnail ? (
              <img
                src={pdf.thumbnail}
                alt={pdf.fileName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
            )}
          </div>

          {/* 信息 */}
          <div className="flex-1 min-w-0 flex flex-col justify-between">
            <div>
              <h3
                className="font-semibold text-gray-900 dark:text-gray-100 truncate cursor-pointer hover:text-primary"
                onClick={handleOpen}
                title={pdf.fileName}
              >
                {pdf.fileName}
              </h3>

              <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-1">
                  <FileType className="w-4 h-4" />
                  {FileValidator.formatFileSize(pdf.fileSize)}
                </div>
                <div className="flex items-center gap-1">
                  <FileText className="w-4 h-4" />
                  {pdf.pageCount} 页
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {formatDate(pdf.uploadDate)}
                </div>
              </div>

              {pdf.lastReadPage && (
                <div className="mt-2">
                  <div className="text-xs text-gray-500 dark:text-gray-500">
                    上次阅读到第 {pdf.lastReadPage} 页
                  </div>
                  <div className="w-full h-1 bg-gray-200 dark:bg-gray-800 rounded-full mt-1 overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{
                        width: `${(pdf.lastReadPage / pdf.pageCount) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 操作按钮 */}
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" onClick={handleOpen}>
                打开
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={isDeleting}
              >
                <Trash2 className="w-4 h-4 mr-1" />
                删除
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 删除确认对话框 */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-950 rounded-lg p-6 max-w-md w-full mx-4 border border-gray-200 dark:border-gray-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
              确认删除
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              确定要删除「{pdf.fileName}」吗？此操作无法撤销。
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
              >
                取消
              </Button>
              <Button
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-red-600 hover:bg-red-700"
              >
                {isDeleting ? '删除中...' : '确认删除'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

