<template>
  <div class="ai-floating-container">
    <!-- 悬浮按钮 -->
    <div 
      class="ai-floating-button"
      :class="{ expanded: isExpanded }"
      @click="togglePanel"
    >
      <!-- 脉冲动效背景 -->
      <div class="pulse-bg"></div>
      
      <!-- 按钮内容 -->
      <div class="button-content">
        <RobotOutlined class="ai-icon" />
        <span class="ai-text">AI</span>
      </div>
      
      <!-- 提示文字 -->
      <div class="tooltip" v-if="!isExpanded">
        智能助手
      </div>
    </div>

    <!-- 全屏背景遮罩 -->
    <div v-if="isExpanded && isFullscreen" class="fullscreen-backdrop" @click="toggleFullscreen"></div>
    
    <!-- 对话面板 -->
    <transition name="panel-slide">
      <div v-if="isExpanded" class="ai-chat-panel" :class="{ 'fullscreen': isFullscreen, 'ai-fullscreen-mode': isFullscreen }">
        <!-- 面板头部 -->
        <div class="panel-header">
          <div class="header-content">
            <div class="ai-avatar">
              <RobotOutlined />
            </div>
            <div class="ai-info">
              <h4>AI 智能助手</h4>
              <p>{{ getContextMessage() }}</p>
            </div>
          </div>
          <div class="header-actions">
            <a-button 
              type="text" 
              size="small" 
              @click="toggleFullscreen"
              class="expand-btn"
              :title="isFullscreen ? '退出全屏' : '全屏模式'"
            >
              <CompressOutlined v-if="isFullscreen" />
              <ExpandOutlined v-else />
            </a-button>
            <a-button 
              type="text" 
              size="small" 
              @click="clearHistory"
              class="clear-btn"
              title="清除聊天记录"
            >
              <DeleteOutlined />
            </a-button>
            <a-button 
              type="text" 
              size="small" 
              @click="togglePanel"
              class="close-btn"
            >
              <CloseOutlined />
            </a-button>
          </div>
        </div>

        <!-- 聊天消息区域 -->
        <div class="chat-messages" ref="messagesContainer" @scroll="handleScroll">
          <div 
            v-for="(message, index) in messages" 
            :key="index"
            class="message-item"
            :class="{ 'user-message': message.isUser, 'ai-message': !message.isUser }"
          >
            <div class="message-avatar">
              <UserOutlined v-if="message.isUser" />
              <RobotOutlined v-else />
            </div>
            <div class="message-content">
              <div class="message-bubble">
                <div 
                  v-if="message.isTyping" 
                  class="typing-effect markdown-content"
                  v-html="message.renderedContent || message.content"
                ></div>
                <div 
                  v-else 
                  class="markdown-content" 
                  v-html="message.renderedContent || renderMarkdown(message.content)"
                ></div>
              </div>
              <div class="message-time">{{ formatTime(message.timestamp) }}</div>
            </div>
          </div>
          
          <!-- AI思考中状态 -->
          <div v-if="isThinking" class="thinking-indicator">
            <div class="thinking-avatar">
              <RobotOutlined />
            </div>
            <div class="thinking-content">
              <div class="thinking-animation">
                <div class="gear-icon">
                  <SettingOutlined class="rotating" />
                </div>
                <span>思考中...</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 快捷建议 -->
        <div v-if="quickSuggestions.length > 0" class="quick-suggestions">
          <div class="suggestions-header">
            <div class="suggestions-title">💡 你可以这样提问</div>
            <a-button 
              type="text" 
              size="small" 
              @click="refreshSuggestions"
              class="refresh-btn"
              title="换一批话题"
            >
              <ReloadOutlined />
            </a-button>
          </div>
          <div class="suggestions-list">
            <a-tag 
              v-for="(suggestion, index) in quickSuggestions" 
              :key="index"
              @click="!isStreaming && !isThinking ? sendMessage(suggestion) : null"
              class="suggestion-tag"
              :class="{ 'disabled': isStreaming || isThinking }"
            >
              {{ suggestion }}
            </a-tag>
          </div>
        </div>

        <!-- 输入区域 -->
        <div class="input-area">
          <div class="input-wrapper">
            <a-input
              v-model:value="inputText"
              placeholder="向AI助手提问..."
              @keydown.enter="handleSend"
              class="message-input"
              :disabled="isThinking || isStreaming"
            />
            <a-button 
              type="primary" 
              @click="handleSend"
              :loading="isThinking || isStreaming"
              :disabled="isStreaming"
              class="send-btn"
            >
              <SendOutlined v-if="!isThinking" />
            </a-button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import { 
  RobotOutlined, 
  UserOutlined, 
  CloseOutlined, 
  SendOutlined,
  SettingOutlined,
  DeleteOutlined,
  ReloadOutlined,
  ExpandOutlined,
  CompressOutlined
} from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import { deepseekAPI } from '@/api/deepseek'
import MarkdownIt from 'markdown-it'

