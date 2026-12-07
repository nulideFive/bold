// Mock 文章数据
export const mockArticles = [
  {
    id: '1',
    title: 'Vue 3 Composition API 深度解析',
    excerpt: 'Vue 3 引入了 Composition API，这是一个全新的逻辑复用和代码组织方式，为开发者提供了更加灵活和强大的开发体验。',
    content: `# Vue 3 Composition API 深度解析

Vue 3 引入了 Composition API，这是一个全新的逻辑复用和代码组织方式，为开发者提供了更加灵活和强大的开发体验。本文将深入探讨 Composition API 的核心概念、使用方法和最佳实践。

## 📚 核心概念

### 什么是 Composition API

Composition API 是 Vue 3 中新增的一套 API，它提供了一种更灵活的方式来组织组件逻辑。相比于 Options API，Composition API 允许我们根据逻辑关注点来组织代码，而不是根据选项类型。

### 主要优势

- **更好的逻辑复用**：通过组合式函数实现逻辑复用
- **更好的类型推导**：对 TypeScript 有更好的支持
- **更灵活的代码组织**：按功能而非选项组织代码
- **更小的打包体积**：支持 tree-shaking

## 🚀 基本语法

### setup() 函数

\`\`\`vue
<template>
  <div>
    <h1>{{ title }}</h1>
    <p>计数：{{ count }}</p>
    <button @click="increment">增加</button>
  </div>
</template>

<script>
import { ref, reactive, computed, watch } from 'vue'

export default {
  setup() {
    // 响应式数据
    const title = ref('Vue 3 Composition API')
    const count = ref(0)
    
    // 计算属性
    const doubleCount = computed(() => count.value * 2)
    
    // 方法
    const increment = () => {
      count.value++
    }
    
    // 监听器
    watch(count, (newValue, oldValue) => {
      console.log(\`count changed from \${oldValue} to \${newValue}\`)
    })
    
    // 返回给模板使用的数据和方法
    return {
      title,
      count,
      doubleCount,
      increment
    }
  }
}
</script>
\`\`\`

### script setup 语法糖

\`\`\`vue
<template>
  <div>
    <h1>{{ title }}</h1>
    <p>计数：{{ count }}</p>
    <button @click="increment">增加</button>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

// 响应式数据
const title = ref('Vue 3 Composition API')
const count = ref(0)

// 计算属性
const doubleCount = computed(() => count.value * 2)

// 方法
const increment = () => {
  count.value++
}

// 监听器
watch(count, (newValue, oldValue) => {
  console.log(\`count changed from \${oldValue} to \${newValue}\`)
})
</script>
\`\`\`

## 🔧 响应式系统

### ref 和 reactive

Vue 3 提供了两种创建响应式数据的方式：

\`\`\`javascript
import { ref, reactive } from 'vue'

// ref：用于基本类型和对象
const count = ref(0)
const message = ref('Hello')
const user = ref({ name: 'John', age: 30 })

// 访问值需要使用 .value
console.log(count.value) // 0
count.value = 10

// reactive：用于对象和数组
const state = reactive({
  count: 0,
  message: 'Hello',
  user: {
    name: 'John',
    age: 30
  }
})

// 直接访问属性
console.log(state.count) // 0
state.count = 10
\`\`\`

## 📊 计算属性和监听器

### 计算属性

\`\`\`javascript
import { ref, computed } from 'vue'

const firstName = ref('John')
const lastName = ref('Doe')

// 只读计算属性
const fullName = computed(() => {
  return \`\${firstName.value} \${lastName.value}\`
})

// 可写计算属性
const fullNameWritable = computed({
  get() {
    return \`\${firstName.value} \${lastName.value}\`
  },
  set(value) {
    const names = value.split(' ')
    firstName.value = names[0]
    lastName.value = names[names.length - 1]
  }
})
\`\`\`

### 监听器

\`\`\`javascript
import { ref, watch, watchEffect } from 'vue'

const count = ref(0)
const name = ref('John')

// 监听单个源
watch(count, (newValue, oldValue) => {
  console.log(\`count: \${oldValue} -> \${newValue}\`)
})

// 监听多个源
watch([count, name], ([newCount, newName], [oldCount, oldName]) => {
  console.log(\`count: \${oldCount} -> \${newCount}\`)
  console.log(\`name: \${oldName} -> \${newName}\`)
})

// 立即执行的监听器
watchEffect(() => {
  console.log(\`count is \${count.value}\`)
})
\`\`\`

## 🔄 生命周期钩子

\`\`\`vue
<script setup>
import {
  onMounted,
  onUpdated,
  onUnmounted,
  onBeforeMount,
  onBeforeUpdate,
  onBeforeUnmount
} from 'vue'

// 挂载前
onBeforeMount(() => {
  console.log('组件即将挂载')
})

// 挂载后
onMounted(() => {
  console.log('组件已挂载')
})

// 更新前
onBeforeUpdate(() => {
  console.log('组件即将更新')
})

// 更新后
onUpdated(() => {
  console.log('组件已更新')
})

// 卸载前
onBeforeUnmount(() => {
  console.log('组件即将卸载')
})

// 卸载后
onUnmounted(() => {
  console.log('组件已卸载')
})
</script>
\`\`\`

## 🎨 组合式函数

### 创建自定义组合式函数

\`\`\`javascript
// composables/useCounter.js
import { ref, computed } from 'vue'

export function useCounter(initialValue = 0) {
  const count = ref(initialValue)
  
  const increment = () => count.value++
  const decrement = () => count.value--
  const reset = () => count.value = initialValue
  
  const isEven = computed(() => count.value % 2 === 0)
  
  return {
    count,
    increment,
    decrement,
    reset,
    isEven
  }
}
\`\`\`

### 使用组合式函数

\`\`\`vue
<template>
  <div>
    <p>计数：{{ count }}</p>
    <p>{{ isEven ? '偶数' : '奇数' }}</p>
    <button @click="increment">+</button>
    <button @click="decrement">-</button>
    <button @click="reset">重置</button>
  </div>
</template>

<script setup>
import { useCounter } from './composables/useCounter'

const { count, increment, decrement, reset, isEven } = useCounter(10)
</script>
\`\`\`

## 🎯 最佳实践

### 1. 组织代码结构

\`\`\`vue
<script setup>
// 1. 导入
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

// 2. 外部依赖
const router = useRouter()
const userStore = useUserStore()

// 3. 响应式数据
const loading = ref(false)
const error = ref(null)
const data = ref([])

// 4. 计算属性
const filteredData = computed(() => {
  return data.value.filter(item => item.active)
})

// 5. 方法
const fetchData = async () => {
  loading.value = true
  try {
    // 获取数据逻辑
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// 6. 监听器
watch(
  () => userStore.currentUser,
  (newUser) => {
    if (newUser) fetchData()
  }
)

// 7. 生命周期
onMounted(() => {
  fetchData()
})
</script>
\`\`\`

## 🎉 总结

Vue 3 Composition API 为我们提供了：

1. **更好的逻辑复用**：通过组合式函数实现跨组件的逻辑共享
2. **更灵活的代码组织**：按功能而非选项类型组织代码
3. **更好的类型支持**：对 TypeScript 的原生支持
4. **更小的打包体积**：支持 tree-shaking 优化
5. **向后兼容**：可以与 Options API 并存使用

Composition API 不是 Options API 的替代品，而是一个补充。对于简单组件，Options API 仍然是很好的选择。但对于复杂的逻辑组织和代码复用场景，Composition API 提供了更强大的能力。`,
    date: '2024-01-20',
    category: 'Vue.js',
    tags: ['Vue3', 'JavaScript', 'Frontend', 'Composition API'],
    author: '前端开发者',
    readTime: 12,
    views: 2350,
    likes: 89,
    comments: 23,
    cover: null,
    status: 'published'
  },
  {
    id: '2',
    title: 'JavaScript ES2024 新特性全览',
    excerpt: '探索 JavaScript ES2024 版本中引入的新功能和语法特性，包括顶层 await、私有字段等重要更新。',
    content: `# JavaScript ES2024 新特性全览

JavaScript 持续演进，ES2024 带来了许多令人兴奋的新特性。

## 主要新特性

### 1. 顶层 await

\`\`\`javascript
// 现在可以在模块顶层直接使用 await
const data = await fetch('/api/data')
const result = await data.json()
\`\`\`

### 2. 私有字段和方法

\`\`\`javascript
class MyClass {
  #privateField = 'private'
  
  #privateMethod() {
    return this.#privateField
  }
  
  publicMethod() {
    return this.#privateMethod()
  }
}
\`\`\`

### 3. 可选链操作符增强

\`\`\`javascript
// 支持更多场景的可选链
const value = obj?.prop?.method?.()
\`\`\`

## 兼容性说明

这些特性在现代浏览器中得到良好支持，建议在生产环境中谨慎使用。`,
    date: '2024-01-12',
    category: 'JavaScript',
    tags: ['JavaScript', 'ES2024', 'Frontend'],
    author: 'JS 专家',
    readTime: 6,
    views: 980,
    likes: 56,
    comments: 15,
    cover: null,
    status: 'published'
  },
  {
    id: '3',
    title: 'CSS Grid 布局实战指南',
    excerpt: 'CSS Grid 是现代网页布局的强大工具，本文将通过实际案例详细介绍 Grid 布局的使用方法和技巧。',
    content: `# CSS Grid 布局实战指南

CSS Grid 是目前最强大的 CSS 布局系统，它可以处理二维布局。

## 基础概念

\`\`\`css
.grid-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: 100px 200px 100px;
  gap: 20px;
}
\`\`\`

## 实战案例

### 响应式网格布局

\`\`\`css
.responsive-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}
\`\`\`

### 复杂布局

\`\`\`css
.complex-layout {
  display: grid;
  grid-template-areas: 
    "header header header"
    "sidebar main aside"
    "footer footer footer";
  grid-template-columns: 200px 1fr 200px;
  grid-template-rows: 60px 1fr 60px;
  min-height: 100vh;
}
\`\`\`

Grid 布局让复杂的页面布局变得简单直观。`,
    date: '2024-01-10',
    category: 'CSS',
    tags: ['CSS', 'Grid', 'Layout', 'Frontend'],
    author: 'CSS 大师',
    readTime: 10,
    views: 2100,
    likes: 134,
    comments: 41,
    cover: null,
    status: 'published'
  },
  {
    id: '4',
    title: 'React Hooks 深入理解',
    excerpt: '深入探讨 React Hooks 的工作原理、使用场景和最佳实践，让你的 React 代码更加优雅高效。',
    content: `# React Hooks 深入理解

React Hooks 彻底改变了我们编写 React 组件的方式。

## 核心 Hooks

### useState

\`\`\`javascript
import { useState } from 'react'

function Counter() {
  const [count, setCount] = useState(0)
  
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  )
}
\`\`\`

### useEffect

\`\`\`javascript
import { useEffect, useState } from 'react'

function DataFetcher() {
  const [data, setData] = useState(null)
  
  useEffect(() => {
    fetch('/api/data')
      .then(response => response.json())
      .then(setData)
  }, [])
  
  return <div>{data ? JSON.stringify(data) : 'Loading...'}</div>
}
\`\`\`

## 自定义 Hooks

\`\`\`javascript
function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue)
  
  const increment = () => setCount(count + 1)
  const decrement = () => setCount(count - 1)
  const reset = () => setCount(initialValue)
  
  return { count, increment, decrement, reset }
}
\`\`\`

Hooks 让函数组件拥有了类组件的所有能力。`,
    date: '2024-01-08',
    category: 'React',
    tags: ['React', 'Hooks', 'JavaScript', 'Frontend'],
    author: 'React 开发者',
    readTime: 12,
    views: 1850,
    likes: 98,
    comments: 32,
    cover: null,
    status: 'published'
  },
  {
    id: '5',
    title: 'TypeScript 高级类型详解',
    excerpt: '掌握 TypeScript 的高级类型系统，包括联合类型、条件类型、映射类型等，提升代码的类型安全性。',
    content: `# TypeScript 高级类型详解

TypeScript 的类型系统非常强大，高级类型让我们能够写出更安全的代码。

## 联合类型和交叉类型

\`\`\`typescript
// 联合类型
type StringOrNumber = string | number

// 交叉类型
type Person = { name: string } & { age: number }
\`\`\`

## 条件类型

\`\`\`typescript
type NonNullable<T> = T extends null | undefined ? never : T

type Example1 = NonNullable<string | null> // string
type Example2 = NonNullable<number | undefined> // number
\`\`\`

## 映射类型

\`\`\`typescript
type Partial<T> = {
  [P in keyof T]?: T[P]
}

type Required<T> = {
  [P in keyof T]-?: T[P]
}
\`\`\`

## 实用工具类型

\`\`\`typescript
interface User {
  id: number
  name: string
  email: string
  password: string
}

// 只选择部分字段
type PublicUser = Pick<User, 'id' | 'name' | 'email'>

// 排除某些字段
type UserWithoutPassword = Omit<User, 'password'>
\`\`\`

TypeScript 的类型系统让 JavaScript 开发更加可靠。`,
    date: '2024-01-05',
    category: 'TypeScript',
    tags: ['TypeScript', 'JavaScript', 'Types', 'Frontend'],
    author: 'TS 专家',
    readTime: 15,
    views: 1360,
    likes: 76,
    comments: 28,
    cover: null,
    status: 'published'
  },
  {
    id: '6',
    title: '现代前端工程化实践',
    excerpt: '从构建工具到部署流程，全面介绍现代前端工程化的最佳实践，助力团队提升开发效率。',
    content: `# 现代前端工程化实践

前端工程化是现代 Web 开发的核心，它涵盖了开发、构建、测试、部署的全流程。

## 构建工具选择

### Vite vs Webpack

\`\`\`javascript
// vite.config.js
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['vue', 'vue-router']
        }
      }
    }
  }
})
\`\`\`

## 代码质量保证

### ESLint + Prettier

\`\`\`json
{
  "extends": [
    "@vue/typescript/recommended",
    "@vue/prettier",
    "@vue/prettier/@typescript-eslint"
  ],
  "rules": {
    "no-console": "warn",
    "no-debugger": "error"
  }
}
\`\`\`

## CI/CD 流程

\`\`\`yaml
name: Build and Deploy
on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      - name: Install dependencies
        run: npm ci
      - name: Build
        run: npm run build
      - name: Deploy
        run: npm run deploy
\`\`\`

良好的工程化实践是项目成功的基础。`,
    date: '2024-01-03',
    category: '工程化',
    tags: ['Engineering', 'Build Tools', 'CI/CD', 'Frontend'],
    author: '架构师',
    readTime: 18,
    views: 2340,
    likes: 156,
    comments: 45,
    cover: null,
    status: 'published'
  }
]

