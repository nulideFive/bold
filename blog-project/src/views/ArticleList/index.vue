<template>
  <div class="article-list">
    <div class="container">
      <a-row :gutter="24">
        <!-- Sidebar -->
        <a-col :xs="24" :lg="6">
          <div class="sidebar">
            <!-- Search -->
            <a-card title="搜索" class="mb-16">
              <a-input-search
                v-model:value="searchKeyword"
                placeholder="搜索文章..."
                @search="onSearch"
              />
            </a-card>

            <!-- Categories -->
            <a-card title="分类" class="mb-16">
              <a-menu
                mode="vertical"
                :selected-keys="selectedCategory ? [selectedCategory] : []"
                @click="onCategorySelect"
              >
                <a-menu-item key="">
                  <span>全部分类</span>
                  <span class="count">({{ articleStore.articles.length }})</span>
                </a-menu-item>
                <a-menu-item 
                  v-for="category in articleStore.categories" 
                  :key="category"
                >
                  <span>{{ category }}</span>
                  <span class="count">({{ getCategoryCount(category) }})</span>
                </a-menu-item>
              </a-menu>
            </a-card>

            <!-- Tags -->
            <a-card title="标签">
              <div class="tag-cloud">
                <a-tag
                  v-for="tag in articleStore.tags"
                  :key="tag"
                  :color="selectedTags.includes(tag) ? 'blue' : ''"
                  class="tag-item"
                  @click="onTagToggle(tag)"
                >
                  {{ tag }}
                </a-tag>
              </div>
            </a-card>
          </div>
        </a-col>

        <!-- Main Content -->
        <a-col :xs="24" :lg="18">
          <div class="main-content">
            <!-- Filter Info -->
            <div class="filter-info mb-16" v-if="hasActiveFilters">
              <a-space wrap>
                <span>当前筛选:</span>
                <a-tag v-if="searchKeyword" closable @close="clearSearch">
                  搜索: {{ searchKeyword }}
                </a-tag>
                <a-tag v-if="selectedCategory" closable @close="clearCategory">
                  分类: {{ selectedCategory }}
                </a-tag>
                <a-tag 
                  v-for="tag in selectedTags" 
                  :key="tag"
                  closable 
                  @close="removeTag(tag)"
                >
                  标签: {{ tag }}
                </a-tag>
                <a-button type="link" size="small" @click="clearAllFilters">
                  清除全部
                </a-button>
              </a-space>
            </div>

            <!-- Articles -->
            <div class="articles">
              <a-list
                :data-source="articleStore.filteredArticles"
                :pagination="{
                  pageSize: 10,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total) => `共 ${total} 篇文章`
                }"
              >
                <template #renderItem="{ item }">
                  <a-list-item class="article-item">
                    <template #actions>
                      <span>
                        <EyeOutlined />
                        {{ item.views || 0 }}
                      </span>
                      <span>
                        <LikeOutlined />
                        {{ item.likes || 0 }}
                      </span>
                    </template>

                    <a-list-item-meta>
                      <template #title>
                        <a @click="$router.push(`/article/${item.id}`)">
                          {{ item.title }}
                        </a>
                      </template>
                      
                      <template #description>
                        <div class="article-meta mb-16">
                          <a-space>
                            <span>
                              <CalendarOutlined />
                              {{ formatDate(item.date) }}
                            </span>
                            <span v-if="item.category">
                              <TagOutlined />
                              {{ item.category }}
                            </span>
                            <span v-if="item.readTime">
                              <ClockCircleOutlined />
                              {{ item.readTime }} 分钟阅读
                            </span>
                          </a-space>
                        </div>
                        
                        <p class="article-excerpt">{{ item.excerpt }}</p>
                        
                        <div class="article-tags" v-if="item.tags?.length">
                          <a-tag 
                            v-for="tag in item.tags" 
                            :key="tag"
                            size="small"
                          >
                            {{ tag }}
                          </a-tag>
                        </div>
                      </template>
                    </a-list-item-meta>
                  </a-list-item>
                </template>
              </a-list>
            </div>
          </div>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, onMounted } from 'vue'
import { useArticleStore } from '@/stores/article'
import dayjs from 'dayjs'
import {
  CalendarOutlined,
  TagOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  LikeOutlined
} from '@ant-design/icons-vue'

