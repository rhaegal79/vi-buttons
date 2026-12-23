<script setup lang="ts">
export interface Props {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'glass';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  disabled?: boolean;
  iconOnly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  loading: false,
  disabled: false,
  iconOnly: false
});
</script>

<template>
  <button
    type="button"
    :disabled="props.disabled || props.loading"
    :aria-busy="props.loading || undefined"
    :class="[
      'vi-btn',
      `vi-btn--${props.variant}`,
      `vi-btn--${props.size}`,
      { 'vi-btn--icon': props.iconOnly }
    ]"
  >
    <svg
      v-if="props.loading"
      class="vi-btn-spinner"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
    <slot v-if="!props.loading" name="leading" />
    <slot />
    <slot v-if="!props.loading" name="trailing" />
  </button>
</template>

<style scoped>
@import '../vanilla/vi-button.css';
</style>
