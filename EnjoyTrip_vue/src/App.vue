<script setup>
import { RouterView } from 'vue-router'
import TheNavigation from '@/components/common/TheNavigation.vue'
import './assets/mainpage.css'
</script>

<template>
  <div class="min-h-screen bg-white">
    <TheNavigation />
    <RouterView />
  </div>
</template>
