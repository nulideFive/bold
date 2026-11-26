import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { mockArticles } from '../mock/articles.js'

export const useArticleStore = defineStore('article', () => {
  const articles = ref(mockArticles.map(article => ({ ...article, tags: [...article.tags] })))
  const databaseEnabled = ref(false)
  const currentArticle = ref(null)
  const searchKeyword = ref('')
  const selectedCategory = ref('')
  const selectedTags = ref([])

  const categories = computed(() => {
    const cats = articles.value.map(article => article.category).filter(Boolean)
    return [...new Set(cats)]
  })

  const tags = computed(() => {
    const allTags = articles.value.flatMap(article => article.tags || [])
    return [...new Set(allTags)]
  })

  const filteredArticles = computed(() => {
    let filtered = [...articles.value]

    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      filtered = filtered.filter(article => 
        article.title.toLowerCase().includes(keyword) ||
        article.content.toLowerCase().includes(keyword)
      )
    }

    if (selectedCategory.value) {
      filtered = filtered.filter(article => article.category === selectedCategory.value)
    }

    if (selectedTags.value.length > 0) {
      filtered = filtered.filter(article => 
        selectedTags.value.some(tag => article.tags?.includes(tag))
      )
    }

    return filtered.sort((a, b) => new Date(b.date) - new Date(a.date))
  })

  const setArticles = (data) => {
    articles.value = data
  }

  const setCurrentArticle = (article) => {
    currentArticle.value = article
  }

  const setSearchKeyword = (keyword) => {
    searchKeyword.value = keyword
  }

  const setSelectedCategory = (category) => {
    selectedCategory.value = category
  }

  const setSelectedTags = (tags) => {
    selectedTags.value = tags
  }

  const getArticleById = (id) => {
    return articles.value.find(article => article.id === id)
  }

  const loadPublishedArticles = () => {
    if (typeof window === 'undefined') return []
    try {
      const published = JSON.parse(localStorage.getItem('publishedArticles') || '[]')
      return Array.isArray(published) ? published.filter(article => article && typeof article.id === 'string' && typeof article.title === 'string' && typeof article.content === 'string') : []
    } catch {
      return []
    }
  }

  const addArticle = (article) => {
    articles.value = [article, ...articles.value.filter(item => item.id !== article.id)]
  }

  const initArticles = () => {
    // 合并模拟数据和本地发布的文章
    const publishedArticles = loadPublishedArticles()
    const allArticles = databaseEnabled.value
      ? [...articles.value, ...publishedArticles]
      : [...publishedArticles, ...articles.value, ...mockArticles]
    
    // 去重并按日期排序
    const uniqueArticles = allArticles.reduce((acc, current) => {
      const existing = acc.find(item => item.id === current.id)
      if (!existing) {
        acc.push(current)
      }
      return acc
    }, [])
    
    articles.value = uniqueArticles.sort((a, b) => new Date(b.date) - new Date(a.date))
  }

  return {
    articles,
    databaseEnabled,
    currentArticle,
    searchKeyword,
    selectedCategory,
    selectedTags,
    categories,
    tags,
    filteredArticles,
    setArticles,
    setCurrentArticle,
    setSearchKeyword,
    setSelectedCategory,
    setSelectedTags,
    getArticleById,
    loadPublishedArticles,
    addArticle,
    initArticles
  }
})
