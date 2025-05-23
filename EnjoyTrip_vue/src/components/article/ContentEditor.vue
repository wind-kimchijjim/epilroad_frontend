<template>
  <div>
    <label for="content" class="block text-gray-700 mb-1">내용</label>
    <textarea
      id="content"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      placeholder="내용을 입력해주세요"
      rows="10"
      class="w-full border border-gray-300 rounded p-2"
    />
  </div>
</template>

<script setup>
defineProps(['modelValue'])
defineEmits(['update:modelValue'])
</script>