export default {
  name: 'ArticleList',
  components: {
    CalendarOutlined,
    TagOutlined,
    ClockCircleOutlined,
    EyeOutlined,
    LikeOutlined
  },
  setup() {
    const articleStore = useArticleStore()
    
    const searchKeyword = ref(articleStore.searchKeyword)
    const selectedCategory = ref(articleStore.selectedCategory)
    const selectedTags = ref([...articleStore.selectedTags])
    
    const hasActiveFilters = computed(() => {
      return searchKeyword.value || selectedCategory.value || selectedTags.value.length > 0
    })
    
    const formatDate = (date) => {
      return dayjs(date).format('YYYY-MM-DD')
    }
    
    const getCategoryCount = (category) => {
      return articleStore.articles.filter(article => article.category === category).length
    }
    
    const onSearch = (value) => {
      searchKeyword.value = value
      articleStore.setSearchKeyword(value)
    }
    
    const onCategorySelect = ({ key }) => {
      selectedCategory.value = key
      articleStore.setSelectedCategory(key)
    }
    
    const onTagToggle = (tag) => {
      const index = selectedTags.value.indexOf(tag)
      if (index > -1) {
        selectedTags.value.splice(index, 1)
      } else {
        selectedTags.value.push(tag)
      }
      articleStore.setSelectedTags([...selectedTags.value])
    }
    
    const clearSearch = () => {
      searchKeyword.value = ''
      articleStore.setSearchKeyword('')
    }
    
    const clearCategory = () => {
      selectedCategory.value = ''
      articleStore.setSelectedCategory('')
    }
    
    const removeTag = (tag) => {
      const index = selectedTags.value.indexOf(tag)
      if (index > -1) {
        selectedTags.value.splice(index, 1)
        articleStore.setSelectedTags([...selectedTags.value])
      }
    }
    
    const clearAllFilters = () => {
      searchKeyword.value = ''
      selectedCategory.value = ''
      selectedTags.value = []
      articleStore.setSearchKeyword('')
      articleStore.setSelectedCategory('')
      articleStore.setSelectedTags([])
    }
    
    // 监听 store 中的搜索关键词变化
    watch(() => articleStore.searchKeyword, (newValue) => {
      searchKeyword.value = newValue
    })
    
    // 初始化文章数据
    onMounted(async () => {
      try {
        // 直接使用mock数据
        const { mockArticles } = await import('@/mock/articles.js')
        articleStore.setArticles(mockArticles)
      } catch (error) {
        console.error('Failed to load articles:', error)
        articleStore.initArticles()
      }
    })
    
    return {
      articleStore,
      searchKeyword,
      selectedCategory,
      selectedTags,
      hasActiveFilters,
      formatDate,
      getCategoryCount,
      onSearch,
      onCategorySelect,
      onTagToggle,
      clearSearch,
      clearCategory,
      removeTag,
      clearAllFilters
    }
  }
}
</script>

<style lang="less" scoped>
.sidebar {
  .ant-card {
    .ant-card-head-title {
      font-weight: 600;
    }
  }
  
  .ant-menu {
    border: none;
    
    .ant-menu-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .count {
        color: #666;
        font-size: 12px;
      }
    }
  }
  
  .tag-cloud {
    .tag-item {
      cursor: pointer;
      margin-bottom: 8px;
      
      &:hover {
        opacity: 0.8;
      }
    }
  }
}

.filter-info {
  padding: 12px;
  background: #fff;
  border-radius: 6px;
  border: 1px solid #d9d9d9;
}

.article-item {
  padding: 20px 0;
  border-bottom: 1px solid #d9d9d9;
  
  &:last-child {
    border-bottom: none;
  }
  
  .ant-list-item-meta-title {
    margin-bottom: 8px;
    
    a {
      color: #333;
      font-size: 18px;
      font-weight: 600;
      text-decoration: none;
      
      &:hover {
        color: #1677ff;
      }
    }
  }
  
  .article-meta {
    color: #666;
    font-size: 13px;
    
    .anticon {
      margin-right: 4px;
    }
  }
  
  .article-excerpt {
    color: #666;
    line-height: 1.6;
    margin-bottom: 12px;
  }
  
  .article-tags {
    .ant-tag {
      margin-bottom: 4px;
    }
  }
  
  .ant-list-item-action {
    li {
      color: #666;
      font-size: 13px;
      
      .anticon {
        margin-right: 4px;
      }
    }
  }
}

@media (max-width: 992px) {
  .sidebar {
    margin-bottom: 24px;
  }
}
</style>