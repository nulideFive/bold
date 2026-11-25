<template>
  <div id="app">
    <a-layout class="layout">
      <a-layout-header class="header">
        <Header />
      </a-layout-header>
      
      <a-layout-content class="content">
        <NuxtPage />
      </a-layout-content>
      
      <a-layout-footer class="footer">
        <Footer />
      </a-layout-footer>
    </a-layout>
    
    <!-- AI助手悬浮窗 -->
    <ClientOnly><AIFloatingButton /></ClientOnly>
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
  background: radial-gradient(ellipse at 12% 8%, #e4edff 0%, transparent 55%), radial-gradient(ellipse at 94% 40%, #eee8f6 0%, transparent 50%), #f6f8fc;
}

.header {
  position: relative;
  z-index: 1000;
  width: 100%;
  background: transparent;
  padding: 0 !important;
  height: auto !important;
  line-height: normal !important;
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
  padding: 0 32px;
  flex: 1;
}

.footer {
  text-align: center;
  background: transparent;
  border-top: 1px solid var(--border-color);
  padding: 24px;
}
</style>
