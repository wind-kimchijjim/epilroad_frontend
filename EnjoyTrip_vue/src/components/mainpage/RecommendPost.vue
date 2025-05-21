<template>
  <section>
    <h2 class="font-bold text-lg mb-2">추천 게시글</h2>
    <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
      <div
        v-for="(post, index) in posts"
        :key="index"
        class="group relative overflow-hidden rounded-lg"
      >
        <img
          :src="post.image"
          :alt="post.title"
          class="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div
          class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 h-48"
        >
          <div class="text-white">
            <h3 class="font-medium">{{ post.title }}</h3>
            <div class="flex items-center mt-2">
              <div class="flex text-yellow-400">
                <span v-for="star in 5" :key="star" class="material-symbols-outlined text-sm">
                  {{
                    star <= post.rating ? 'star' : star - 0.5 <= post.rating ? 'star_half' : 'star'
                  }}
                </span>
              </div>
            </div>
            <div class="flex justify-between mt-2">
              <div class="text-xs">{{ post.feature }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
const posts = [
  {
    title: '국내외 성당 명소',
    image:
      'https://images.unsplash.com/photo-1473177104440-ffee2f376098?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxjYXRoZWRyYWx8ZW58MHx8fHwxNzQ3NzA3MDk5fDA&ixlib=rb-4.1.0&q=80&w=1080',
    rating: 4.5,
    feature: '접근성 좋아요',
  },
  {
    title: '국내외 성당 명소',
    image:
      'https://images.unsplash.com/photo-1473177104440-ffee2f376098?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxjYXRoZWRyYWx8ZW58MHx8fHwxNzQ3NzA3MDk5fDA&ixlib=rb-4.1.0&q=80&w=1080',
    rating: 4.5,
    feature: '접근성 좋아요',
  },
  {
    title: '국내외 성당 명소',
    image:
      'https://images.unsplash.com/photo-1473177104440-ffee2f376098?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxjYXRoZWRyYWx8ZW58MHx8fHwxNzQ3NzA3MDk5fDA&ixlib=rb-4.1.0&q=80&w=1080',
    rating: 4.5,
    feature: '접근성 좋아요',
  },
  {
    title: '국내외 성당 명소',
    image:
      'https://images.unsplash.com/photo-1473177104440-ffee2f376098?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxjYXRoZWRyYWx8ZW58MHx8fHwxNzQ3NzA3MDk5fDA&ixlib=rb-4.1.0&q=80&w=1080',
    rating: 4.5,
    feature: '접근성 좋아요',
  },
  {
    title: '국내외 성당 명소',
    image:
      'https://images.unsplash.com/photo-1473177104440-ffee2f376098?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxjYXRoZWRyYWx8ZW58MHx8fHwxNzQ3NzA3MDk5fDA&ixlib=rb-4.1.0&q=80&w=1080',
    rating: 4.5,
    feature: '접근성 좋아요',
  },
]
</script>
