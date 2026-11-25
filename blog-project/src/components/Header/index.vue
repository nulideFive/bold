<template>
  <div class="header-container">
    <div class="container">
      <div class="header-content">
        <div class="logo" @click="$router.push('/')">
          <h2>个人博客</h2>
        </div>
        
        <div class="nav-section">
          <a-menu 
            mode="horizontal" 
            :selected-keys="[currentRoute]"
            class="nav-menu"
          >
            <a-menu-item key="/" @click="$router.push('/')">
              <HomeOutlined />
              首页
            </a-menu-item>
            <a-menu-item key="/articles" @click="$router.push('/articles')">
              <BookOutlined />
              文章
            </a-menu-item>
            <a-menu-item key="/editor" @click="$router.push('/editor')">
              <EditOutlined />
              写文章
            </a-menu-item>
            <a-menu-item key="/about" @click="$router.push('/about')">
              <UserOutlined />
              关于
            </a-menu-item>
          </a-menu>
        </div>
        
        <div class="actions-section">
          <div class="action-group">
            <a-input-search
              v-model:value="searchValue"
              placeholder="搜索文章..."
              class="search-input"
              @search="onSearch"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useArticleStore } from '@/stores/article'
import { 
  HomeOutlined, 
  BookOutlined, 
  EditOutlined,
  UserOutlined
} from '@ant-design/icons-vue'

export default {
  name: 'Header',
  components: {
    HomeOutlined,
    BookOutlined,
    EditOutlined,
    UserOutlined
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const articleStore = useArticleStore()
    
    const searchValue = ref('')
    
    const currentRoute = computed(() => {
      if (route.path.startsWith('/article/')) {
        return '/articles'
      }
      return route.path
    })
    
    const onSearch = (value) => {
      articleStore.setSearchKeyword(value)
      if (route.path !== '/articles') {
        router.push('/articles')
      }
    }
    
    return {
      currentRoute,
      searchValue,
      onSearch
    }
  }
}
</script>

<style lang="less" scoped>
.header-container {
  height: 72px;
  width: 100%;
  position: relative;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.95);
  border-bottom: 1px solid rgba(229, 231, 235, 0.5);
  transition: all 0.3s ease;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, rgba(22, 119, 255, 0.05), rgba(64, 150, 255, 0.05));
    pointer-events: none;
  }
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  height: 100%;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  position: relative;
  z-index: 2;
}

.logo {
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: scale(1.05);
  }
  
  h2 {
    margin: 0;
    background: linear-gradient(135deg, #1677ff, #4096ff);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    font-weight: 700;
    font-size: 24px;
    letter-spacing: -0.5px;
    line-height: 1.2;
  }
}

.nav-section {
  flex: 1;
  display: flex;
  justify-content: center;
}

.nav-menu {
  border-bottom: none !important;
  background: transparent !important;
  line-height: 70px !important;
  
  :deep(.ant-menu-item) {
    display: flex;
    align-items: center;
    gap: 6px;
    border-radius: 8px;
    margin: 0 4px;
    transition: all 0.3s ease;
    font-weight: 500;
    border-bottom: none !important;
    
    &:hover {
      background: linear-gradient(135deg, rgba(22, 119, 255, 0.1), rgba(64, 150, 255, 0.1)) !important;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(22, 119, 255, 0.15);
    }
    
    &.ant-menu-item-selected {
      background: linear-gradient(135deg, rgba(22, 119, 255, 0.15), rgba(64, 150, 255, 0.15)) !important;
      color: #1677ff !important;
      
      &::after {
        display: none !important;
      }
    }
    
    .anticon {
      font-size: 16px;
    }
  }
}

.actions-section {
  display: flex;
  align-items: center;
  height: 100%;
  
  .action-group {
    display: flex;
    align-items: center;
    height: 40px;
  }
}


.search-input {
  width: 200px;
  height: 40px;
  
  :deep(.ant-input-group) {
    display: flex;
    align-items: center;
    height: 40px;
  }
  
  :deep(.ant-input-search-button) {
    background: linear-gradient(135deg, #1677ff, #4096ff) !important;
    border: none !important;
    border-radius: 0 8px 8px 0 !important;
    height: 40px !important;
    display: flex;
    align-items: center;
    justify-content: center;
    
    &:hover {
      background: linear-gradient(135deg, #0958d9, #1677ff) !important;
    }
  }
  
  :deep(.ant-input) {
    border-radius: 8px 0 0 8px !important;
    border: 1px solid rgba(22, 119, 255, 0.2) !important;
    background: rgba(255, 255, 255, 0.9) !important;
    backdrop-filter: blur(8px);
    height: 40px !important;
    line-height: 40px;
    
    &:focus {
      border-color: #1677ff !important;
      box-shadow: 0 0 0 2px rgba(22, 119, 255, 0.1) !important;
    }
    
    &::placeholder {
      color: rgba(107, 114, 128, 0.8);
    }
  }
}


@media (max-width: 768px) {
  .header-container {
    height: 64px;
  }
  
  .container {
    padding: 0 16px;
  }
  
  .logo h2 {
    font-size: 20px;
  }
  
  .nav-menu {
    line-height: 62px !important;
    
    :deep(.ant-menu-item) {
      padding: 0 8px;
      margin: 0 2px;
      
      span {
        display: none;
      }
      
      .anticon {
        font-size: 18px;
      }
    }
  }
  
  .action-group {
    height: 36px;
  }
  
  .search-input {
    width: 150px;
    height: 36px;
    
    :deep(.ant-input-group) {
      height: 36px;
    }
    
    :deep(.ant-input-search-button) {
      height: 36px !important;
    }
    
    :deep(.ant-input) {
      height: 36px !important;
      line-height: 36px;
    }
  }
  
}

@media (max-width: 576px) {
  .container {
    padding: 0 12px;
  }
  
  .search-input {
    width: 120px;
    height: 36px;
    
    :deep(.ant-input-group) {
      height: 36px;
    }
    
    :deep(.ant-input-search-button) {
      height: 36px !important;
    }
    
    :deep(.ant-input) {
      height: 36px !important;
      line-height: 36px;
    }
  }
}
</style>