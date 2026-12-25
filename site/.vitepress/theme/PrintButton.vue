<script setup lang="ts">
function handlePrint() {
  if (typeof window !== 'undefined') {
    window.print()
  }
}
</script>

<template>
  <div class="print-action-wrap">
    <button type="button" class="print-action-btn" @click="handlePrint">
      打印 / 导出 PDF
    </button>
  </div>
</template>