export default {
  name: 'AIFloatingButton',
  components: {
    RobotOutlined,
    UserOutlined,
    CloseOutlined,
    SendOutlined,
    SettingOutlined,
    DeleteOutlined,
    ReloadOutlined,
    ExpandOutlined,
    CompressOutlined
  },
  setup() {
    const route = useRoute()
    
    // 初始化markdown渲染器
    const md = new MarkdownIt({
      html: true,
      linkify: true,
      typographer: true,
      breaks: true // 支持换行符转为<br>
    })
    
    // 响应式数据
    const isExpanded = ref(false)
    const isFullscreen = ref(false)
    const inputText = ref('')
    const messages = ref([])
    const isThinking = ref(false)
    const isStreaming = ref(false)
    const isUserScrolling = ref(false)
    const messagesContainer = ref(null)
    
    // 本地存储key
    const STORAGE_KEY = 'ai_chat_messages'
    
    // 渲染markdown内容
    const renderMarkdown = (text) => {
      if (!text) return ''
      return md.render(text)
    }
    
    // 保存消息到本地存储
    const saveMessages = () => {
      try {
        const messagesData = {
          messages: messages.value.filter(msg => !msg.isTyping), // 过滤掉正在打字的消息
          timestamp: new Date().toISOString()
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(messagesData))
      } catch (error) {
        console.warn('保存对话记录失败:', error)
      }
    }
    
    // 从本地存储加载消息
    const loadMessages = () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY)
        if (saved) {
          const messagesData = JSON.parse(saved)
          if (messagesData.messages && Array.isArray(messagesData.messages)) {
            // 为历史消息添加渲染内容
            messages.value = messagesData.messages.map(msg => ({
              ...msg,
              renderedContent: !msg.isUser ? renderMarkdown(msg.content) : null
            }))
            return true
          }
        }
      } catch (error) {
        console.warn('加载对话记录失败:', error)
      }
      return false
    }
    
    // 清除历史记录
    const clearHistory = () => {
      messages.value = []
      localStorage.removeItem(STORAGE_KEY)
      
      // 清除后重新显示AI推荐
      nextTick(() => {
        if (isExpanded.value) {
          addWelcomeMessage()
        }
      })
    }
    
    // 技术话题建议池
    const techTopics = [
      // 前端技术
      '如何快速入门Vue 3',
      'React的发展史和未来趋势',
      'TypeScript相比JavaScript的优势',
      'CSS Grid和Flexbox的使用场景',
      '前端性能优化的最佳实践',
      'Webpack和Vite的区别',
      '推荐一些前端学习资源',
      
      // 后端技术
      'Node.js适合什么类型的项目',
      'Python和Java在后端开发中的选择',
      'Docker容器化的优势',
      '微服务架构的设计原则',
      'Redis和MySQL的使用场景',
      'RESTful API设计规范',
      
      // 技术趋势
      'AI大模型对程序员的影响',
      '低代码平台的发展现状',
      '云原生技术的核心概念',
      '区块链技术的实际应用',
      '5G技术对前端开发的影响',
      
      // 学习和职业
      '程序员如何保持技术竞争力',
      '推荐一些优质的技术博客',
      '如何选择适合的编程语言',
      '技术面试准备策略',
      '开源项目参与指南',
      
      // 工具和效率
      'Git工作流的最佳实践',
      'VS Code必备插件推荐',
      '代码规范工具配置',
      '自动化测试入门指南',
      '项目管理工具对比'
    ]
    
    // 动态技术话题建议
    const quickSuggestions = ref([])
    
    // 生成新的话题建议
    const generateSuggestions = () => {
      const shuffled = [...techTopics].sort(() => Math.random() - 0.5)
      quickSuggestions.value = shuffled.slice(0, 4)
    }
    
    // 刷新建议
    const refreshSuggestions = () => {
      generateSuggestions()
    }
    
    // 获取上下文消息
    const getContextMessage = () => {
      const currentPath = route.path
      
      if (currentPath === '/') {
        return '我可以帮你导航和推荐内容'
      } else if (currentPath === '/articles') {
        return '我可以帮你筛选和搜索文章'
      } else if (currentPath.startsWith('/article/')) {
        return '我可以解释内容和推荐相关文章'
      } else if (currentPath === '/about') {
        return '我可以介绍作者信息和项目'
      }
      
      return '有什么可以帮助您的吗？'
    }
    
    // 为AI获取页面上下文信息
    const getPageContextForAI = (path) => {
      if (path === '/') {
        return '博客首页，用户可能想了解最新文章、热门内容或网站功能'
      } else if (path === '/articles') {
        return '文章列表页，用户正在浏览所有文章，可能需要筛选、搜索或分类查看'
      } else if (path.startsWith('/article/')) {
        return '具体文章详情页，用户正在阅读技术文章，可能需要解释术语、推荐相关文章'
      } else if (path === '/about') {
        return '关于页面，用户想了解作者背景、技能或联系方式'
      } else if (path === '/contact') {
        return '联系页面，用户可能想获取联系方式或反馈建议'
      } else if (path === '/tags') {
        return '标签页面，用户想通过标签查找相关文章'
      } else if (path === '/categories') {
        return '分类页面，用户想按分类浏览文章'
      }
      
      return '博客网站的某个页面，用户正在浏览内容'
    }
    
    // 切换面板显示
    const togglePanel = () => {
      isExpanded.value = !isExpanded.value
      
      // 首次打开时加载历史记录
      if (isExpanded.value) {
        nextTick(() => {
          // 如果没有历史记录，则发送欢迎消息
          if (messages.value.length === 0) {
            addWelcomeMessage()
          } else {
            // 有历史记录时滚动到底部
            scrollToBottom()
          }
        })
      }
    }
    
    // 切换全屏模式
    const toggleFullscreen = () => {
      isFullscreen.value = !isFullscreen.value
      
      // 控制body类来隐藏/显示header
      if (isFullscreen.value) {
        document.body.classList.add('ai-fullscreen-active')
      } else {
        document.body.classList.remove('ai-fullscreen-active')
      }
      
      // 等待DOM更新后滚动到底部
      nextTick(() => {
        scrollToBottom()
      })
    }
    
    // 添加欢迎消息（AI主动推荐）
    const addWelcomeMessage = async () => {
      // 先显示简短的问候
      const greetingMessage = {
        content: "你好！我是AI智能助手，正在为你分析当前页面内容...",
        isUser: false,
        timestamp: new Date(),
        isTyping: true,
        renderedContent: null
      }
      
      messages.value.push(greetingMessage)
      await simulateTyping(greetingMessage, greetingMessage.content)
      
      // 延迟一下，然后让AI生成个性化推荐
      setTimeout(async () => {
        try {
          isThinking.value = true
          
          // 构建上下文信息
          const currentPath = route.path
          const pageContext = getPageContextForAI(currentPath)
          
          // 让AI生成个性化推荐
          const prompt = `当前用户正在访问${pageContext}。请作为博客智能助手，主动为用户推荐3-4个有用的建议或功能，格式简洁友好，每条建议用"• "开头，不超过80字。`
          
          const aiRecommendation = await deepseekAPI.sendMessage(prompt, [])
          
          const recommendationMessage = {
            content: aiRecommendation,
            isUser: false,
            timestamp: new Date(),
            isTyping: true,
            renderedContent: null
          }
          
          messages.value.push(recommendationMessage)
          isThinking.value = false
          await simulateTyping(recommendationMessage, aiRecommendation)
          
        } catch (error) {
          console.error('生成欢迎推荐失败:', error)
          
          // 如果AI调用失败，显示默认推荐
          const defaultMessage = {
            content: `欢迎使用！我可以帮你：\n• 推荐热门技术文章\n• 解释文章内容和概念\n• 搜索相关主题\n• 介绍网站功能`,
            isUser: false,
            timestamp: new Date(),
            isTyping: true,
            renderedContent: null
          }
          
          messages.value.push(defaultMessage)
          isThinking.value = false
          await simulateTyping(defaultMessage, defaultMessage.content)
        }
      }, 1000) // 1秒后开始生成推荐
    }
    
    // 智能打字效果（逐字符显示并实时渲染markdown）
    const simulateTyping = (message, text) => {
      return new Promise((resolve) => {
        let index = 0
        const typing = () => {
          if (index < text.length) {
            const currentText = text.substring(0, index + 1)
            message.content = currentText
            message.renderedContent = renderMarkdown(currentText)
            
            // 根据字符类型调整打字速度 - 加快速度
            let delay = 15
            if (text[index] === ' ') delay = 10  // 空格快点
            if (text[index] === '\n') delay = 25 // 换行稍慢
            if (text[index] === '。' || text[index] === '！' || text[index] === '？') delay = 50 // 句末停顿
            
            index++
            setTimeout(typing, delay)
          } else {
            message.isTyping = false
            message.renderedContent = renderMarkdown(text) // 确保最终渲染完整
            resolve()
          }
        }
        typing()
      })
    }
    
    // 发送消息
    const sendMessage = async (text = null) => {
      const messageText = text || inputText.value.trim()
      if (!messageText || isThinking.value || isStreaming.value) return
      
      // 添加用户消息
      const userMessage = {
        content: messageText,
        isUser: true,
        timestamp: new Date()
      }
      messages.value.push(userMessage)
      
      inputText.value = ''
      isThinking.value = true
      
      try {
        // 构建上下文消息
        const context = messages.value
          .filter(msg => !msg.isTyping)
          .slice(-6) // 只取最近6条消息作为上下文
          .map(msg => ({
            role: msg.isUser ? 'user' : 'assistant',
            content: msg.content
          }))

        // 创建AI消息对象用于实时更新
        const aiMessageIndex = messages.value.length
        messages.value.push({
          content: '',
          isUser: false,
          timestamp: new Date(),
          isTyping: true,
          renderedContent: ''
        })
        
        isThinking.value = false
        
        try {
          // 开始流式输出
          isStreaming.value = true
          
          // 流式打字机效果的状态
          let chunkQueue = [] // 待显示的chunk队列
          let isTyping = false // 是否正在打字
          let currentContent = '' // 当前已显示的内容
          
          const currentMessage = messages.value[aiMessageIndex]
          
          // 处理收到的chunk的函数
          const processChunk = async (chunk) => {
            chunkQueue.push(chunk)
            
            // 如果没有在打字，开始打字
            if (!isTyping) {
              isTyping = true
              
              while (chunkQueue.length > 0) {
                const nextChunk = chunkQueue.shift()
                
                // 逐字符显示这个chunk
                for (let i = 0; i < nextChunk.length; i++) {
                  currentContent += nextChunk[i]
                  currentMessage.content = currentContent
                  currentMessage.renderedContent = renderMarkdown(currentContent)
                  
                  // 智能延迟 - 加快速度
                  let delay = 15
                  const char = nextChunk[i]
                  if (char === ' ') delay = 8
                  if (char === '\n') delay = 25
                  if (['。', '！', '？', '.', '!', '?'].includes(char)) delay = 50
                  
                  await new Promise(resolve => setTimeout(resolve, delay))
                  
                  // 智能滚动
                  smartScroll()
                }
              }
              
              isTyping = false
            }
          }
          
          // 开始流式接收并实时显示
          await deepseekAPI.sendStreamMessage(messageText, context, processChunk)
          
          // 等待所有chunk都显示完毕
          while (chunkQueue.length > 0 || isTyping) {
            await new Promise(resolve => setTimeout(resolve, 100))
          }
          
          // 流式显示完成
          currentMessage.isTyping = false
          currentMessage.renderedContent = renderMarkdown(currentContent)
          isStreaming.value = false
          
          console.log('✓ 流式打字机效果完成')
          
          // 保存对话记录
          saveMessages()
          
        } catch (streamError) {
          console.warn('流式输出失败，尝试普通模式:', streamError)
          isStreaming.value = false
          
          // 流式输出失败，回退到普通模式
          try {
            const aiResponse = await deepseekAPI.sendMessage(messageText, context)
            const currentMessage = messages.value[aiMessageIndex]
            await simulateTyping(currentMessage, aiResponse)
            saveMessages()
          } catch (fallbackError) {
            // 普通模式也失败，显示错误
            const currentMessage = messages.value[aiMessageIndex]
            currentMessage.content = `抱歉，我遇到了一些问题：${fallbackError.message}`
            currentMessage.renderedContent = renderMarkdown(currentMessage.content)
            currentMessage.isTyping = false
          }
        }
        
      } catch (error) {
        console.error('发送消息失败:', error)
        isStreaming.value = false
        
        // 添加错误消息
        const errorMessage = {
          content: `抱歉，我遇到了一些问题：${error.message}`,
          isUser: false,
          timestamp: new Date(),
          isTyping: true,
          renderedContent: null
        }
        
        messages.value.push(errorMessage)
        isThinking.value = false
        
        // 显示错误消息
        await simulateTyping(errorMessage, errorMessage.content)
      }
      
      scrollToBottom()
    }
    
    
    // 处理发送
    const handleSend = () => {
      sendMessage()
    }
    
    // 格式化时间
    const formatTime = (timestamp) => {
      return dayjs(timestamp).format('HH:mm')
    }
    
    // 检查用户是否接近底部
    const isNearBottom = () => {
      if (!messagesContainer.value) return false
      const { scrollTop, scrollHeight, clientHeight } = messagesContainer.value
      return scrollHeight - scrollTop - clientHeight < 100 // 距离底部100px内
    }
    
    // 滚动到底部（仅在用户未主动滚动时）
    const scrollToBottom = () => {
      nextTick(() => {
        if (messagesContainer.value && !isUserScrolling.value) {
          messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
        }
      })
    }
    
    // 智能滚动（仅在用户接近底部时自动滚动）
    const smartScroll = () => {
      if (!isUserScrolling.value && isNearBottom()) {
        nextTick(() => {
          if (messagesContainer.value) {
            messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
          }
        })
      }
    }
    
    // 监听用户滚动行为
    const handleScroll = () => {
      if (!messagesContainer.value) return
      
      const { scrollTop, scrollHeight, clientHeight } = messagesContainer.value
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 10
      
      if (!isAtBottom) {
        isUserScrolling.value = true
        // 2秒后重置用户滚动状态，如果用户回到底部
        setTimeout(() => {
          if (isNearBottom()) {
            isUserScrolling.value = false
          }
        }, 2000)
      } else {
        isUserScrolling.value = false
      }
    }
    
    // 监听消息变化，智能滚动
    watch(messages, () => {
      smartScroll()
    }, { deep: true })
    
    // 键盘事件处理
    const handleKeydown = (event) => {
      if (event.key === 'Escape' && isFullscreen.value) {
        toggleFullscreen()
      }
    }
    
    // 组件挂载时加载历史记录和生成建议
    onMounted(() => {
      loadMessages()
      generateSuggestions()
      
      // 添加键盘事件监听
      document.addEventListener('keydown', handleKeydown)
    })
    
    // 组件卸载时清理事件监听和body类
    onUnmounted(() => {
      document.removeEventListener('keydown', handleKeydown)
      document.body.classList.remove('ai-fullscreen-active')
    })
    
    return {
      isExpanded,
      isFullscreen,
      inputText,
      messages,
      isThinking,
      isStreaming,
      quickSuggestions,
      messagesContainer,
      handleScroll,
      getContextMessage,
      togglePanel,
      toggleFullscreen,
      sendMessage,
      handleSend,
      formatTime,
      clearHistory,
      refreshSuggestions,
      renderMarkdown
    }
  }
}
</script>

