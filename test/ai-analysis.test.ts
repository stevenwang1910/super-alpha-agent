import { describe, it, expect, vi } from 'vitest'
import { analyzeWithAI, AIAnalysisResult } from '../lib/url-analyzer'

// Mock extracted content for testing
const mockContent = {
  title: 'Qwen AI - 阿里云大模型',
  metaDescription: 'Qwen是阿里云开发的大规模语言模型，具备强大的自然语言处理能力。',
  ogTitle: 'Qwen AI',
  ogDescription: '阿里云大模型',
  mainContent: 'Qwen是阿里云推出的大型语言模型，支持多轮对话、文本生成、摘要、翻译等多种任务。模型参数规模达到720亿，具备强大的理解和生成能力。',
  headings: ['Qwen AI', '主要功能', '应用场景'],
  links: []
}

describe('AI Analysis Integration', () => {
  // Mock the entire openai module
  vi.mock('../lib/openai', () => {
    const mockCreate = vi.fn()
    return {
      openai: {
        chat: {
          completions: {
            create: mockCreate
          }
        }
      }
    }
  })

  it('should retry on failure (simulated)', async () => {
    const { openai } = await import('../lib/openai')
    let attemptCount = 0

    // @ts-ignore
    openai.chat.completions.create = vi.fn(async () => {
      attemptCount++
      if (attemptCount <= 2) {
        throw new Error('Simulated failure')
      }
      return {
        choices: [{ message: { content: JSON.stringify({
          name: 'Qwen AI',
          short_description: '阿里云开发的大规模语言模型',
          detailed_description: 'Qwen是阿里云推出的大型语言模型，支持多轮对话、文本生成、摘要、翻译等多种任务。模型参数规模达到720亿，具备强大的理解和生成能力。',
          key_features: ['多轮对话', '文本生成', '摘要', '翻译'],
          use_cases: ['内容创作', '代码生成', '数据分析'],
          pros: ['强大的生成能力', '多语言支持', '高效准确'],
          cons: ['需要API密钥', '部署资源要求高'],
          platform: 'Web/API',
          pricing: '付费',
          category: '开发工具',
          keywords: ['大模型', 'AI', '阿里云'],
          how_to_use: '通过API调用或Web界面使用'
        }) } }]
      }
    })

    const result = await analyzeWithAI(mockContent, 3)
    expect(attemptCount).toBe(3)
    expect(result.success).toBe(true)
    expect(result.data?.name).toBe('Qwen AI')
  }, 10000)

  it('should return error after max retries', async () => {
    const { openai } = await import('../lib/openai')

    // @ts-ignore
    openai.chat.completions.create = vi.fn(async () => {
      throw new Error('Persistent failure')
    })

    const result = await analyzeWithAI(mockContent, 2)
    expect(result.success).toBe(false)
    expect(result.error).toContain('AI分析失败')
  }, 10000)

  it('should validate structured data format', async () => {
    const { openai } = await import('../lib/openai')

    // @ts-ignore
    openai.chat.completions.create = vi.fn(async () => {
      return {
        choices: [{ message: { content: JSON.stringify({
          name: 'Qwen AI',
          // Missing required fields to trigger validation failure
        }) } }]
      }
    })

    const result = await analyzeWithAI(mockContent, 1)
    expect(result.success).toBe(false)
    expect(result.error).toContain('数据验证失败')
  }, 10000)
})