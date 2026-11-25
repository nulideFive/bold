export const vue3CompositionAPIArticle = {
  id: 'vue3-composition-api',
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

### 响应式原理

\`\`\`javascript
// Vue 3 使用 Proxy 实现响应式
const target = { count: 0 }
const proxy = new Proxy(target, {
  get(target, key) {
    // 依赖收集
    track(target, key)
    return target[key]
  },
  set(target, key, value) {
    target[key] = value
    // 触发更新
    trigger(target, key)
    return true
  }
})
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

### 2. 类型安全（TypeScript）

\`\`\`typescript
import { ref, computed, Ref, ComputedRef } from 'vue'

interface User {
  id: number
  name: string
  email: string
}

// 明确指定类型
const user: Ref<User | null> = ref(null)
const users: Ref<User[]> = ref([])

// 计算属性的类型推导
const userName: ComputedRef<string> = computed(() => {
  return user.value?.name ?? 'Anonymous'
})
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
  readTime: 12,
  views: 2350,
  likes: 89,
  liked: false,
  favorited: false,
  cover: '/images/vue3-composition-api.jpg'
}