<style lang="less">
.ai-floating-container {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 500;
  
  @media (max-width: 768px) {
    right: 16px;
    bottom: 20px;
  }
}

/* 悬浮按钮样式 */
.ai-floating-button {
  position: relative;
  width: 60px;
  height: 60px;
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(99, 102, 241, 0.2);
  box-shadow: 0 8px 32px rgba(99, 102, 241, 0.3);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  
  &:hover {
    transform: scale(1.05) translateY(-2px);
    box-shadow: 0 12px 40px rgba(99, 102, 241, 0.4);
    border-color: rgba(99, 102, 241, 0.4);
  }
  
  &:active {
    transform: scale(0.95);
  }
  
  &.expanded {
    background: rgba(99, 102, 241, 0.1);
    border-color: rgba(99, 102, 241, 0.4);
  }
}

/* 脉冲动效 */
.pulse-bg {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 20px;
  height: 20px;
  transform: translate(-50%, -50%);
  background: radial-gradient(circle, rgba(99, 102, 241, 0.6), transparent 70%);
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 1;
  }
  50% {
    transform: translate(-50%, -50%) scale(2.5);
    opacity: 0.5;
  }
  100% {
    transform: translate(-50%, -50%) scale(4);
    opacity: 0;
  }
}

/* 按钮内容 */
.button-content {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #6366f1;
  
  .ai-icon {
    font-size: 24px;
    margin-bottom: 2px;
  }
  
  .ai-text {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.5px;
  }
}

