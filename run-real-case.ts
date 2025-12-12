#!/usr/bin/env ts-node

/**
 * 真实案例运行脚本
 * 抓取一个实际网站并生成AI Agent分析报表
 */

import dotenv from 'dotenv'
import { validateURL, scrapeWebPage, parseHTML, analyzeWithAI, validateAgentData } from './lib/url-analyzer'
import { ExtractedContent, AgentData } from './lib/url-analyzer'

// 加载.env文件
dotenv.config()

// 检查环境变量
if (!process.env.OPENAI_API_KEY) {
  console.error('错误：请在.env文件中配置OPENAI_API_KEY')
  console.error('请从OpenRouter获取API密钥：https://openrouter.ai/')
  process.exit(1)
}

// 配置要分析的URL
const TARGET_URL = 'https://chat.openai.com'

// 格式化输出
function printReport(title: string, data: any) {
  console.log(`\n=== ${title} ===`)
  console.log(JSON.stringify(data, null, 2))
}

async function runRealCase() {
  console.log('=== 真实案例分析开始 ===')
  console.log(`目标URL: ${TARGET_URL}`)
  
  try {
    // 1. URL验证
    console.log('\n1. 正在验证URL...')
    const urlValidation = validateURL(TARGET_URL)
    if (!urlValidation.isValid) {
      console.error(`URL验证失败: ${urlValidation.error}`)
      return
    }
    console.log(`URL验证通过: ${urlValidation.url}`)
    
    // 2. 网页抓取
    console.log('\n2. 正在抓取网页...')
    const scrapeResult = await scrapeWebPage(TARGET_URL)
    if (!scrapeResult.success || !scrapeResult.html) {
      console.error(`网页抓取失败: ${scrapeResult.error}`)
      return
    }
    console.log(`网页抓取成功，HTML长度: ${scrapeResult.html.length} 字符`)
    
    // 3. HTML解析
    console.log('\n3. 正在解析HTML...')
    const extractedContent = parseHTML(scrapeResult.html)
    printReport('提取的内容', extractedContent)
    
    // 4. AI分析
    console.log('\n4. 正在进行AI分析...')
    const aiResult = await analyzeWithAI(extractedContent)
    if (!aiResult.success || !aiResult.data) {
      console.error(`AI分析失败: ${aiResult.error}`)
      return
    }
    printReport('AI分析结果', aiResult.data)
    
    // 5. 数据验证
    console.log('\n5. 正在验证数据...')
    const validationResult = validateAgentData(aiResult.data)
    if (!validationResult.success) {
      console.error(`数据验证失败: ${validationResult.errors?.join(', ')}`)
      return
    }
    console.log('数据验证通过')
    
    // 6. 生成最终报表
    console.log('\n=== 最终分析报表 ===')
    const finalReport = {
      url: urlValidation.url,
      title: extractedContent.title,
      metaDescription: extractedContent.metaDescription,
      agentData: validationResult.data
    }
    
    console.log(JSON.stringify(finalReport, null, 2))
    
    console.log('\n=== 分析完成 ===')
    
  } catch (error) {
    console.error(`分析过程中发生错误: ${error}`)
  }
}

// 运行案例
runRealCase()
