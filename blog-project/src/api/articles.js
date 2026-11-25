// 文章相关 API 接口
import { mockArticles, mockCategories, mockTags } from '@/mock/articles'

// 模拟网络延迟
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms))

// TODO: 将来替换为真实的 API 基础 URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

// 通用请求函数（预留给真实 API）
const request = async (url, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    return await response.json()
  } catch (error) {
    console.error('API request failed:', error)
    throw error
  }
}

// 文章 API
export const articleAPI = {
  // 获取文章列表
  async getArticles(params = {}) {
    const { page = 1, pageSize = 10, category, tag, search } = params
    
    // TODO: 替换为真实 API 调用
    // return request('/articles', { method: 'GET', params })
    
    // 模拟 API 调用
    await delay()
    
    let filteredArticles = [...mockArticles]
    
    // 模拟筛选逻辑
    if (category) {
      filteredArticles = filteredArticles.filter(article => article.category === category)
    }
    
    if (tag) {
      filteredArticles = filteredArticles.filter(article => 
        article.tags.includes(tag)
      )
    }
    
    if (search) {
      const searchLower = search.toLowerCase()
      filteredArticles = filteredArticles.filter(article =>
        article.title.toLowerCase().includes(searchLower) ||
        article.excerpt.toLowerCase().includes(searchLower) ||
        article.content.toLowerCase().includes(searchLower)
      )
    }
    
    // 模拟分页
    const total = filteredArticles.length
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const articles = filteredArticles.slice(start, end)
    
    return {
      data: articles,
      pagination: {
        current: page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    }
  },

  // 获取单篇文章详情
  async getArticleById(id) {
    // TODO: 替换为真实 API 调用
    // return request(`/articles/${id}`)
    
    await delay()
    
    const article = mockArticles.find(item => item.id === id)
    if (!article) {
      throw new Error('Article not found')
    }
    
    // 模拟增加浏览量
    article.views += 1
    
    return { data: article }
  },

  // 获取热门文章
  async getPopularArticles(limit = 5) {
    // TODO: 替换为真实 API 调用
    // return request('/articles/popular', { params: { limit } })
    
    await delay()
    
    const popularArticles = [...mockArticles]
      .sort((a, b) => b.views - a.views)
      .slice(0, limit)
    
    return { data: popularArticles }
  },

  // 获取最新文章
  async getLatestArticles(limit = 6) {
    // TODO: 替换为真实 API 调用
    // return request('/articles/latest', { params: { limit } })
    
    await delay()
    
    const latestArticles = [...mockArticles]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limit)
    
    return { data: latestArticles }
  },

  // 搜索文章
  async searchArticles(keyword, params = {}) {
    // TODO: 替换为真实 API 调用
    // return request('/articles/search', { params: { q: keyword, ...params } })
    
    return this.getArticles({ search: keyword, ...params })
  },

  // 点赞文章
  async likeArticle(id) {
    // TODO: 替换为真实 API 调用
    // return request(`/articles/${id}/like`, { method: 'POST' })
    
    await delay(200)
    
    const article = mockArticles.find(item => item.id === id)
    if (article) {
      article.likes += 1
    }
    
    return { success: true, likes: article?.likes }
  },

  // 收藏文章
  async favoriteArticle(id) {
    // TODO: 替换为真实 API 调用
    // return request(`/articles/${id}/favorite`, { method: 'POST' })
    
    await delay(200)
    return { success: true }
  }
}

// 分类 API
export const categoryAPI = {
  // 获取所有分类
  async getCategories() {
    // TODO: 替换为真实 API 调用
    // return request('/categories')
    
    await delay()
    return { data: mockCategories }
  },

  // 获取分类下的文章
  async getArticlesByCategory(categoryName, params = {}) {
    // TODO: 替换为真实 API 调用
    // return request(`/categories/${categoryName}/articles`, { params })
    
    return articleAPI.getArticles({ category: categoryName, ...params })
  }
}

// 标签 API
export const tagAPI = {
  // 获取所有标签
  async getTags() {
    // TODO: 替换为真实 API 调用
    // return request('/tags')
    
    await delay()
    return { data: mockTags }
  },

  // 获取标签下的文章
  async getArticlesByTag(tagName, params = {}) {
    // TODO: 替换为真实 API 调用
    // return request(`/tags/${tagName}/articles`, { params })
    
    return articleAPI.getArticles({ tag: tagName, ...params })
  },

  // 获取热门标签
  async getPopularTags(limit = 20) {
    // TODO: 替换为真实 API 调用
    // return request('/tags/popular', { params: { limit } })
    
    await delay()
    
    // 模拟标签使用频率
    const tagsWithCount = mockTags.map(tag => ({
      name: tag,
      count: Math.floor(Math.random() * 50) + 1
    })).sort((a, b) => b.count - a.count)
    
    return { data: tagsWithCount.slice(0, limit) }
  }
}

// 统计 API
export const statsAPI = {
  // 获取网站统计信息
  async getSiteStats() {
    // TODO: 替换为真实 API 调用
    // return request('/stats')
    
    await delay()
    
    return {
      data: {
        totalArticles: mockArticles.length,
        totalViews: mockArticles.reduce((sum, article) => sum + article.views, 0),
        totalLikes: mockArticles.reduce((sum, article) => sum + article.likes, 0),
        totalComments: mockArticles.reduce((sum, article) => sum + article.comments, 0),
        categoriesCount: mockCategories.length,
        tagsCount: mockTags.length
      }
    }
  }
}