/* 提示框 */
.tooltip {
  position: absolute;
  right: 75px;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  white-space: nowrap;
  backdrop-filter: blur(10px);
  opacity: 0;
  transition: all 0.3s ease;
  pointer-events: none;
  
  &::after {
    content: '';
    position: absolute;
    left: 100%;
    top: 50%;
    transform: translateY(-50%);
    border: 5px solid transparent;
    border-left-color: rgba(0, 0, 0, 0.8);
  }
}

.ai-floating-button:hover .tooltip {
  opacity: 1;
  transform: translateY(-50%) translateX(-8px);
}

/* 全屏背景遮罩 */
.fullscreen-backdrop {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  background: rgba(0, 0, 0, 0.5) !important;
  backdrop-filter: blur(12px) !important;
  z-index: 99998 !important;
}

/* 对话面板 */
.ai-chat-panel {
  position: absolute;
  right: 0;
  bottom: 80px;
  width: 380px;
  height: 500px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(99, 102, 241, 0.2);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: 'NotoSansSC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 501;
  
  /* 全屏模式 */
  &.fullscreen {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    width: 100vw !important;
    height: 100vh !important;
    border-radius: 0 !important;
    z-index: 99999 !important;
    box-shadow: 0 25px 80px rgba(99, 102, 241, 0.3);
    
    .chat-messages {
      flex: 1;
      padding: 20px 24px;
      
      &::-webkit-scrollbar {
        width: 12px;
      }
      
      &::-webkit-scrollbar-track {
        background: rgba(0, 0, 0, 0.12);
        border-radius: 6px;
      }
      
      &::-webkit-scrollbar-thumb {
        background: rgba(99, 102, 241, 0.8);
        border-radius: 6px;
        border: 2px solid transparent;
        background-clip: content-box;
        
        &:hover {
          background: #6366f1;
          background-clip: content-box;
        }
      }
      
      .message-item {
        margin-bottom: 24px;
        
        .message-content {
          max-width: 85%;
        }
        
        .message-bubble {
          max-width: none;
          padding: 16px 20px;
          font-size: 15px;
          line-height: 1.6;
        }
      }
    }
    
    .panel-header {
      padding: 20px 24px;
      position: relative;
      z-index: 100000;
      
      .ai-info h4 {
        font-size: 18px;
      }
      
      .header-actions {
        .close-btn,
        .clear-btn, 
        .expand-btn {
          position: relative;
          z-index: 100001;
        }
      }
    }
    
    .input-area {
      padding: 20px 24px;
      
      .message-input {
        font-size: 15px;
        padding: 12px 16px;
      }
      
      .send-btn {
        height: 44px;
        width: 44px;
      }
    }
    
    .quick-suggestions {
      padding: 16px 24px;
      
      .suggestion-tag {
        font-size: 14px;
        padding: 8px 12px;
      }
    }
  }
  
  @media (max-width: 768px) {
    width: calc(100vw - 32px);
    right: -16px;
    bottom: 70px;
    height: 450px;
    
    &.fullscreen {
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      width: 100vw;
      height: 100vh;
      border-radius: 0;
    }
  }
}

