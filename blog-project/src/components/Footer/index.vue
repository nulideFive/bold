<template>
  <div class="footer-container">
    <div class="container">
      <a-row justify="center">
        <a-col>
          <p>个人博客 · 记录所学，分享所想</p>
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
  padding: 8px 0;
  color: var(--text-secondary);
  
  p {
    margin: 0;
    font-size: 14px;
  }
}
</style>
