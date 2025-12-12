import { test, expect } from 'vitest'
import { validateURL, scrapeWebPage } from '../lib/url-analyzer'

test('validateURL should validate and normalize URLs', () => {
  // Test valid URL
  const validResult = validateURL('https://example.com')
  expect(validResult.isValid).toBe(true)
  expect(validResult.url).toBe('https://example.com/')
  
  // Test invalid URL
  const invalidResult = validateURL('not-a-url')
  expect(invalidResult.isValid).toBe(false)
  expect(invalidResult.error).toBe('无效的URL格式')
  
  // Test URL with wrong protocol
  const protocolResult = validateURL('ftp://example.com')
  expect(protocolResult.isValid).toBe(false)
  expect(protocolResult.error).toBe('只允许http或https协议')
})

test('scrapeWebPage should handle invalid URLs', async () => {
  const result = await scrapeWebPage('not-a-url')
  expect(result.success).toBe(false)
  expect(result.error).toBe('无效的URL格式')
})

test('scrapeWebPage should handle non-existent domains', async () => {
  const result = await scrapeWebPage('https://this-domain-does-not-exist-at-all.com', { timeout: 5000 })
  expect(result.success).toBe(false)
  // Check for any error message, not specific one
  expect(result.error).toBeDefined()
}, 10000)

test('scrapeWebPage should handle network errors gracefully', async () => {
  // Test with a URL that will timeout quickly
  const result = await scrapeWebPage('https://example.com:12345', { timeout: 1000 })
  expect(result.success).toBe(false)
  expect(result.error).toContain('超时')
}, 5000)

// Skip the actual scraping test if network is not available
// This test can be run manually when network is available
test.skip('scrapeWebPage should successfully scrape a valid website when network is available', async () => {
  const result = await scrapeWebPage('https://example.com', { timeout: 10000 })
  expect(result.success).toBe(true)
  expect(result.html).toBeDefined()
  expect(result.html).toContain('Example Domain')
}, 15000)