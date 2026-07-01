<template>
  <div class="p-4">
    <h1 class="text-lg font-bold mb-2">환영합니다</h1>
    <p class="text-gray-600">{{ auth.user?.name }} ({{ auth.user?.username }}) 님 로그인됨</p>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { useAuthStore } from "@/stores/auth";
const auth = useAuthStore();
</script>
