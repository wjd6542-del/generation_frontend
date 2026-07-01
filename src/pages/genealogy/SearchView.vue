<template>
  <div class="searchpage">
    <header class="phead">
      <div>
        <p class="eyebrow">연생 · 인물</p>
        <h1 class="ttl">인물 검색</h1>
      </div>
      <span class="count">총 <b>{{ total }}</b>명</span>
    </header>

    <div class="bar">
      <div class="f-name"><BaseInput v-model="q.name" label="이름" placeholder="이름 또는 한자" @keyup.enter="search" /></div>
      <div class="f-gen"><BaseInput v-model.number="q.generation" label="대손" type="number" placeholder="예: 3" @keyup.enter="search" /></div>
      <button class="go" @click="search">검색</button>
    </div>

    <div class="tablewrap">
      <BaseTable :columns="columns" :rows="rows" :loading="loading" rowKey="id" @row-click="onRow">
        <template #name="{ row }">
          <span class="nm">{{ row.name }}</span>
        </template>
        <template #gender="{ value }">
          <span class="gchip" :class="value === 'M' ? 'm' : 'f'">{{ value === 'M' ? '남' : '여' }}</span>
        </template>
        <template #generation="{ value }">
          <span v-if="value" class="gen">{{ value }}대손</span><span v-else class="dash">-</span>
        </template>
      </BaseTable>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, reactive, onMounted } from "vue";
import { useRouter } from "vue-router";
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
  { key: "generation", label: "대손", sortable: true, width: "90px", align: "center" },
  { key: "gender", label: "성별", width: "90px", align: "center" },
  { key: "birth_year", label: "생년", width: "110px", align: "center" },
  { key: "death_year", label: "몰년", width: "110px", align: "center" },
];

async function search() {
  loading.value = true;
  try {
    const res = await genealogyApi.personList({ name: q.name || undefined, generation: q.generation ?? undefined, size: 200 });
    rows.value = res.rows || [];
    total.value = res.total || 0;
  } finally {
    loading.value = false;
  }
}
function onRow(row) { if (row?.id) router.push(`/person/${row.id}`); }
onMounted(search);
</script>

<style scoped>
.searchpage { max-width: 1040px; margin: 0 auto; }
.phead { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 1rem; }
.eyebrow { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.2em; color: var(--seal); }
.ttl { font-family: "Noto Serif KR", serif; font-size: 1.6rem; font-weight: 700; color: var(--ink); margin-top: 0.2rem; }
.count { font-size: 0.85rem; color: #857a68; }
.count b { color: var(--seal); font-size: 1rem; }

.bar {
  display: flex;
  align-items: flex-end;
  gap: 0.6rem;
  padding: 1rem;
  background: #fffdf7;
  border: 1px solid #e6d9bd;
  border-radius: 14px;
  margin-bottom: 1rem;
}
.f-name { width: 260px; }
.f-gen { width: 120px; }
.go {
  height: 44px;
  padding: 0 1.3rem;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.9rem;
  color: #fdefe2;
  background: linear-gradient(180deg, #bd4133, var(--seal) 55%, #9c2c22);
  border: 1px solid #8e2a20;
  transition: filter 0.15s, transform 0.08s;
}
.go:hover { filter: brightness(1.05); }
.go:active { transform: translateY(1px); }

/* BaseTable 를 한지·명조 톤으로 리스타일 (검색 화면 한정) */
.tablewrap {
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid #e6d9bd;
  box-shadow: 0 6px 18px rgba(120, 92, 42, 0.08);
}
.tablewrap :deep(> div) { background: transparent; border: none; border-radius: 0; }
.tablewrap :deep(table) { background: #fffdf7; }
.tablewrap :deep(thead) {
  background: linear-gradient(180deg, #efe6d2, #e7dcc2);
}
.tablewrap :deep(thead th) {
  border: none;
  border-bottom: 2px solid #d7c8a6;
  color: #6b5f4b;
  font-family: "Noto Serif KR", serif;
  font-weight: 700;
  font-size: 0.82rem;
  padding: 0.7rem 0.9rem;
}
.tablewrap :deep(tbody td) {
  border: none;
  border-bottom: 1px solid #efe6d2;
  padding: 0.65rem 0.9rem;
  font-size: 0.9rem;
  color: #2a241d;
}
.tablewrap :deep(tbody tr) { cursor: pointer; transition: background 0.12s; }
.tablewrap :deep(tbody tr:hover) { background: #f7efdd; }

.nm { font-weight: 700; color: var(--ink); }
.gen { font-size: 0.82rem; color: #6b5f4b; }
.dash { color: #bbae95; }
.gchip {
  display: inline-block;
  min-width: 34px;
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 700;
}
.gchip.m { background: rgba(46, 71, 86, 0.12); color: #2e4756; }
.gchip.f { background: rgba(178, 58, 46, 0.12); color: var(--seal); }
</style>
