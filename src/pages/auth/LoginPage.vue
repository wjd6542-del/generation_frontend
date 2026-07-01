<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <form class="bg-white p-8 rounded shadow w-80 space-y-4" @submit.prevent="onSubmit">
      <h1 class="text-xl font-bold text-center">족보 로그인</h1>
      <input v-model="username" class="w-full border rounded px-3 py-2" placeholder="아이디" />
      <input v-model="password" type="password" class="w-full border rounded px-3 py-2" placeholder="비밀번호" />
      <button class="w-full bg-gray-800 text-white rounded py-2" type="submit">로그인</button>
      <p v-if="error" class="text-red-500 text-sm text-center">{{ error }}</p>
    </form>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "@/api/api";
import { useAuthStore } from "@/stores/auth";

const username = ref("");
const password = ref("");
const error = ref("");
const router = useRouter();
const auth = useAuthStore();

async function onSubmit() {
  error.value = "";
  try {
    const { data } = await api.post("/auth/login", {
      username: username.value,
      password: password.value,
    });
    auth.login(data);
    router.replace("/");
  } catch (e: any) {
    error.value = e?.message || "로그인 실패";
  }
}
</script>
