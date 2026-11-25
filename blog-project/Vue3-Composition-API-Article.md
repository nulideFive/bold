# Vue 3 Composition API 深度解析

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

```vue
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
      console.log(`count changed from ${oldValue} to ${newValue}`)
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
```

### script setup 语法糖

```vue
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
  console.log(`count changed from ${oldValue} to ${newValue}`)
})
</script>
```

## 🔧 响应式系统

### ref 和 reactive

Vue 3 提供了两种创建响应式数据的方式：

```javascript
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
```

### 响应式原理

```javascript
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
```

## 📊 计算属性和监听器

### 计算属性

```javascript
import { ref, computed } from 'vue'

const firstName = ref('John')
const lastName = ref('Doe')

// 只读计算属性
const fullName = computed(() => {
  return `${firstName.value} ${lastName.value}`
})

// 可写计算属性
const fullNameWritable = computed({
  get() {
    return `${firstName.value} ${lastName.value}`
  },
  set(value) {
    const names = value.split(' ')
    firstName.value = names[0]
    lastName.value = names[names.length - 1]
  }
})
```

### 监听器

```javascript
import { ref, watch, watchEffect } from 'vue'

const count = ref(0)
const name = ref('John')

// 监听单个源
watch(count, (newValue, oldValue) => {
  console.log(`count: ${oldValue} -> ${newValue}`)
})

// 监听多个源
watch([count, name], ([newCount, newName], [oldCount, oldName]) => {
  console.log(`count: ${oldCount} -> ${newCount}`)
  console.log(`name: ${oldName} -> ${newName}`)
})

// 立即执行的监听器
watchEffect(() => {
  console.log(`count is ${count.value}`)
})

// 深度监听
const state = reactive({
  nested: {
    count: 0
  }
})

watch(
  () => state.nested,
  (newValue, oldValue) => {
    console.log('nested object changed')
  },
  { deep: true }
)
```

## 🔄 生命周期钩子

```vue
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
```

## 🎨 组合式函数

### 创建自定义组合式函数

```javascript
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
```

### 使用组合式函数

```vue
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
```

### 鼠标跟踪组合式函数

```javascript
// composables/useMouse.js
import { ref, onMounted, onUnmounted } from 'vue'

export function useMouse() {
  const x = ref(0)
  const y = ref(0)
  
  function update(event) {
    x.value = event.pageX
    y.value = event.pageY
  }
  
  onMounted(() => {
    window.addEventListener('mousemove', update)
  })
  
  onUnmounted(() => {
    window.removeEventListener('mousemove', update)
  })
  
  return { x, y }
}
```

## 🌐 依赖注入

### provide 和 inject

```vue
<!-- 父组件 -->
<script setup>
import { provide, ref } from 'vue'

const theme = ref('dark')
const toggleTheme = () => {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
}

// 提供数据
provide('theme', theme)
provide('toggleTheme', toggleTheme)
</script>

<!-- 子组件 -->
<script setup>
import { inject } from 'vue'

// 注入数据
const theme = inject('theme')
const toggleTheme = inject('toggleTheme')

// 提供默认值
const userPreferences = inject('userPreferences', {
  language: 'zh-CN',
  timezone: 'Asia/Shanghai'
})
</script>
```

## 📝 模板引用

```vue
<template>
  <div>
    <input ref="inputRef" type="text" />
    <button @click="focusInput">聚焦输入框</button>
    
    <ul>
      <li
        v-for="(item, i) in list"
        :key="item.id"
        :ref="el => setItemRef(el, i)"
      >
        {{ item.name }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// 单个元素引用
const inputRef = ref()

const focusInput = () => {
  inputRef.value.focus()
}

// 多个元素引用
const list = ref([
  { id: 1, name: 'Item 1' },
  { id: 2, name: 'Item 2' },
  { id: 3, name: 'Item 3' }
])

const itemRefs = ref([])

const setItemRef = (el, index) => {
  if (el) {
    itemRefs.value[index] = el
  }
}

onMounted(() => {
  console.log('所有列表项元素：', itemRefs.value)
})
</script>
```