/* 面板头部 */
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(168, 85, 247, 0.1));
  border-bottom: 1px solid rgba(99, 102, 241, 0.1);
  
  .header-content {
    display: flex;
    align-items: center;
    flex: 1;
  }
  
  .ai-avatar {
    width: 40px;
    height: 40px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 18px;
    margin-right: 12px;
  }
  
  .ai-info {
    h4 {
      margin: 0 0 4px 0;
      font-size: 16px;
      font-weight: 600;
      color: var(--text-color);
      font-family: 'NotoSansSC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
    }
    
    p {
      margin: 0;
      font-size: 12px;
      color: var(--text-secondary);
      font-family: 'NotoSansSC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
    }
  }
  
  .header-actions {
    display: flex;
    gap: 4px;
  }
  
  .close-btn,
  .clear-btn,
  .expand-btn {
    color: var(--text-secondary);
    
    &:hover {
      color: var(--text-color);
      background: rgba(99, 102, 241, 0.1);
    }
  }
  
  .clear-btn:hover {
    color: #ff4d4f;
    background: rgba(255, 77, 79, 0.1);
  }
  
  .expand-btn:hover {
    color: #6366f1;
    background: rgba(99, 102, 241, 0.15);
  }
}

/* 聊天消息区域 */
.chat-messages {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  scroll-behavior: smooth;
  
  &::-webkit-scrollbar {
    width: 10px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.1);
    border-radius: 5px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(99, 102, 241, 0.7);
    border-radius: 5px;
    border: 2px solid transparent;
    background-clip: content-box;
    
    &:hover {
      background: rgba(99, 102, 241, 0.9);
      background-clip: content-box;
    }
  }
}

