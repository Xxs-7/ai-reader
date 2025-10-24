/**
 * 卡片服务 - 处理卡片相关的API调用
 */

import { CardInfo, AddCardRequest, AddCardResponse } from './card-types';

class CardService {
  private baseUrl = '/api/v1/card';

  /**
   * 添加卡片
   */
  async addCard(request: AddCardRequest): Promise<AddCardResponse> {
    try {
      // 调用内部 API 路由
      const response = await fetch('/api/card', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`API 请求失败: ${response.statusText}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('添加卡片失败:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误',
      };
    }
  }
}

export const cardService = new CardService();
