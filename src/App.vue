<template>
  <RootLayout />
  <BaseModal />
</template>

<script setup lang="ts">
// @ts-nocheck
import RootLayout from "@/layouts/RootLayout.vue";
import BaseModal from "@/components/base/BaseModal.vue";
import { onBeforeMount } from "vue";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();
onBeforeMount(() => auth.restore());
</script>
