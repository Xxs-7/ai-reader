/**
 * PDF 上传页面
 */

import { PdfUploader } from '@/components/pdf/pdf-uploader'

export default function UploadPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            上传 PDF 文件
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            开始你的 AI 辅助阅读之旅
          </p>
        </div>

        <PdfUploader />
      </div>
    </div>
  )
}

