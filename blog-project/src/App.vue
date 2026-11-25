<template>
  <div id="app">
    <a-layout class="layout">
      <a-layout-header class="header">
        <Header />
      </a-layout-header>
      
      <a-layout-content class="content">
        <router-view />
      </a-layout-content>
      
      <a-layout-footer class="footer">
        <Footer />
      </a-layout-footer>
    </a-layout>
    
    <!-- AI助手悬浮窗 -->
    <AIFloatingButton />
  </div>
</template>

<script>
import Header from '@/components/Header/index.vue'
import Footer from '@/components/Footer/index.vue'
import AIFloatingButton from '@/components/AIAssistant/FloatingButton.vue'

export default {
  name: 'App',
  components: {
    Header,
    Footer,
    AIFloatingButton
  }
}
</script>

<style lang="less">
.layout {
  min-height: 100vh;
}

.header {
  position: fixed;
  z-index: 1000;
  width: 100%;
  background: transparent;
  padding: 0 !important;
  height: 72px !important;
  line-height: 72px !important;
}

/* AI对话全屏时隐藏header和滚动条 */
body.ai-fullscreen-active {
  overflow: hidden;
}

body.ai-fullscreen-active .header {
  z-index: -1;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease;
}

.content {
  margin-top: 72px;
  padding: 24px;
  min-height: calc(100vh - 72px - 70px);
}

.footer {
  text-align: center;
  background: #f0f2f5;
}
</style>