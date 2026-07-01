<template>
  <div class="space-y-3">
    <div class="flex items-end gap-2">
      <div class="w-56"><BaseInput v-model="q.name" label="이름" placeholder="이름 검색" @keyup.enter="search" /></div>
      <div class="w-28"><BaseInput v-model.number="q.generation" label="세대" type="number" @keyup.enter="search" /></div>
      <button class="px-3 h-[30px] bg-gray-800 text-white rounded-md text-xs" @click="search">검색</button>
      <span class="text-xs text-gray-500 mb-1.5">총 {{ total }}명</span>
    </div>
    <BaseTable :columns="columns" :rows="rows" :loading="loading" rowKey="id" @row-click="onRow">
      <template #gender="{ value }">{{ value === 'M' ? '남' : '여' }}</template>
    </BaseTable>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import { onMounted } from "vue";
import BaseInput from "@/components/base/BaseInput.vue";
import BaseTable from "@/components/base/BaseTable.vue";
import { genealogyApi } from "@/api/genealogy";

const router = useRouter();
const q = reactive({ name: "", generation: null });
const rows = ref([]);
const total = ref(0);
const loading = ref(false);

const columns = [
  { key: "name", label: "이름", sortable: true },
  { key: "name_hanja", label: "한자" },
  { key: "generation", label: "세", sortable: true, width: "80px", align: "center" },
  { key: "gender", label: "성별", width: "80px", align: "center" },
  { key: "birth_year", label: "생년", width: "100px", align: "center" },
  { key: "death_year", label: "몰년", width: "100px", align: "center" },
];

async function search() {
  loading.value = true;
  try {
    const res = await genealogyApi.personList({ name: q.name || undefined, generation: q.generation ?? undefined, size: 200 });
    rows.value = res.rows || []; total.value = res.total || 0;
  } finally { loading.value = false; }
}
function onRow(row) { if (row?.id) router.push(`/person/${row.id}`); }
onMounted(search);
</script>
