<template>
  <span
    class="am-paw-avatar"
    :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${Math.round(size * 0.48)}px` }"
    :aria-label="alt"
    role="img"
  >
    <i class="fa-solid fa-paw" aria-hidden="true"></i>
  </span>
</template>

<script setup>
defineProps({
  size: {
    type: Number,
    default: 36,
  },
  alt: {
    type: String,
    default: 'Avatar AdoptMeow',
  },
})
</script>

<style scoped>
.am-paw-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--accent-primary, #E06D3B);
  color: #FFFFFF;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(224, 109, 59, 0.25);
  user-select: none;
}
</style>
