<template>
  <section class="mb-12">
    <h2 class="font-bold text-lg mb-2">추천 명소</h2>
    <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
      <div
        v-for="(place, index) in places"
        :key="index"
        class="border border-gray-200 rounded-md overflow-hidden group hover:shadow-md transition-shadow"
      >
        <div class="h-40 overflow-hidden">
          <img
            :src="place.image"
            :alt="place.title"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <div class="p-3">
          <h3 class="font-medium">{{ place.title }}</h3>
          <div class="flex items-center mt-2">
            <div class="flex text-yellow-400">
              <span v-for="star in 5" :key="star" class="material-symbols-outlined text-sm">
                {{ star <= place.rating ? "star" : star - 0.5 <= place.rating ? "star_half" : "star" }}
              </span>
            </div>
            <span class="text-xs text-gray-500 ml-1">({{ place.reviews }})</span>
          </div>
          <div class="flex justify-between mt-2">
            <div class="text-xs">{{ place.feature }}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
const places = [
  {
    title: "강릉명승여행",
    image:
      "https://images.unsplash.com/photo-1632150050176-90c896622560?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxnYW5nbmV1bmd8ZW58MHx8fHwxNzQ3NzA2OTcyfDA&ixlib=rb-4.1.0&q=80&w=1080",
    rating: 4.5,
    reviews: 589,
    feature: "접근성 좋아요",
  },
  {
    title: "제주올레사진",
    image:
      "https://images.unsplash.com/photo-1612977512598-3b8d6a498bbb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxqZWp1JTIwaXNsYW5kfGVufDB8fHx8MTc0NzcwNjk4NXww&ixlib=rb-4.1.0&q=80&w=1080",
    rating: 4.5,
    reviews: 2491,
    feature: "인원수 필요해요",
  },
  {
    title: "서울, 메인+이미지",
    image:
      "https://images.unsplash.com/photo-1538485399081-7191377e8241?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxzZW91bHxlbnwwfHx8fDE3NDc3MDY5OTV8MA&ixlib=rb-4.1.0&q=80&w=1080",
    rating: 5,
    reviews: 1735,
    feature: "WIFI 무료",
  },
  {
    title: "한옥풍돌하우스",
    image:
      "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxzYW50b3Jpbml8ZW58MHx8fHwxNzQ3NzA3MDEwfDA&ixlib=rb-4.1.0&q=80&w=1080",
    rating: 5,
    reviews: 802,
    feature: "해변 접근성",
  },
  {
    title: "한옥풍돌하우스2",
    image:
      "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxzYW50b3Jpbml8ZW58MHx8fHwxNzQ3NzA3MDEwfDA&ixlib=rb-4.1.0&q=80&w=1080",
    rating: 5,
    reviews: 802,
    feature: "해변 접근성",
  },
];
</script>