// Mock 分类数据
export const mockCategories = [
  { id: '1', name: 'Vue.js', count: 12, description: 'Vue.js 相关技术文章' },
  { id: '2', name: 'React', count: 8, description: 'React 生态系统' },
  { id: '3', name: 'JavaScript', count: 15, description: 'JavaScript 核心技术' },
  { id: '4', name: 'TypeScript', count: 6, description: 'TypeScript 类型系统' },
  { id: '5', name: 'CSS', count: 10, description: 'CSS 样式和布局' },
  { id: '6', name: '工程化', count: 5, description: '前端工程化实践' },
  { id: '7', name: 'Node.js', count: 7, description: 'Node.js 后端开发' },
  { id: '8', name: '性能优化', count: 4, description: 'Web 性能优化技巧' }
]

// Mock 标签数据
export const mockTags = [
  'Vue3', 'React', 'JavaScript', 'TypeScript', 'CSS', 'HTML',
  'Node.js', 'Express', 'Webpack', 'Vite', 'ESLint', 'Prettier',
  'Git', 'Docker', 'CI/CD', 'Testing', 'Performance', 'Security',
  'Frontend', 'Backend', 'Fullstack', 'Mobile', 'PWA', 'WebAssembly'
]

// Mock 用户数据
export const mockUsers = [
  {
    id: '1',
    username: '前端开发者',
    email: 'frontend@example.com',
    avatar: null,
    bio: '专注前端技术，热爱分享',
    articlesCount: 25,
    followersCount: 1200,
    followingCount: 380
  }
]