/* 消息项 */
.message-item {
  display: flex;
  margin-bottom: 16px;
  
  &.user-message {
    flex-direction: row-reverse;
    
    .message-content {
      align-items: flex-end;
      
      .message-bubble {
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        color: white;
        border-radius: 16px 16px 6px 16px;
      }
    }
  }
  
  &.ai-message {
    .message-bubble {
      background: rgba(99, 102, 241, 0.1);
      color: var(--text-color);
      border-radius: 16px 16px 16px 6px;
    }
  }
}

.message-avatar {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  margin: 0 8px;
  
  .user-message & {
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    color: white;
  }
  
  .ai-message & {
    background: rgba(99, 102, 241, 0.1);
    color: #6366f1;
  }
}

.message-content {
  display: flex;
  flex-direction: column;
  max-width: 75%;
}

.message-bubble {
  padding: 12px 16px;
  backdrop-filter: blur(10px);
  margin-bottom: 4px;
  font-family: 'NotoSansSC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  line-height: 1.5;
}

.message-time {
  font-size: 11px;
  color: var(--text-secondary);
  opacity: 0.7;
}

/* 打字效果 */
.typing-effect {
  &::after {
    content: '▋';
    animation: blink 1s infinite;
    margin-left: 2px;
    color: #6366f1;
  }
}

@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}

