import { NextRequest, NextResponse } from 'next/server';
import { AddCardRequest, AddCardResponse } from '@/lib/pdf/card-types';
import {type CardType} from '@/lib/pdf/card-types';
/**
   * 根据文本内容确定卡片类型
   * 要求 llm 返回：
   * type：word，sentence，paragraph
   * type = word
   *   summary: 单词意思
   *   details: 单词发音（美音/英音），词性，意思，词根
   * type = sentence
   *   summary: 句子意译
   *   details: 直译，意译，重点词解析
   * type = paragraph
   *   summary: 段落概括
   *   details: 段落概括，原文翻译，重点词解析
   *   
   * 先直接返回文本
   * 再想想怎么返回结构化文本
   */
function determineCardType(text: string): CardType {
  const wordCount = text.trim().split(/\s+/).length
  if (wordCount === 1) return "word"
  if (text.includes("\n") || wordCount > 20) return "paragraph"
  return "sentence"
}

/**
 * 生成卡片摘要
 */
function generateSummary(text: string): string {
  const trimmedText = text.trim();
  
  if (trimmedText.length <= 50) {
    return trimmedText;
  }
  
  return trimmedText.substring(0, 50) + '...';
}

function genPromptByCardType(text:string, cardType: CardType): string {
  const promptSet: Record<CardType, string> = {
    word: `你是一个非常懂中文和英文的专家，这个一个单词 "${text}"，请给出单词意思、发音（美音/英音）、词性、词根等信息`,
    sentence: `请返回句子 "${text}" 的意译`,
    paragraph: `请返回段落 "${text}" 的概括`,
    default: `你是一个非常懂中文和英文的专家，请你给出文本 "${text}" 的中文翻译`
  };
  return promptSet[cardType];
}

export async function POST(request: NextRequest) {
  try {
    const body: AddCardRequest = await request.json();
    const { text } = body;
    
    const wordCount = text.trim().split(/\s+/).length;
    const type = determineCardType(text);
    const prompt = genPromptByCardType(text, type);

    // 调用硅基流动 API
    const apiUrl = 'https://api.siliconflow.cn/v1/chat/completions';
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.SILICONFLOW_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'Qwen/QwQ-32B',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 512,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`LLM API 请求失败: ${response.statusText}`);
    }

    const result = await response.json();
    const cardContent = result.choices?.[0]?.message?.content?.trim() || '';

    const cardInfo = {
      id: `card_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      content: text,
      summary: cardContent,
      details: cardContent,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: cardInfo,
    });

  } catch (error) {
    console.error('添加卡片失败:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '未知错误',
    }, { status: 500 });
  }
}
