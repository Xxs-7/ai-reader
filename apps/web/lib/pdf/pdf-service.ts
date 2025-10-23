/**
 * PDF 处理服务
 */

import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist'

// 动态导入 pdfjs，仅在客户端环境
let pdfjsLib: typeof import('pdfjs-dist') | null = null

if (typeof window !== 'undefined') {
  import('pdfjs-dist').then((module) => {
    pdfjsLib = module
    // 使用 unpkg CDN，更可靠
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`
  })
}

export class PdfService {
  private document: PDFDocumentProxy | null = null

  /**
   * 加载 PDF 文档
   */
  async loadDocument(arrayBuffer: ArrayBuffer): Promise<PDFDocumentProxy> {
    if (!pdfjsLib) {
      // 如果还未加载，等待动态导入
      const module = await import('pdfjs-dist')
      pdfjsLib = module
      // 使用 unpkg CDN，更可靠
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`
    }

    try {
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer })
      this.document = await loadingTask.promise
      return this.document
    } catch (error) {
      console.error('加载 PDF 失败:', error)
      throw new Error('PDF 文件已损坏或格式不正确')
    }
  }

  /**
   * 获取页面
   */
  async getPage(pageNumber: number): Promise<PDFPageProxy> {
    if (!this.document) {
      throw new Error('PDF 文档未加载')
    }
    return await this.document.getPage(pageNumber)
  }

  /**
   * 渲染页面到 Canvas
   */
  async renderPage(
    page: PDFPageProxy,
    canvas: HTMLCanvasElement,
    scale: number = 1.0
  ): Promise<void> {
    // 获取设备像素比，用于高 DPI 屏幕
    const devicePixelRatio = window.devicePixelRatio || 1
    const viewport = page.getViewport({ scale: scale * devicePixelRatio })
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

    try {
      await page.render(renderContext).promise
    } catch (error) {
      console.error('渲染页面失败:', error)
      throw new Error('渲染页面失败')
    }
  }

  /**
   * 获取页面文本内容
   */
  async getPageText(page: PDFPageProxy): Promise<string> {
    try {
      const textContent = await page.getTextContent()
      return textContent.items
        .map((item: any) => item.str)
        .join(' ')
    } catch (error) {
      console.error('获取文本失败:', error)
      return ''
    }
  }

  /**
   * 生成缩略图
   */
  async generateThumbnail(page: PDFPageProxy, width: number = 200): Promise<string> {
    try {
      // 计算缩放比例
      const viewport = page.getViewport({ scale: 1.0 })
      const scale = width / viewport.width

      // 创建临时 Canvas
      const canvas = document.createElement('canvas')
      await this.renderPage(page, canvas, scale)

      // 转换为 base64
      return canvas.toDataURL('image/jpeg', 0.7)
    } catch (error) {
      console.error('生成缩略图失败:', error)
      return ''
    }
  }

  /**
   * 获取文档信息
   */
  async getDocumentInfo() {
    if (!this.document) {
      throw new Error('PDF 文档未加载')
    }

    const metadata = await this.document.getMetadata()
    return {
      numPages: this.document.numPages,
      metadata: metadata.info,
    }
  }

  /**
   * 清理资源
   */
  cleanup(): void {
    if (this.document) {
      this.document.destroy()
      this.document = null
    }
  }

  /**
   * 获取当前文档
   */
  getDocument(): PDFDocumentProxy | null {
    return this.document
  }
}

// 工具函数：计算适应宽度的缩放比例
export function calculateFitWidthScale(
  page: PDFPageProxy,
  containerWidth: number
): number {
  const viewport = page.getViewport({ scale: 1.0 })
  return containerWidth / viewport.width
}

// 工具函数：计算适应页面的缩放比例
export function calculateFitPageScale(
  page: PDFPageProxy,
  containerWidth: number,
  containerHeight: number
): number {
  const viewport = page.getViewport({ scale: 1.0 })
  const scaleX = containerWidth / viewport.width
  const scaleY = containerHeight / viewport.height
  return Math.min(scaleX, scaleY)
}

