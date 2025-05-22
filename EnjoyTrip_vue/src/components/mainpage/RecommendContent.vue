<template>
  <section class="mb-12">
    <h2 class="font-bold text-lg mb-2">추천 콘텐츠</h2>
    <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
      <a
        v-for="(content, index) in contents"
        :key="index"
        href="#"
        class="group hover:opacity-90 transition-opacity"
      >
        <div class="rounded-md overflow-hidden">
          <img :src="content.posterUrl" :alt="content.title" class="w-full h-64 object-cover" />
        </div>
        <p class="mt-1 text-sm font-medium truncate">{{ content.title }}</p>
      </a>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/api/axios'

const contents = ref([])

onMounted(async () => {
  try {
    const res = await api.get('/media', {
      params: {
        limit: 5,
        offset: 5,
      },
    })
    console.log(res.data.data)
    contents.value = res.data.data.mediaList
  } catch (error) {
    console.error('콘텐츠를 불러오는 중 오류 발생:', error)
  }
})

// const contents = [
//   {
//     title: "여름이 적당할 때",
//     image:
//       "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMHBvc3RlcnxlbnwwfHx8fDE3NDc3MDY5MzN8MA&ixlib=rb-4.1.0&q=80&w=1080",
//   },
//   {
//     title: "환생록",
//     image:
//       "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxmYW50YXN5fGVufDB8fHx8MTc0NzcwNjkzNnww&ixlib=rb-4.1.0&q=80&w=1080",
//   },
//   {
//     title: "호텔인생",
//     image:
//       "https://images.unsplash.com/photo-1597552661064-af143a5f3bee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxrb3JlYW4lMjBkcmFtYXxlbnwwfHx8fDE3NDc3MDY5NDh8MA&ixlib=rb-4.1.0&q=80&w=1080",
//   },
//   {
//     title: "Kill Me",
//     image:
//       "https://images.unsplash.com/photo-1620141744646-616ce69abde7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxraWxsJTIwbWV8ZW58MHx8fHwxNzQ3NzA2OTU4fDA&ixlib=rb-4.1.0&q=80&w=1080",
//   },
//   {
//     title: "Kill Me 2",
//     image:
//       "https://images.unsplash.com/photo-1620141744646-616ce69abde7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxraWxsJTIwbWV8ZW58MHx8fHwxNzQ3NzA2OTU4fDA&ixlib=rb-4.1.0&q=80&w=1080",
//   },
// ];
</script>