/* AI思考指示器 */
.thinking-indicator {
  display: flex;
  margin-bottom: 16px;
  
  .thinking-avatar {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    background: rgba(99, 102, 241, 0.1);
    color: #6366f1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    margin-right: 8px;
  }
  
  .thinking-content {
    display: flex;
    align-items: center;
    
    .thinking-animation {
      display: flex;
      align-items: center;
      padding: 8px 12px;
      background: rgba(99, 102, 241, 0.1);
      border-radius: 16px 16px 16px 6px;
      backdrop-filter: blur(10px);
      
      .gear-icon {
        margin-right: 8px;
        color: #6366f1;
        
        .rotating {
          animation: rotate 2s linear infinite;
        }
      }
      
      span {
        font-size: 14px;
        color: var(--text-secondary);
        font-family: 'NotoSansSC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
      }
    }
  }
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 快捷建议 */
.quick-suggestions {
  padding: 12px 16px;
  border-top: 1px solid rgba(99, 102, 241, 0.1);
  background: rgba(99, 102, 241, 0.05);
  
  .suggestions-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }
  
  .suggestions-title {
    font-size: 12px;
    color: var(--text-secondary);
    font-weight: 500;
    font-family: 'NotoSansSC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }
  
  .refresh-btn {
    color: var(--text-secondary);
    padding: 2px 4px;
    height: auto;
    line-height: 1;
    
    &:hover {
      color: #6366f1;
      background: rgba(99, 102, 241, 0.1);
    }
  }
  
  .suggestions-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  
  .suggestion-tag {
    cursor: pointer;
    border: 1px solid rgba(99, 102, 241, 0.3);
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(10px);
    transition: all 0.3s ease;
    font-family: 'NotoSansSC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
    
    &:hover:not(.disabled) {
      background: rgba(99, 102, 241, 0.1);
      border-color: rgba(99, 102, 241, 0.5);
      transform: translateY(-1px);
    }
    
    &.disabled {
      opacity: 0.5;
      cursor: not-allowed;
      
      &:hover {
        transform: none;
        background: rgba(255, 255, 255, 0.8);
        border-color: rgba(99, 102, 241, 0.3);
      }
    }
  }
}

/* 输入区域 */
.input-area {
  padding: 16px;
  border-top: 1px solid rgba(99, 102, 241, 0.1);
  background: rgba(99, 102, 241, 0.02);
  
  .input-wrapper {
    display: flex;
    gap: 8px;
    align-items: flex-end;
  }
  
  .message-input {
    flex: 1;
    border-radius: 12px;
    backdrop-filter: blur(10px);
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(99, 102, 241, 0.2);
    font-family: 'NotoSansSC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
    
    &:focus {
      border-color: rgba(99, 102, 241, 0.5);
      box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1);
    }
    
    &::placeholder {
      font-family: 'NotoSansSC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
    }
  }
  
  .send-btn {
    height: 40px;
    width: 40px;
    border-radius: 12px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    
    &:hover {
      background: linear-gradient(135deg, #5b21b6, #7c3aed);
      transform: translateY(-1px);
    }
  }
}

/* 面板动画 */
.panel-slide-enter-active,
.panel-slide-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  transform-origin: bottom right;
}

.panel-slide-enter-from {
  opacity: 0;
  transform: scale(0.8) translateY(20px);
}

.panel-slide-leave-to {
  opacity: 0;
  transform: scale(0.8) translateY(20px);
}

/* Markdown内容样式 */
.markdown-content {
  line-height: 1.8;
  color: #333;
  
  /* 标题样式 */
  h1, h2, h3, h4, h5, h6 {
    margin: 16px 0 8px 0;
    font-weight: 600;
    color: #333;
    font-family: 'NotoSansSC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
    
    &:first-child {
      margin-top: 0;
    }
  }
  
  h1 {
    font-size: 1.3rem;
    border-bottom: 1px solid #e5e7eb;
    padding-bottom: 4px;
  }
  
  h2 {
    font-size: 1.2rem;
  }
  
  h3 {
    font-size: 1.1rem;
  }
  
  h4 {
    font-size: 1rem;
  }
  
  /* 段落样式 */
  p {
    margin: 8px 0;
    color: #333;
  }
  
  /* 列表样式 */
  ul, ol {
    margin: 8px 0;
    padding-left: 20px;
    
    li {
      margin: 4px 0;
      color: #333;
    }
  }
  
  /* 链接样式 */
  a {
    color: #6366f1;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
  
  /* 行内代码样式 */
  code {
    background: rgba(99, 102, 241, 0.1);
    padding: 2px 4px;
    border-radius: 3px;
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
    font-size: 0.85em;
    color: #6366f1;
  }
  
  /* 代码块样式 */
  pre {
    background: rgba(99, 102, 241, 0.05);
    border: 1px solid rgba(99, 102, 241, 0.1);
    border-radius: 6px;
    padding: 12px;
    margin: 12px 0;
    overflow-x: auto;
    
    code {
      background: none;
      padding: 0;
      border-radius: 0;
      color: #333;
      font-size: 12px;
      line-height: 1.4;
    }
  }
  
  /* 引用块样式 */
  blockquote {
    margin: 12px 0;
    padding: 8px 12px;
    background: rgba(99, 102, 241, 0.05);
    border-left: 3px solid #6366f1;
    border-radius: 0 3px 3px 0;
    
    p {
      margin: 0;
      color: #333;
    }
  }
  
  /* 表格样式 */
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 12px 0;
    font-size: 0.9em;
    
    th, td {
      border: 1px solid rgba(99, 102, 241, 0.2);
      padding: 6px 8px;
      text-align: left;
    }
    
    th {
      background: rgba(99, 102, 241, 0.05);
      font-weight: 600;
      color: #333;
    }
    
    td {
      color: #333;
    }
  }
  
  /* 分割线样式 */
  hr {
    border: none;
    border-top: 1px solid rgba(99, 102, 241, 0.2);
    margin: 16px 0;
  }
  
  /* 图片样式 */
  img {
    max-width: 100%;
    height: auto;
    border-radius: 4px;
    margin: 8px 0;
  }
  
  /* 强调文本 */
  strong {
    font-weight: 600;
    color: #333;
  }
  
  em {
    font-style: italic;
  }
}

