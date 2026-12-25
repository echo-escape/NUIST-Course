<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{
  code: string
}>()

const { isDark } = useData()
const svgOutput = ref('')
const renderError = ref('')
const diagramId = `mermaid-${Math.random().toString(36).slice(2, 10)}`

async function renderMermaid() {
  if (typeof window === 'undefined') return
  try {
    const mermaidMod = await import('mermaid')
    const mermaid = mermaidMod.default
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme: isDark.value ? 'dark' : 'default',
    })
    const decoded = decodeURIComponent(props.code)
    const { svg } = await mermaid.render(`${diagramId}-${Date.now()}`, decoded)
    svgOutput.value = svg
    renderError.value = ''
  } catch (err) {
    renderError.value = err instanceof Error ? err.message : String(err)
  }
}

onMounted(() => {
  renderMermaid()
})

watch(isDark, () => {
  renderMermaid()
})
</script>

<template>
  <div class="mermaid-block">
    <div v-if="svgOutput" class="mermaid-svg" v-html="svgOutput" />
    <pre v-else-if="renderError" class="mermaid-fallback">{{ decodeURIComponent(code) }}</pre>
    <div v-else class="mermaid-loading">图表加载中...</div>
  </div>
</template>
