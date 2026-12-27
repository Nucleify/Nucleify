<template>
  <div>
    <article style="max-width: 42rem; margin: 0 auto; padding: 2rem 1.25rem">
      <p v-if="pending">Loading…</p>
      <template v-else-if="post">
        <h1>{{ post.title }}</h1>
        <p v-if="post.excerpt" style="opacity: 0.8">{{ post.excerpt }}</p>
        <PostBody :blocks="post.body" />
      </template>
      <p v-else>Post not found.</p>
    </article>

    <section
      v-if="post && commentsEnabled"
      style="max-width: 42rem; margin: 0 auto; padding: 0 1.25rem 3rem"
    >
      <h2>Comments</h2>
      <ul style="list-style: none; padding: 0">
        <li v-for="c in comments" :key="c.id" style="margin: 0.75rem 0">
          <strong>{{ c.author_name }}</strong>
          <p style="margin: 0.25rem 0 0; white-space: pre-wrap">{{ c.body }}</p>
        </li>
      </ul>
      <form
        style="display: grid; gap: 0.75rem; margin-top: 1rem"
        @submit.prevent="submitComment"
      >
        <input v-model="form.authorName" required placeholder="Name" />
        <input v-model="form.authorEmail" type="email" placeholder="Email" />
        <textarea v-model="form.body" required rows="4" placeholder="Comment" />
        <button type="submit">Submit comment</button>
        <p v-if="commentOk" style="color: #86efac">{{ commentOk }}</p>
        <p v-if="commentError" style="color: #f87171">{{ commentError }}</p>
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import PostBody from '../../components/post_body/index.vue'

import { useBlogPost } from './utils/use_blog_post'

const {
  post,
  pending,
  comments,
  commentsEnabled,
  commentOk,
  commentError,
  form,
  submitComment,
} = useBlogPost()
</script>
