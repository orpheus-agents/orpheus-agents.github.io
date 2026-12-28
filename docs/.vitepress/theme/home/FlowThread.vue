<script setup lang="ts">
import type { Post } from './flow'

defineProps<{ place: string, posts: Post[], idle: string }>()

// Heights of the bars of a voice message, px.
const wave = [5, 9, 14, 8, 16, 11, 6, 13, 18, 10, 7, 15, 12, 5, 9, 17, 11, 6, 13, 8, 15, 10, 6, 4]

const initials = (name: string) => name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase()
</script>

<template>
  <div class="thread thread-live">
    <p class="thread-place">{{ place }}</p>
    <div class="thread-posts">
      <p v-if="!posts.length" class="thread-idle">{{ idle }}</p>
      <article v-for="post in posts" :key="post.text" class="thread-post" :class="post.from">
        <p v-if="post.from === 'service'" class="thread-service"><b>{{ post.name }}</b> {{ post.text }}</p>
        <template v-else>
          <span class="thread-face" aria-hidden="true">{{ post.from === 'agent' ? '' : initials(post.name) }}</span>
          <div>
            <p class="thread-name">{{ post.name }} <span v-if="post.mark">{{ post.mark }}</span></p>
            <p v-if="post.voice" class="thread-voice"><span aria-hidden="true"><i v-for="(height, index) in wave" :key="index" :style="{ height: `${height}px` }" /></span>{{ post.voice }}</p>
            <p class="thread-text">{{ post.text }}</p>
            <p v-if="post.file" class="thread-file">{{ post.file }}</p>
          </div>
        </template>
      </article>
    </div>
  </div>
</template>
