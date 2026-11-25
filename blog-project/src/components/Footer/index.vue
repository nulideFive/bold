<template>
  <div class="footer-container">
    <div class="container">
      <a-row justify="center">
        <a-col>
          <p>&copy; 2024 个人博客. 基于 Vue3 + Ant Design Vue 构建</p>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Footer'
}
</script>

<style lang="less" scoped>
.footer-container {
  padding: 20px 0;
  color: var(--text-secondary);
  
  p {
    margin: 0;
    font-size: 14px;
  }
}
</style>