/**
 * DeepSeek API 服务
 */

class DeepSeekAPI {
  constructor() {
    this.baseURL = 'https://api.deepseek.com/v1/chat/completions'
    this.apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY
  }

  /**
   * 发送消息到DeepSeek
   * @param {string} message 用户消息
   * @param {Array} context 上下文消息数组
   * @returns {Promise<string>} AI回复
   */
  async sendMessage(message, context = []) {
    if (!this.apiKey) {
      throw new Error('请在.env文件中配置VITE_DEEPSEEK_API_KEY')
    }

    try {
      const response = await fetch(this.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'deepseek-chat', // 使用DeepSeek Chat模型
          messages: [
            ...context,
            {
              role: 'user',
              content: message
            }
          ],
          max_tokens: 2000,
          temperature: 0.7,
          stream: false
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`API请求失败: ${errorData.error?.message || response.statusText}`)
      }

      const data = await response.json()
      return data.choices[0]?.message?.content || '抱歉，我无法理解您的问题。'
    } catch (error) {
      console.error('DeepSeek API 错误:', error)
      throw error
    }
  }

  /**
   * 流式发送消息到DeepSeek
   * @param {string} message 用户消息
   * @param {Array} context 上下文消息数组
   * @param {Function} onData 数据回调函数
   * @returns {Promise<void>}
   */
  async sendStreamMessage(message, context = [], onData) {
    if (!this.apiKey) {
      throw new Error('请在.env文件中配置VITE_DEEPSEEK_API_KEY')
    }

    try {
      console.log('发送流式请求到DeepSeek API...')
      const response = await fetch(this.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            ...context,
            {
              role: 'user',
              content: message
            }
          ],
          max_tokens: 2000,
          temperature: 0.7,
          stream: true
        })
      })
      
      console.log('响应状态:', response.status)
      console.log('响应头:', Object.fromEntries(response.headers.entries()))

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`API请求失败: ${errorData.error?.message || response.statusText}`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = '' // 用于处理不完整的数据块

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        // 将新数据添加到缓冲区
        buffer += decoder.decode(value, { stream: true })
        
        // 按行分割数据
        const lines = buffer.split('\n')
        
        // 保留最后一个可能不完整的行
        buffer = lines.pop() || ''

        for (const line of lines) {
          const trimmedLine = line.trim()
          
          // 调试日志（可注释掉）
          // if (trimmedLine) {
          //   console.log('收到SSE数据:', trimmedLine)
          // }
          
          if (trimmedLine.startsWith('data: ')) {
            const data = trimmedLine.slice(6).trim()
            
            // 检查结束标志
            if (data === '[DONE]') {
              console.log('流式输出完成')
              return
            }
            
            // 跳过空数据
            if (!data || data === '') {
              continue
            }

            try {
              const parsed = JSON.parse(data)
              // console.log('解析的JSON:', parsed)
              
              const content = parsed.choices?.[0]?.delta?.content
              if (content) {
                // console.log('提取的内容:', content)
                onData(content)
              }
            } catch (e) {
              console.warn('JSON解析失败:', e, '原始数据:', data)
            }
          }
        }
      }
    } catch (error) {
      console.error('DeepSeek Stream API 错误:', error)
      throw error
    }
  }
}

// 导出单例实例
export const deepseekAPI = new DeepSeekAPI()

// 导出类
export default DeepSeekAPI