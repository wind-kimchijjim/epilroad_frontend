import { defineStore } from 'pinia'

export const imageStore = defineStore('image', () => {
  const baseUrl = 'https://epiroad.s3.ap-northeast-2.amazonaws.com/'

  const imageUrl = (fileName) => {
    return `${baseUrl}${fileName}`
  }

  return {
    imageUrl,
  }
})
