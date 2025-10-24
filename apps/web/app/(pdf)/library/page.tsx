/**
 * PDF 列表页面
 */

'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, Search, Loader2, BookOpen } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { PdfListItem } from '@/components/pdf/pdf-list-item'
import { usePdfStorage } from '@/hooks/pdf/use-pdf-storage'

export default function LibraryPage() {
  const router = useRouter()
  const { pdfs, isLoading, deletePdf } = usePdfStorage()
  const [searchQuery, setSearchQuery] = useState('')

  const handleUpload = () => {
    router.push('/upload')
  }

  const handleDelete = async (id: string) => {
    await deletePdf(id)
  }

  // 过滤搜索
  const filteredPdfs = pdfs.filter((pdf) =>
    pdf.fileName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      <div className="container mx-auto px-4 py-8">
        {/* 头部 */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
                <BookOpen className="w-8 h-8 text-primary" />
                我的书库
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                已上传 {pdfs.length} 个 PDF 文件
              </p>
            </div>
            <Button onClick={handleUpload} size="lg">
              <Upload className="w-4 h-4 mr-2" />
              上传 PDF
            </Button>
          </div>

          {/* 搜索栏 */}
          {pdfs.length > 0 && (
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索文件名..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
              />
            </div>
          )}
        </div>

        {/* 内容区域 */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">加载中...</p>
            </div>
          </div>
        ) : pdfs.length === 0 ? (
          // 空状态
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-gray-900 flex items-center justify-center mb-6">
              <BookOpen className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              还没有上传任何 PDF 文件
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              上传你的第一个 PDF 文件，开始 AI 辅助阅读
            </p>
            <Button onClick={handleUpload}>
              <Upload className="w-4 h-4 mr-2" />
              上传 PDF
            </Button>
          </div>
        ) : filteredPdfs.length === 0 ? (
          // 搜索无结果
          <div className="flex flex-col items-center justify-center py-20">
            <Search className="w-12 h-12 text-gray-400 mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              没有找到匹配的文件
            </p>
          </div>
        ) : (
          // PDF 列表
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredPdfs.map((pdf) => (
              <PdfListItem key={pdf.id} pdf={pdf} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

