/**
 * 卡片相关类型定义
 */

export type CardType = 'word' | 'sentence' | 'paragraph' | 'default';

export interface CardInfo {
  id: string;
  type: CardType;
  content: string;
  summary: string;
  details: string;
  createdAt: string;
}

export interface AddCardRequest {
  text: string;
}

export interface AddCardResponse {
  success: boolean;
  data?: CardInfo;
  error?: string;
}
