<template>
  <transition name="fade">
    <div 
      v-if="visible" 
      class="image-preview-overlay"
      @click="close"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd"
    >
      <div class="preview-content" @click.stop>
        <button class="close-btn" @click="close">×</button>
        <div 
          class="image-container"
          :style="imageStyle"
          @wheel="handleWheel"
        >
          <img 
            :src="imageSrc" 
            :alt="imageAlt"
            class="preview-image"
            :style="transformStyle"
            draggable="false"
          />
        </div>
        <div class="preview-info" v-if="imageAlt">
          <p>{{ imageAlt }}</p>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  imageSrc: {
    type: String,
    required: true
  },
  imageAlt: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:visible', 'close'])

const scale = ref(1)
const position = ref({ x: 0, y: 0 })
const touchStart = ref(null)
const isDragging = ref(false)

const imageStyle = computed(() => ({
  cursor: scale.value > 1 ? 'move' : 'zoom-in'
}))

const transformStyle = computed(() => ({
  transform: `translate(${position.value.x}px, ${position.value.y}px) scale(${scale.value})`,
  transition: isDragging.value ? 'none' : 'transform 0.3s ease'
}))

const close = () => {
  emit('update:visible', false)
  emit('close')
  // 重置状态
  scale.value = 1
  position.value = { x: 0, y: 0 }
}

const handleWheel = (e) => {
  e.preventDefault()
  const delta = e.deltaY > 0 ? -0.1 : 0.1
  const newScale = Math.max(0.5, Math.min(3, scale.value + delta))
  scale.value = newScale
  
  if (newScale === 1) {
    position.value = { x: 0, y: 0 }
  }
}

const handleTouchStart = (e) => {
  if (scale.value > 1) {
    touchStart.value = {
      x: e.touches[0].clientX - position.value.x,
      y: e.touches[0].clientY - position.value.y
    }
    isDragging.value = true
  }
}

const handleTouchMove = (e) => {
  if (touchStart.value && scale.value > 1) {
    position.value = {
      x: e.touches[0].clientX - touchStart.value.x,
      y: e.touches[0].clientY - touchStart.value.y
    }
  }
}

const handleTouchEnd = () => {
  touchStart.value = null
  isDragging.value = false
}

// 双击放大/缩小
const handleDoubleClick = () => {
  if (scale.value === 1) {
    scale.value = 2
  } else {
    scale.value = 1
    position.value = { x: 0, y: 0 }
  }
}

watch(() => props.visible, (newVal) => {
  if (!newVal) {
    scale.value = 1
    position.value = { x: 0, y: 0 }
  }
})
</script>

<style lang="scss" scoped>
.image-preview-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.9);
  backdrop-filter: blur(10px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  cursor: pointer;

  .preview-content {
    position: relative;
    max-width: 100%;
    max-height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    cursor: default;
  }

  .close-btn {
    position: absolute;
    top: -50px;
    right: 0;
    background: rgba(255, 255, 255, 0.2);
    border: none;
    color: white;
    font-size: 36px;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;
    z-index: 10000;

    &:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: rotate(90deg);
    }
  }

  .image-container {
    max-width: 90vw;
    max-height: 80vh;
    overflow: hidden;
    border-radius: 8px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  }

  .preview-image {
    max-width: 100%;
    max-height: 80vh;
    object-fit: contain;
    display: block;
    user-select: none;
    -webkit-user-drag: none;
  }

  .preview-info {
    margin-top: 20px;
    color: white;
    text-align: center;
    font-size: 16px;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .image-preview-overlay {
    .close-btn {
      top: 10px;
      right: 10px;
      width: 36px;
      height: 36px;
      font-size: 28px;
    }
  }
}
</style>


