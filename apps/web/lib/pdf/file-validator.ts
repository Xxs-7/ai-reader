/**
 * 文件校验工具
 */

import type { ValidationResult } from './types'

// 最大文件大小：50MB
const MAX_FILE_SIZE = 50 * 1024 * 1024

export class FileValidator {
  /**
   * 校验文件类型
   */
  static validateFileType(file: File): boolean {
    // 检查文件扩展名
    const fileName = file.name.toLowerCase()
    if (!fileName.endsWith('.pdf')) {
      return false
    }

    // 检查 MIME 类型
    if (file.type && file.type !== 'application/pdf') {
      return false
    }

    return true
  }

  /**
   * 校验文件大小
   */
  static validateFileSize(file: File, maxSize: number = MAX_FILE_SIZE): boolean {
    return file.size <= maxSize
  }

  /**
   * 综合校验
   */
  static validate(file: File): ValidationResult {
    // 检查文件类型
    if (!this.validateFileType(file)) {
      return {
        valid: false,
        error: '仅支持 PDF 文件格式',
      }
    }

    // 检查文件大小
    if (!this.validateFileSize(file)) {
      return {
        valid: false,
        error: `文件大小超过 ${MAX_FILE_SIZE / 1024 / 1024}MB 限制`,
      }
    }

    return { valid: true }
  }

  /**
   * 格式化文件大小
   */
  static formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`
    } else if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`
    } else {
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    }
  }
}

