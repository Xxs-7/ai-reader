/**
 * 选中文本管理 Hook
 * 处理文本选择、键盘事件和卡片创建
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { CardInfo } from '@/lib/pdf/card-types';
import { cardService } from '@/lib/pdf/card-service';

interface UseTextSelectionOptions {
  containerRef: React.RefObject<HTMLElement>;
  onCardCreated?: (card: CardInfo) => void;
}

export function useTextSelection(options?: UseTextSelectionOptions) {
  const {containerRef} = options || {};

  const [selectedText, setSelectedText] = useState<string>('');
  const [isCreatingCard, setIsCreatingCard] = useState(false);
  const [lastCreatedCard, setLastCreatedCard] = useState<CardInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const selectionRef = useRef<Selection | null>(null);

  /**
   * 获取当前选中的文本
   */
  const getSelectedText = useCallback((): string => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      return '';
    }
    
    const text = selection.toString().trim();
    return text;
  }, []);

  /**
   * 保存当前选择状态
   */
  const saveSelection = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      selectionRef.current = selection;
      const text = selection.toString().trim();
      setSelectedText(text);
      return text;
    }
    return '';
  }, []);

  /**
   * 清除选择状态
   */
  const clearSelection = useCallback(() => {
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
    }
    setSelectedText('');
    selectionRef.current = null;
  }, []);

  /**
   * 创建卡片
   */
  const createCard = useCallback(async (text?: string) => {
    const textToProcess = text || selectedText;
    
    if (!textToProcess) {
      setError('请先选择文本');
      return null;
    }

    setIsCreatingCard(true);
    setError(null);

    try {
      const response = await cardService.addCard({ text: textToProcess });
      
      if (response.success && response.data) {
        setLastCreatedCard(response.data);
        options?.onCardCreated?.(response.data);
        clearSelection();
        return response.data;
      } else {
        setError(response.error || '创建卡片失败');
        return null;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '创建卡片时发生未知错误';
      setError(errorMessage);
      return null;
    } finally {
      setIsCreatingCard(false);
    }
  }, [selectedText, options, clearSelection]);

  /**
   * 处理键盘事件
   */
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // 如果事件不是来自 containerRef 内部，则 return
    
    // 检查是否按下了 'i' 键
    if (event.key === 'i' || event.key === 'I') {
      // 检查是否有选中的文本
      const currentSelection = getSelectedText();
      if (currentSelection) {
        event.preventDefault();
        createCard(currentSelection);
      }
    }
  }, [containerRef,getSelectedText, createCard]);

  /**
   * 处理选择变化
   */
  const handleSelectionChange = useCallback((event: Event) => {
    const selection = document.getSelection()
    const text = getSelectedText();

    if (text.length === 0) {
      setSelectedText(text)
    }
    if (!selection || !(containerRef && containerRef?.current)) return

    const range = selection.getRangeAt(0)
    const container = containerRef.current
    // 判断选区是否在 container 内
    const isInContainer =
      container.contains(range.startContainer) &&
      container.contains(range.endContainer)

    if (!isInContainer) return

    // ✅ 到这里说明选区在目标区域内
 
    setSelectedText(text);
    
    // 如果没有选中文本，清除错误状态
    if (!text) {
      setError(null);
    }
  }, [containerRef,getSelectedText]);

  /**
   * 设置事件监听器
   */
  useEffect(() => {
    // 添加键盘事件监听
    document.addEventListener('keydown', handleKeyDown);
    
    // 添加选择变化监听
    document.addEventListener('selectionchange', handleSelectionChange);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, [handleKeyDown, handleSelectionChange]);

  return {
    containerRef,
    selectedText,
    isCreatingCard,
    lastCreatedCard,
    error,
    getSelectedText,
    saveSelection,
    clearSelection,
    createCard,
  };
}