## 🔧 实用技巧

### 1. 响应式数据转换

```javascript
import { ref, reactive, toRefs, toRef } from 'vue'

const state = reactive({
  count: 0,
  name: 'John'
})

// 将响应式对象转换为 refs
const { count, name } = toRefs(state)

// 为响应式对象的单个属性创建 ref
const countRef = toRef(state, 'count')
```

### 2. 只读响应式数据

```javascript
import { ref, readonly, shallowRef, shallowReactive } from 'vue'

const state = reactive({
  count: 0
})

const readonlyState = readonly(state)
// readonlyState.count++ // 警告：无法修改只读属性

// 浅层响应式
const shallowState = shallowReactive({
  nested: { count: 0 }
})
// 只有根级属性是响应式的
```

### 3. 性能优化

```javascript
import { ref, shallowRef, markRaw, nextTick } from 'vue'

// 浅层 ref：只有 .value 的访问是响应式的
const shallowObject = shallowRef({
  nested: { count: 0 }
})

// 标记对象为非响应式
const nonReactiveData = markRaw({
  large: new Array(10000).fill(0)
})

// 等待下一次 DOM 更新
const updateDOM = async () => {
  count.value++
  await nextTick()
  console.log('DOM 已更新')
}
```

## 🎯 最佳实践

### 1. 组织代码结构

```vue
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
```

### 2. 类型安全（TypeScript）

```typescript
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

// 组合式函数的类型定义
function useUsers(): {
  users: Ref<User[]>
  loading: Ref<boolean>
  fetchUsers: () => Promise<void>
} {
  const users = ref<User[]>([])
  const loading = ref(false)
  
  const fetchUsers = async () => {
    loading.value = true
    // 获取用户逻辑
    loading.value = false
  }
  
  return {
    users,
    loading,
    fetchUsers
  }
}
```

### 3. 错误处理

```javascript
import { ref, onErrorCaptured } from 'vue'

// 组件级错误处理
const error = ref(null)

onErrorCaptured((err, instance, info) => {
  error.value = err.message
  console.error('组件错误：', err, info)
  // 返回 false 阻止错误继续传播
  return false
})

// 异步错误处理
const handleAsyncOperation = async () => {
  try {
    await someAsyncOperation()
  } catch (err) {
    error.value = err.message
  }
}
```

## 🔄 从 Options API 迁移

### Options API

```javascript
export default {
  data() {
    return {
      count: 0,
      message: 'Hello'
    }
  },
  computed: {
    doubleCount() {
      return this.count * 2
    }
  },
  methods: {
    increment() {
      this.count++
    }
  },
  mounted() {
    console.log('组件已挂载')
  }
}
```

### 对应的 Composition API

```javascript
import { ref, computed, onMounted } from 'vue'

export default {
  setup() {
    // data
    const count = ref(0)
    const message = ref('Hello')
    
    // computed
    const doubleCount = computed(() => count.value * 2)
    
    // methods
    const increment = () => {
      count.value++
    }
    
    // lifecycle
    onMounted(() => {
      console.log('组件已挂载')
    })
    
    return {
      count,
      message,
      doubleCount,
      increment
    }
  }
}
```

## 🎉 总结

Vue 3 Composition API 为我们提供了：

1. **更好的逻辑复用**：通过组合式函数实现跨组件的逻辑共享
2. **更灵活的代码组织**：按功能而非选项类型组织代码
3. **更好的类型支持**：对 TypeScript 的原生支持
4. **更小的打包体积**：支持 tree-shaking 优化
5. **向后兼容**：可以与 Options API 并存使用

Composition API 不是 Options API 的替代品，而是一个补充。对于简单组件，Options API 仍然是很好的选择。但对于复杂的逻辑组织和代码复用场景，Composition API 提供了更强大的能力。

选择使用哪种 API 风格取决于你的项目需求、团队偏好和复杂度。无论选择哪种方式，Vue 3 都能提供出色的开发体验。