/* 暗色主题适配 */
:global(.dark-theme) .ai-floating-button {
  background: rgba(31, 41, 55, 0.9);
  border-color: rgba(99, 102, 241, 0.3);
  
  .button-content {
    color: #a78bfa;
  }
}

:global(.dark-theme) .ai-chat-panel {
  background: rgba(31, 41, 55, 0.95);
  border-color: rgba(99, 102, 241, 0.3);
}

:global(.dark-theme) .panel-header {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(168, 85, 247, 0.15));
  border-bottom-color: rgba(99, 102, 241, 0.2);
}

:global(.dark-theme) .quick-suggestions {
  background: rgba(99, 102, 241, 0.08);
  border-top-color: rgba(99, 102, 241, 0.2);
}

:global(.dark-theme) .input-area {
  background: rgba(99, 102, 241, 0.05);
  border-top-color: rgba(99, 102, 241, 0.2);
  
  .message-input {
    background: rgba(31, 41, 55, 0.9);
    border-color: rgba(99, 102, 241, 0.3);
    color: #e5e7eb;
    
    &:focus {
      border-color: rgba(167, 139, 250, 0.5);
      box-shadow: 0 0 0 2px rgba(167, 139, 250, 0.1);
    }
  }
}

/* 暗色主题下的Markdown样式 */
:global(.dark-theme) .markdown-content {
  color: #e5e7eb;
  
  h1, h2, h3, h4, h5, h6 {
    color: #f3f4f6;
  }
  
  h1 {
    border-bottom-color: rgba(229, 231, 235, 0.2);
  }
  
  p {
    color: #e5e7eb;
  }
  
  ul, ol {
    li {
      color: #e5e7eb;
    }
  }
  
  a {
    color: #a78bfa;
    
    &:hover {
      color: #c4b5fd;
    }
  }
  
  code {
    background: rgba(167, 139, 250, 0.15);
    color: #c4b5fd;
  }
  
  pre {
    background: rgba(31, 41, 55, 0.8);
    border-color: rgba(167, 139, 250, 0.2);
    
    code {
      color: #e5e7eb;
    }
  }
  
  blockquote {
    background: rgba(167, 139, 250, 0.1);
    border-left-color: #a78bfa;
    
    p {
      color: #e5e7eb;
    }
  }
  
  table {
    th, td {
      border-color: rgba(167, 139, 250, 0.2);
    }
    
    th {
      background: rgba(167, 139, 250, 0.1);
      color: #f3f4f6;
    }
    
    td {
      color: #e5e7eb;
    }
  }
  
  hr {
    border-top-color: rgba(167, 139, 250, 0.2);
  }
  
  strong {
    color: #f3f4f6;
  }
}

/* 强制全屏模式样式 - 全局优先级 */
.ai-floating-container .ai-chat-panel.fullscreen,
.ai-floating-container .ai-chat-panel.ai-fullscreen-mode,
.ai-chat-panel.ai-fullscreen-mode {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  z-index: 999999 !important;
  border-radius: 0 !important;
  margin: 0 !important;
  transform: none !important;
}

/* 全屏模式下的消息内容宽度优化 */
.ai-chat-panel.fullscreen .message-content,
.ai-chat-panel.ai-fullscreen-mode .message-content {
  max-width: 85% !important;
}

.ai-chat-panel.fullscreen .message-bubble,
.ai-chat-panel.ai-fullscreen-mode .message-bubble {
  max-width: none !important;
}

.ai-floating-container .fullscreen-backdrop {
  z-index: 999998 !important;
}
</style>