<template>
  <div class="file-download">
    <h2>文件下载</h2>
    
    <div class="download-section">
      <div class="input-group">
        <label for="fileUrl">文件链接:</label>
        <input 
          id="fileUrl"
          v-model="fileUrl" 
          type="text" 
          placeholder="请输入文件下载链接"
          class="url-input"
        />
      </div>
      
      <div class="input-group">
        <label for="fileName">文件名 (可选):</label>
        <input 
          id="fileName"
          v-model="fileName" 
          type="text" 
          placeholder="自定义文件名"
          class="name-input"
        />
      </div>
      
      <div class="button-group">
        <button 
          @click="downloadStreamFile" 
          :disabled="!fileUrl || isDownloading"
          class="download-btn"
        >
          {{ isDownloading ? '下载中...' : '下载流文件' }}
        </button>
        
        <button 
          @click="clearForm"
          class="clear-btn"
        >
          清空
        </button>
      </div>
    </div>

    <div class="loading-section" v-if="isDownloading">
      <p class="loading-text">正在下载文件...</p>
    </div>

    <div class="message" v-if="message" :class="messageType">
      {{ message }}
    </div>

  </div>
</template>

<script setup>
import { ref } from 'vue'

const fileUrl = ref('http://localhost:3000/upload/stream')
const fileName = ref('download.zip')
const isDownloading = ref(false)
const message = ref('')
const messageType = ref('')

const showMessage = (text, type = 'info') => {
  message.value = text
  messageType.value = type
  setTimeout(() => {
    message.value = ''
    messageType.value = ''
  }, 3000)
}

const downloadStreamFile = async () => {
  if (!fileUrl.value) {
    showMessage('请输入文件链接', 'error')
    return
  }

  isDownloading.value = true
  
  try {
    const response = await fetch(fileUrl.value)
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    
    let finalFileName = fileName.value || 'download.zip'
    const contentDisposition = response.headers.get('content-disposition')
    if (contentDisposition) {
      const match = contentDisposition.match(/filename=([^;]+)/)
      if (match) finalFileName = match[1].replace(/['"]/g, '')
    }
    
    const link = document.createElement('a')
    link.href = url
    link.download = finalFileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    showMessage(`下载完成: ${finalFileName}`, 'success')
    
  } catch (error) {
    showMessage('下载失败: ' + error.message, 'error')
  } finally {
    isDownloading.value = false
  }
}

const clearForm = () => {
  fileUrl.value = 'http://localhost:3000/upload/stream'
  fileName.value = 'download.zip'
  message.value = ''
}

</script>

<style scoped>
.file-download {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

h2 {
  color: #333;
  text-align: center;
  margin-bottom: 30px;
}

.download-section {
  background: #f9f9f9;
  padding: 30px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.input-group {
  margin-bottom: 20px;
}

.input-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #555;
}

.url-input,
.name-input {
  width: 100%;
  padding: 12px;
  border: 2px solid #ddd;
  border-radius: 6px;
  font-size: 16px;
  transition: border-color 0.3s;
}

.url-input:focus,
.name-input:focus {
  outline: none;
  border-color: #4CAF50;
}

.button-group {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.download-btn,
.clear-btn {
  padding: 12px 30px;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.download-btn {
  background-color: #4CAF50;
  color: white;
}

.download-btn:hover:not(:disabled) {
  background-color: #45a049;
  transform: translateY(-2px);
}

.download-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
  transform: none;
}

.clear-btn {
  background-color: #f44336;
  color: white;
}

.clear-btn:hover {
  background-color: #da190b;
  transform: translateY(-2px);
}

.loading-section {
  margin: 20px 0;
  text-align: center;
}

.loading-text {
  font-weight: 600;
  color: #4CAF50;
  font-size: 16px;
}

.message {
  padding: 12px;
  border-radius: 6px;
  margin: 15px 0;
  text-align: center;
  font-weight: 600;
}

.message.success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.message.error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.message.info {
  background-color: #d1ecf1;
  color: #0c5460;
  border: 1px solid #bee5eb;
}

@media (max-width: 768px) {
  .file-download {
    padding: 15px;
  }
  
  .download-section {
    padding: 20px;
  }
  
  .button-group {
    flex-direction: column;
  }
}
</style>