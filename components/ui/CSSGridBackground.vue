<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'

interface Props {
  rows?: number
  cols?: number
  cellSize?: number
}

const props = withDefaults(defineProps<Props>(), {
  rows: 12,
  cols: 30,
  cellSize: 40,
})

const clickedCell = ref<number | null>(null)
const cells = computed(() =>
  Array.from({ length: props.rows * props.cols }, (_, idx) => idx),
)

function getCellStyle(idx: number) {
  const rowIdx = Math.floor(idx / props.cols)
  const colIdx = idx % props.cols

  if (clickedCell.value === null) {
    return {
      '--cell-x': `${colIdx * props.cellSize}px`,
      '--cell-y': `${rowIdx * props.cellSize}px`,
      '--cell-size': `${props.cellSize}px`,
    }
  }

  const clickedRowIdx = Math.floor(clickedCell.value / props.cols)
  const clickedColIdx = clickedCell.value % props.cols
  const distance = Math.hypot(clickedRowIdx - rowIdx, clickedColIdx - colIdx)

  return {
    '--cell-x': `${colIdx * props.cellSize}px`,
    '--cell-y': `${rowIdx * props.cellSize}px`,
    '--cell-size': `${props.cellSize}px`,
    '--ripple-delay': `${distance * 50}ms`,
    '--ripple-duration': `${300 + distance * 100}ms`,
  }
}

function handleCellClick(idx: number) {
  clickedCell.value = idx
  setTimeout(() => {
    clickedCell.value = null
  }, 2000)
}

onMounted(() => {
  // Auto-trigger ripple effect every 3 seconds
  const interval = setInterval(() => {
    const randomCell = Math.floor(Math.random() * cells.value.length)
    handleCellClick(randomCell)
  }, 3000)

  onUnmounted(() => {
    clearInterval(interval)
  })
})
</script>

<template>
  <div class="css-grid-background">
    <div class="grid-container">
      <div
        v-for="(cell, idx) in cells"
        :key="idx"
        class="grid-cell"
        :class="{ 'ripple-active': clickedCell === idx }"
        :style="getCellStyle(idx)"
        @click="handleCellClick(idx)"
      />
    </div>
  </div>
</template>

<style scoped>
.css-grid-background {
  position: absolute;
  inset: 0;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: white;
  left: 50%;
  transform: translateX(-50%);
}

.grid-container {
  position: relative;
  width: 100vw;
  height: 100vh;
  display: grid;
  grid-template-columns: repeat(v-bind('props.cols'), 1fr);
  grid-template-rows: repeat(v-bind('props.rows'), 1fr);
  gap: 1px;
  mask: radial-gradient(ellipse at center, transparent 0%, black 20%, black 80%, transparent 100%);
  -webkit-mask: radial-gradient(ellipse at center, transparent 0%, black 20%, black 80%, transparent 100%);
  box-shadow:
    inset 0 0 20px 0 rgba(171, 11, 75, 0.05),
    0 0 30px 0 rgba(255, 255, 255, 0.1);
}

.grid-cell {
  position: relative;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(0, 0, 0, 0.01);
  transition: all 0.4s ease;
  cursor: pointer;
  border-radius: 4px;
  box-shadow:
    0 0 0 0 rgba(171, 11, 75, 0),
    inset 0 0 0 0 rgba(255, 255, 255, 0.1);
}

.grid-cell:hover {
  background: rgba(171, 11, 75, 0.08);
  border-color: rgba(171, 11, 75, 0.15);
  transform: scale(1.02);
  box-shadow:
    0 0 8px 2px rgba(171, 11, 75, 0.1),
    inset 0 0 0 0 rgba(255, 255, 255, 0.2);
}

.ripple-active {
  animation: ripple-effect var(--ripple-duration, 300ms) ease-out var(--ripple-delay, 0ms);
}

@keyframes ripple-effect {
  0% {
    background: rgba(255, 255, 255, 0.03);
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(171, 11, 75, 0);
  }
  50% {
    background: rgba(171, 11, 75, 0.12);
    transform: scale(1.08);
    box-shadow:
      0 0 15px 4px rgba(171, 11, 75, 0.2),
      inset 0 0 0 0 rgba(255, 255, 255, 0.3);
  }
  100% {
    background: rgba(255, 255, 255, 0.03);
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(171, 11, 75, 0);
  }
}

/*
 * Mobile: draw the grid as a single painted background instead of hundreds of
 * near-transparent cells inside a CSS-masked container. iOS WebKit renders
 * that masked layer with garbage pixels in the unpainted gaps, which shows up
 * as dark or magenta lines across the hero. Touch devices can't hover the
 * cells anyway, so only the decorative look is kept here.
 */
@media (max-width: 768px) {
  .grid-container {
    display: none;
  }

  .css-grid-background {
    background-color: white;
    background-image:
      linear-gradient(to right, rgba(0, 0, 0, 0.04) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(0, 0, 0, 0.04) 1px, transparent 1px);
    background-size: v-bind('`${props.cellSize + 1}px ${props.cellSize + 1}px`');
    background-position: center top;
  }

  /* Same fade as the desktop mask (hidden at center and edges), done with a
     white overlay so no mask is needed. */
  .css-grid-background::after {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse at center, white 0%, transparent 20%, transparent 80%, white 100%);
    pointer-events: none;
  }
}
</style>
