/**
 * 卡片面板组件
 * 显示在PDF阅读器右侧的卡片区域
 */

"use client";

import { useState } from 'react';
import { CardInfo } from '@/lib/pdf/card-types';
import { Button } from '@workspace/ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { Badge } from '@workspace/ui/components/badge';
import { X, Expand, Minimize, Clock, Type, FileText, AlignLeft } from 'lucide-react';

interface CardPanelProps {
  cards: CardInfo[];
  onRemoveCard: (cardId: string) => void;
  onClearAll: () => void;
}

interface CardItemProps {
  card: CardInfo;
  onRemove: (cardId: string) => void;
  onExpand: (card: CardInfo) => void;
}

function CardItem({ card, onRemove, onExpand }: CardItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getCardIcon = (type: string) => {
    switch (type) {
      case 'word':
        return <Type className="w-4 h-4" />;
      case 'sentence':
        return <FileText className="w-4 h-4" />;
      case 'paragraph':
        return <AlignLeft className="w-4 h-4" />;
      default:
        return <Type className="w-4 h-4" />;
    }
  };

  const getCardTypeColor = (type: string) => {
    switch (type) {
      case 'word':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'sentence':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'paragraph':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getCardTypeLabel = (type: string) => {
    switch (type) {
      case 'word':
        return '单词';
      case 'sentence':
        return '句子';
      case 'paragraph':
        return '段落';
      default:
        return '未知';
    }
  };

  return (
    <Card className="mb-3 border border-gray-200 dark:border-gray-700">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getCardIcon(card.type)}
            <Badge className={getCardTypeColor(card.type)}>
              {getCardTypeLabel(card.type)}
            </Badge>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onExpand(card)}
              className="h-6 w-6 p-0"
            >
              <Expand className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRemove(card.id)}
              className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {card.content}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {card.summary}
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <Clock className="w-3 h-3" />
            <span>{new Date(card.createdAt).toLocaleTimeString('zh-CN')}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function CardPanel({ cards, onRemoveCard, onClearAll }: CardPanelProps) {
  const [expandedCard, setExpandedCard] = useState<CardInfo | null>(null);

  const handleExpandCard = (card: CardInfo) => {
    setExpandedCard(card);
  };

  const handleCloseExpanded = () => {
    setExpandedCard(null);
  };

  // 展开的卡片覆盖整个面板
  if (expandedCard) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                {expandedCard.type === 'word' ? '单词' : 
                 expandedCard.type === 'sentence' ? '句子' : '段落'}
              </Badge>
              <span className="font-medium">卡片详情</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCloseExpanded}
              className="h-8 w-8 p-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="p-4 overflow-y-auto max-h-[calc(80vh-80px)]">
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                  选中内容
                </h3>
                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded border">
                  {expandedCard.content}
                </div>
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                  详细分析
                </h3>
                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded border whitespace-pre-wrap">
                  {expandedCard.details}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            卡片区域
          </h2>
          {cards.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              className="text-red-500 hover:text-red-700"
            >
              清空
            </Button>
          )}
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          选中文本后按 'i' 键创建卡片
        </p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        {cards.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 py-8">
            <Type className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>暂无卡片</p>
            <p className="text-xs mt-1">选中文本后按 'i' 键创建</p>
          </div>
        ) : (
          <div>
            {cards.map((card) => (
              <CardItem
                key={card.id}
                card={card}
                onRemove={onRemoveCard}
                onExpand={handleExpandCard}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
