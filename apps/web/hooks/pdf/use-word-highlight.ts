/**
 * 单词高亮模式 Hook
 * 监听键盘事件，切换单词选中模式
 */

'use client'

import { useState, useEffect, useCallback } from 'react'

export function useWordHighlight() {
  const [isWordHighlightMode, setIsWordHighlightMode] = useState(false)

  // 切换模式
  const toggleWordHighlightMode = useCallback(() => {
    setIsWordHighlightMode(prev => !prev)
  }, [])

  // 监听键盘事件
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // 按下 'i' 键切换模式（忽略输入框等）
      if (event.key === 'i' && 
          event.target instanceof HTMLElement && 
          event.target.tagName !== 'INPUT' && 
          event.target.tagName !== 'TEXTAREA' &&
          !event.target.isContentEditable) {
        event.preventDefault()
        toggleWordHighlightMode()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggleWordHighlightMode])

  return {
    isWordHighlightMode,
    toggleWordHighlightMode,
  }
}

