/**
 * PDF 单词高亮层组件
 * 提取文本、计算单词边界、渲染可交互的单词高亮层
 */

'use client'

import { useState, useEffect, useRef } from 'react'
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist'

interface WordBound {
  word: string
  x: number
  y: number
  width: number
  height: number
}

interface WordHighlightLayerProps {
  pdfDocument: PDFDocumentProxy | null
  pageNumber: number
  scale: number
  isActive: boolean
}

export function WordHighlightLayer({
  pdfDocument,
  pageNumber,
  scale,
  isActive,
}: WordHighlightLayerProps) {
  const [words, setWords] = useState<WordBound[]>([])
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  // 提取文本并计算单词边界
  useEffect(() => {
    // 确保在客户端环境执行
    if (typeof window === 'undefined') return
    
    if (!pdfDocument || !isActive) {
      setWords([])
      return
    }

    let isCancelled = false

    const extractWords = async () => {
      try {
        const page: PDFPageProxy = await pdfDocument.getPage(pageNumber)
        const viewport = page.getViewport({ scale })
        const textContent = await page.getTextContent()

        // 创建离屏 canvas 用于测量文本
        if (!canvasRef.current) {
          canvasRef.current = document.createElement('canvas')
        }
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const extractedWords: WordBound[] = []

        // 遍历每个文本项
        textContent.items.forEach((item) => {
          if (!('str' in item)) return
          const textItem = item as any

          const text = textItem.str.trim()
          if (!text) return

          // 获取文本项的变换矩阵
          const tx = textItem.transform
          const fontSize = Math.sqrt(tx[2] * tx[2] + tx[3] * tx[3])
          const fontName = textItem.fontName || 'sans-serif'

          // 设置字体
          ctx.font = `${fontSize}px ${fontName}`

          // 将 PDF 坐标转换为 viewport 坐标
          const x = tx[4]
          const y = tx[5]

          // PDF 坐标系 Y 轴向上，需要转换
          const domX = x * scale
          const domY = (viewport.height - y - fontSize) * scale

          // 按空格和标点符号拆分单词
          const wordPattern = /\S+/g
          let match: RegExpExecArray | null
          let currentX = domX

          while ((match = wordPattern.exec(text)) !== null) {
            const word = match[0]
            const startIndex = match.index

            // 计算单词前面的文本宽度
            const beforeText = text.substring(0, startIndex)
            const beforeWidth = ctx.measureText(beforeText).width * scale

            // 计算单词宽度
            const wordWidth = ctx.measureText(word).width * scale

            extractedWords.push({
              word,
              x: domX + beforeWidth,
              y: domY,
              width: wordWidth,
              height: fontSize * scale,
            })
          }
        })

        if (!isCancelled) {
          setWords(extractedWords)
        }
      } catch (err) {
        console.error('提取单词失败:', err)
        if (!isCancelled) {
          setWords([])
        }
      }
    }

    extractWords()

    return () => {
      isCancelled = true
    }
  }, [pdfDocument, pageNumber, scale, isActive])

  // 如果模式未激活，不渲染
  if (!isActive || words.length === 0) {
    return null
  }

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 10 }}
    >
      {words.map((wordBound, index) => (
        <div
          key={`${wordBound.word}-${index}`}
          className="absolute pointer-events-auto cursor-pointer transition-colors duration-100"
          style={{
            left: `${wordBound.x}px`,
            top: `${wordBound.y}px`,
            width: `${wordBound.width}px`,
            height: `${wordBound.height}px`,
            backgroundColor:
              hoveredIndex === index
                ? 'rgba(255, 235, 59, 0.6)'
                : 'transparent',
            borderRadius: '2px',
          }}
          onMouseEnter={() => setHoveredIndex(index)}
          onMouseLeave={() => setHoveredIndex(null)}
          onClick={() => {
            console.log('Clicked word:', wordBound.word)
            // 这里可以触发翻译、词典查询等操作
          }}
          title={wordBound.word}
        />
      ))}
    </div>
  )
}

