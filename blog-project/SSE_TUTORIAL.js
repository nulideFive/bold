/**
 * SSE (Server-Sent Events) 学习教程
 * 从零实现一个SSE客户端
 */

// 1. 基础SSE客户端
class SimpleSSEClient {
  async connect(url, onMessage) {
    const response = await fetch(url, {
      headers: { 'Accept': 'text/event-stream' }
    })
    
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      
      const text = decoder.decode(value)
      const lines = text.split('\n')
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          onMessage(data)
        }
      }
    }
  }
}

// 2. 带缓冲的SSE客户端（推荐）
class BufferedSSEClient {
  constructor() {
    this.buffer = ''
  }
  
  async connect(url, onMessage, onError = null) {
    try {
      const response = await fetch(url, {
        headers: { 
          'Accept': 'text/event-stream',
          'Cache-Control': 'no-cache'
        }
      })
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        
        // 🔥 关键：缓冲处理
        this.buffer += decoder.decode(value, { stream: true })
        
        // 🔥 关键：保留不完整的行
        const lines = this.buffer.split('\n')
        this.buffer = lines.pop() || ''
        
        for (const line of lines) {
          this.processLine(line.trim(), onMessage)
        }
      }
    } catch (error) {
      if (onError) onError(error)
      else console.error('SSE Error:', error)
    }
  }
  
  processLine(line, onMessage) {
    if (line.startsWith('data: ')) {
      const data = line.slice(6).trim()
      
      // 处理结束标志
      if (data === '[DONE]') {
        console.log('SSE stream finished')
        return
      }
      
      // 跳过空数据
      if (!data) return
      
      try {
        // 尝试解析JSON
        const parsed = JSON.parse(data)
        onMessage(parsed)
      } catch (e) {
        // 如果不是JSON，直接传递原始数据
        onMessage(data)
      }
    }
    // 可以扩展处理其他SSE事件类型：
    // event: 事件类型
    // id: 消息ID
    // retry: 重连间隔
  }
}

// 3. 实际使用示例
async function chatWithAI(message) {
  const client = new BufferedSSEClient()
  let fullResponse = ''
  
  await client.connect('https://api.example.com/chat', (data) => {
    // 处理接收到的数据块
    if (typeof data === 'object' && data.content) {
      const chunk = data.content
      fullResponse += chunk
      
      // 实时显示（打字机效果）
      displayChunk(chunk)
    }
  }, (error) => {
    console.error('聊天错误:', error)
  })
  
  return fullResponse
}

function displayChunk(chunk) {
  // 模拟打字机效果
  console.log('收到:', chunk)
  // 在实际应用中，这里会更新UI
}

// 4. 高级特性：自动重连
class RobustSSEClient extends BufferedSSEClient {
  constructor(maxRetries = 3, retryDelay = 1000) {
    super()
    this.maxRetries = maxRetries
    this.retryDelay = retryDelay
    this.retryCount = 0
  }
  
  async connectWithRetry(url, onMessage, onError = null) {
    try {
      await this.connect(url, onMessage, onError)
      this.retryCount = 0  // 重置重试计数
    } catch (error) {
      if (this.retryCount < this.maxRetries) {
        this.retryCount++
        console.log(`SSE连接失败，${this.retryDelay}ms后重试 (${this.retryCount}/${this.maxRetries})`)
        
        await new Promise(resolve => setTimeout(resolve, this.retryDelay))
        return this.connectWithRetry(url, onMessage, onError)
      } else {
        if (onError) onError(error)
        throw error
      }
    }
  }
}

// 5. 使用示例
const client = new RobustSSEClient()

client.connectWithRetry('/api/chat-stream', (data) => {
  console.log('AI回复片段:', data)
}, (error) => {
  console.error('连接失败:', error)
})

/**
 * 学习重点：
 * 
 * 1. 缓冲处理 - 最重要的概念
 * 2. 错误处理 - 网络不稳定的情况
 * 3. 数据格式 - JSON解析与原始文本
 * 4. 性能优化 - 避免过度回调
 * 5. 用户体验 - 打字机效果实现
 */