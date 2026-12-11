<script setup lang="ts">
import { computed, useId } from 'vue'
import type { ProviderType } from '@/types'

const props = withDefaults(
  defineProps<{
    provider: ProviderType
    size?: number | string
    label?: string
  }>(),
  { size: 32 },
)

// Keep the provider mark on the same token as the provider tabs, sidebar
// highlight and navigation active state. Dark variants are picked up by
// `currentColor` without a second asset.
const colorClass = computed(() => {
  switch (props.provider) {
    case 'consul':
      return 'text-fuchsia-600 dark:text-fuchsia-400'
    case 'apollo':
      return 'text-emerald-600 dark:text-emerald-400'
    default:
      return 'text-blue-600 dark:text-blue-400'
  }
})

const gradientId = `provider-mark-${useId()}`
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 100 100"
    fill="none"
    role="img"
    :aria-label="label ?? `${provider} logo`"
    :data-provider="provider"
    :class="['shrink-0', colorClass]"
  >
    <defs>
      <linearGradient :id="gradientId" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="currentColor" />
        <stop offset="100%" stop-color="currentColor" stop-opacity="0.78" />
      </linearGradient>
    </defs>
    <path
      d="M 50 4 C 86 4, 96 14, 96 50 C 96 86, 86 96, 50 96 C 14 96, 4 86, 4 50 C 4 14, 14 4, 50 4 Z"
      fill="currentColor"
      fill-opacity="0.08"
      stroke="currentColor"
      stroke-opacity="0.22"
      stroke-width="1.5"
    />
    <g transform="translate(50 50) rotate(0) scale(0.720) translate(-50 -50)">
      <path
        d="M 64 20 C 66 12, 74 9, 80 12 C 77 18, 70 21, 64 20 Z"
        fill="currentColor"
        opacity="0.62"
      />
      <path
        d="M 23 63.81 C 16 42.54, 30 22, 55 19 C 73 17, 83 28, 80 44 C 77 65, 58 82, 37 81 C 27 80, 25 73, 23 63.81 Z"
        :fill="`url(#${gradientId})`"
      />
      <path
        d="M 41 43 L 61 42 L 48 61 Z"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2.18"
        stroke-linecap="round"
        stroke-linejoin="round"
        opacity="0.92"
      />
      <line
        x1="41"
        y1="43"
        x2="29"
        y2="54"
        stroke="#FFFFFF"
        stroke-width="1.82"
        stroke-linecap="round"
        opacity="0.7"
      />
      <line
        x1="61"
        y1="42"
        x2="72"
        y2="34"
        stroke="#FFFFFF"
        stroke-width="1.82"
        stroke-linecap="round"
        opacity="0.7"
      />
      <circle cx="41" cy="43" r="4.5" fill="#FFFFFF" />
      <circle cx="61" cy="42" r="4.5" fill="#FFFFFF" />
      <circle cx="48" cy="61" r="4.5" fill="#FFFFFF" />
      <circle cx="41" cy="43" r="2.1" fill="currentColor" />
      <circle cx="61" cy="42" r="2.1" fill="currentColor" />
      <circle cx="48" cy="61" r="2.1" fill="currentColor" />
    </g>
  </svg>
</template>
