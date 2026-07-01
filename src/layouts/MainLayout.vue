<template>
  <div class="flex flex-col h-screen">
    <header class="flex items-center gap-4 px-4 h-14 border-b bg-white">
      <span class="font-bold">족보 시스템</span>
      <nav class="flex gap-3 text-sm">
        <router-link to="/tree" class="text-gray-700 hover:text-black">계보도</router-link>
        <router-link to="/search" class="text-gray-700 hover:text-black">검색</router-link>
        <router-link to="/person/new" class="text-gray-700 hover:text-black">인물 등록</router-link>
      </nav>
      <button class="ml-auto text-sm text-gray-600" @click="onLogout">로그아웃</button>
    </header>
    <main class="flex-1 overflow-auto p-4 bg-gray-50">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { useAuthStore } from "@/stores/auth";
import { useRouter } from "vue-router";

const auth = useAuthStore();
const router = useRouter();

function onLogout() {
  auth.logout();
  router.replace("/login");
}
</script>
