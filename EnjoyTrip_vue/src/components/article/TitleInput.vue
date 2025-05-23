<template>
  <div>
    <label for="title" class="block text-gray-700 mb-1">제목</label>
    <input
      id="title"
      type="text"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      maxlength="100"
      placeholder="제목을 입력해주세요"
      class="w-full border border-gray-300 rounded p-2"
    />
  </div>
</template>

<script setup>
defineProps(['modelValue'])
defineEmits(['update:modelValue'])
</script>
