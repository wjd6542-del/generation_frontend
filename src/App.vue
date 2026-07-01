<template>
  <RootLayout />
</template>

<script setup lang="ts">
// @ts-nocheck
import RootLayout from "@/layouts/RootLayout.vue";
import { onBeforeMount } from "vue";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();
onBeforeMount(() => auth.restore());
</script>
