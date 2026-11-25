<template>
  <div class="home">
    <div class="container">
      <!-- Hero Section -->
      <section class="hero">
        <a-row justify="center" align="middle" class="hero-content">
          <a-col :span="24" class="text-center">
            <h1 class="hero-title">欢迎来到我的博客</h1>
            <p class="hero-subtitle">分享技术、记录生活、探索世界</p>
            <a-space size="large">
              <a-button 
                type="primary" 
                size="large" 
                @click="$router.push('/articles')"
              >
                <BookOutlined />
                开始阅读
              </a-button>
              <a-button 
                size="large" 
                @click="$router.push('/editor')"
              >
                <EditOutlined />
                写文章
              </a-button>
            </a-space>
          </a-col>
        </a-row>
      </section>


      <!-- Latest Articles -->
      <section class="latest-articles">
        <h2 class="section-title">最新文章</h2>
        <a-row :gutter="[16, 16]">
          <a-col 
            v-for="article in latestArticles" 
            :key="article.id"
            :xs="24" 
            :sm="12" 
            :lg="8"
          >
            <a-card 
              hoverable 
              class="article-card"
              @click="$router.push(`/article/${article.id}`)"
            >
              <template #cover>
                <div class="article-cover">
                  <img v-if="article.cover" :src="article.cover" :alt="article.title" />
                  <div v-else class="default-cover">
                    <FileTextOutlined />
                  </div>
                </div>
              </template>
              
              <a-card-meta>
                <template #title>
                  <a-typography-text 
                    :ellipsis="{ rows: 2 }" 
                    class="article-title"
                  >
                    {{ article.title }}
                  </a-typography-text>
                </template>
                
                <template #description>
                  <div class="article-meta">
                    <a-space>
                      <span>
                        <CalendarOutlined />
                        {{ formatDate(article.date) }}
                      </span>
                      <span v-if="article.category">
                        <TagOutlined />
                        {{ article.category }}
                      </span>
                    </a-space>
                  </div>
                  <p class="article-excerpt">
                    {{ article.excerpt }}
                  </p>
                </template>
              </a-card-meta>
            </a-card>
          </a-col>
        </a-row>
        
        <div class="text-center mt-24">
          <a-button @click="$router.push('/articles')">
            查看全部文章
            <ArrowRightOutlined />
          </a-button>
        </div>
      </section>

      <!-- About Preview -->
      <section class="about-preview">
        <a-card>
          <a-row :gutter="32" align="middle">
            <a-col :xs="24" :md="8" class="text-center">
              <a-avatar :size="120" class="author-avatar">
                <UserOutlined />
              </a-avatar>
            </a-col>
            <a-col :xs="24" :md="16">
              <h3>关于作者</h3>
              <p>
                热爱技术的前端开发工程师，专注于 Vue.js、React 等现代前端技术栈。
                喜欢分享技术心得，记录学习过程中的点点滴滴。
              </p>
              <a-button @click="$router.push('/about')">
                了解更多
                <ArrowRightOutlined />
              </a-button>
            </a-col>
          </a-row>
        </a-card>
      </section>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useArticleStore } from '@/stores/article'
import { articleAPI } from '@/api/articles'
import dayjs from 'dayjs'
import {
  BookOutlined,
  EditOutlined,
  FileTextOutlined,
  CalendarOutlined,
  TagOutlined,
  UserOutlined,
  ArrowRightOutlined
} from '@ant-design/icons-vue'

export default {
  name: 'Home',
  components: {
    BookOutlined,
    EditOutlined,
    FileTextOutlined,
    CalendarOutlined,
    TagOutlined,
    UserOutlined,
    ArrowRightOutlined
  },
  setup() {
    const articleStore = useArticleStore()
    
    const latestArticles = computed(() => {
      return articleStore.articles.slice(0, 6)
    })
    
    
    const formatDate = (date) => {
      return dayjs(date).format('YYYY-MM-DD')
    }
    
    onMounted(async () => {
      try {
        // 直接使用mock数据
        const { mockArticles } = await import('@/mock/articles.js')
        articleStore.setArticles(mockArticles)
      } catch (error) {
        console.error('Failed to load articles:', error)
        // 如果加载失败，初始化本地文章
        articleStore.initArticles()
      }
    })
    
    return {
      latestArticles,
      formatDate
    }
  }
}
</script>

<style lang="less" scoped>
.hero {
  padding: 80px 0;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #bae6fd 100%);
  color: #1e293b;
  margin-bottom: 60px;
  border-radius: 12px;
  border: 1px solid rgba(22, 119, 255, 0.1);
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: 
      radial-gradient(circle at 20% 80%, rgba(22, 119, 255, 0.1) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(64, 150, 255, 0.08) 0%, transparent 50%);
    pointer-events: none;
  }
  
  .hero-content {
    position: relative;
    z-index: 1;
  }
  
  .hero-title {
    font-size: 3rem;
    font-weight: 700;
    margin-bottom: 16px;
    color: #1e293b;
    background: linear-gradient(135deg, #1677ff, #0f172a);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  
  .hero-subtitle {
    font-size: 1.2rem;
    margin-bottom: 32px;
    color: #64748b;
    font-weight: 500;
  }
}


.section-title {
  font-size: 2rem;
  font-weight: 600;
  text-align: center;
  margin-bottom: 40px;
  color: #333;
}


.latest-articles {
  margin-bottom: 60px;
}

.article-card {
  height: 100%;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }
  
  .article-cover {
    height: 200px;
    display: flex;
    align-items: center;
    justify-content: center;
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .default-cover {
      background: linear-gradient(45deg, #f0f2f5, #e6f7ff);
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 48px;
      color: #1677ff;
    }
  }
  
  .article-title {
    font-weight: 600;
    color: #333;
  }
  
  .article-meta {
    margin-bottom: 8px;
    color: #666;
    font-size: 12px;
  }
  
  .article-excerpt {
    color: #666;
    line-height: 1.6;
  }
}

.about-preview {
  .author-avatar {
    background: #1677ff;
    font-size: 48px;
  }
  
  h3 {
    margin-bottom: 16px;
    color: #333;
  }
  
  p {
    color: #666;
    line-height: 1.8;
    margin-bottom: 20px;
  }
}

@media (max-width: 768px) {
  .hero {
    padding: 60px 0;
    
    .hero-title {
      font-size: 2rem;
    }
    
    .hero-subtitle {
      font-size: 1rem;
    }
  }
  
  .section-title {
    font-size: 1.5rem;
  }
}
</style>