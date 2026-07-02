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
      <div class="f-name"><BaseInput v-model="q.name" label="이름" placeholder="이름 또는 한자" @keyup.enter="onSearch" /></div>
      <div class="f-gen"><BaseInput v-model.number="q.generation" label="대손" type="number" placeholder="예: 3" @keyup.enter="onSearch" /></div>
      <button class="go" @click="onSearch">검색</button>
    </div>

    <div class="tablewrap">
      <table class="tbl">
        <thead>
          <tr>
            <th class="w-act"></th>
            <th>이름</th>
            <th>한자</th>
            <th class="c w-sm">대손</th>
            <th class="c w-sm">성별</th>
            <th class="c w-md">생년</th>
            <th class="c w-md">몰년</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading"><td colspan="7" class="state">불러오는 중…</td></tr>
          <tr v-else-if="!rows.length"><td colspan="7" class="state">검색 결과가 없습니다.</td></tr>
          <tr v-for="row in rows" v-else :key="row.id" class="rrow" @click="goDetail(row)">
            <td class="c w-act">
              <button class="del" title="삭제" @click.stop="onDelete(row)"><i class="fa-solid fa-trash-can"></i></button>
            </td>
            <td><span class="nm">{{ row.name }}</span></td>
            <td class="hanja">{{ row.name_hanja || "-" }}</td>
            <td class="c"><span v-if="row.generation" class="gen">{{ row.generation }}대손</span><span v-else class="dash">-</span></td>
            <td class="c"><span class="gchip" :class="row.gender === 'M' ? 'm' : 'f'">{{ row.gender === "M" ? "남" : "여" }}</span></td>
            <td class="c">{{ row.birth_year || "-" }}</td>
            <td class="c">{{ row.death_year || "-" }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="rows.length" class="footbar">
      <label class="psize">
        페이지당
        <select v-model.number="size" class="psel" @change="onSizeChange">
          <option :value="20">20개</option>
          <option :value="50">50개</option>
          <option :value="100">100개</option>
        </select>
      </label>

      <div v-if="totalPages > 1" class="pager">
        <button class="pg" :disabled="page <= 1" @click="goPage(page - 1)"><i class="fa-solid fa-chevron-left"></i></button>
        <button
          v-for="p in pageWindow"
          :key="p"
          class="pg num"
          :class="{ on: p === page }"
          @click="goPage(p)"
        >{{ p }}</button>
        <button class="pg" :disabled="page >= totalPages" @click="goPage(page + 1)"><i class="fa-solid fa-chevron-right"></i></button>
        <span class="pinfo">{{ page }} / {{ totalPages }} 페이지</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, reactive, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useToast } from "vue-toastification";
import BaseInput from "@/components/base/BaseInput.vue";
import { alertStore } from "@/plugins/alert.store";
import { genealogyApi } from "@/api/genealogy";

const router = useRouter();
const toast = useToast();
const q = reactive({ name: "", generation: null });
const rows = ref([]);
const total = ref(0);
const page = ref(1);
const size = ref(20);
const loading = ref(false);

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / size.value)));
const pageWindow = computed(() => {
  const win = 5;
  let start = Math.max(1, page.value - Math.floor(win / 2));
  let end = Math.min(totalPages.value, start + win - 1);
  start = Math.max(1, end - win + 1);
  const arr = [];
  for (let i = start; i <= end; i++) arr.push(i);
  return arr;
});

async function load() {
  loading.value = true;
  try {
    const res = await genealogyApi.personList({
      name: q.name || undefined,
      generation: q.generation ?? undefined,
      page: page.value,
      size: size.value,
    });
    rows.value = res.rows || [];
    total.value = res.total || 0;
  } finally {
    loading.value = false;
  }
}
function onSearch() { page.value = 1; load(); }
function onSizeChange() { page.value = 1; load(); }
function goPage(p) {
  if (p < 1 || p > totalPages.value || p === page.value) return;
  page.value = p;
  load();
}
function goDetail(row) { if (row?.id) router.push(`/person/${row.id}`); }

async function onDelete(row) {
  const ok = await alertStore.openConfirm(`'${row.name}' 인물을 삭제할까요?`, "인물 삭제", "danger");
  if (!ok) return;
  try {
    await genealogyApi.personDelete(row.id);
    toast.success("삭제되었습니다.");
    // 마지막 페이지에서 마지막 항목 삭제 시 페이지 보정
    if (rows.value.length === 1 && page.value > 1) page.value -= 1;
    await load();
  } catch (e) {
    toast.error(e?.message || "삭제할 수 없습니다.");
  }
}

onMounted(load);
</script>

<style scoped>
.searchpage { max-width: 1040px; margin: 0 auto; }
.phead { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 1rem; }
.eyebrow { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.2em; color: var(--seal); }
.ttl { font-family: "Noto Serif KR", serif; font-size: 1.6rem; font-weight: 700; color: var(--ink); margin-top: 0.2rem; }
.count { font-size: 0.85rem; color: #857a68; }
.count b { color: var(--seal); font-size: 1rem; }

.bar {
  display: flex; align-items: flex-end; gap: 0.6rem;
  padding: 1rem; background: #fffdf7; border: 1px solid #e6d9bd; border-radius: 14px; margin-bottom: 1rem;
}
.f-name { width: 260px; }
.f-gen { width: 120px; }
.go {
  height: 44px; padding: 0 1.3rem; border-radius: 10px; font-weight: 700; font-size: 0.9rem;
  color: #fdefe2; background: linear-gradient(180deg, #bd4133, var(--seal) 55%, #9c2c22);
  border: 1px solid #8e2a20; transition: filter 0.15s, transform 0.08s;
}
.go:hover { filter: brightness(1.05); }
.go:active { transform: translateY(1px); }

.tablewrap {
  border-radius: 14px; overflow: hidden; border: 1px solid #e6d9bd;
  box-shadow: 0 6px 18px rgba(120, 92, 42, 0.08); background: #fffdf7;
}
.tbl { width: 100%; border-collapse: collapse; }
.tbl thead { background: linear-gradient(180deg, #efe6d2, #e7dcc2); }
.tbl th {
  text-align: left; padding: 0.7rem 0.9rem; border-bottom: 2px solid #d7c8a6;
  font-family: "Noto Serif KR", serif; font-weight: 700; font-size: 0.82rem; color: #6b5f4b;
}
.tbl td { padding: 0.6rem 0.9rem; border-bottom: 1px solid #efe6d2; font-size: 0.9rem; color: #2a241d; }
.tbl tbody tr:last-child td { border-bottom: none; }
.c { text-align: center; }
.w-act { width: 54px; }
.w-sm { width: 90px; }
.w-md { width: 108px; }
.rrow { cursor: pointer; transition: background 0.12s; }
.rrow:hover { background: #f7efdd; }
.state { text-align: center; padding: 2.2rem 0; color: #a2957f; }

.nm { font-weight: 700; color: var(--ink); }
.hanja { color: #6b5f4b; }
.gen { font-size: 0.82rem; color: #6b5f4b; }
.dash { color: #bbae95; }
.gchip { display: inline-block; min-width: 34px; padding: 0.1rem 0.5rem; border-radius: 999px; font-size: 0.74rem; font-weight: 700; }
.gchip.m { background: rgba(46, 71, 86, 0.12); color: #2e4756; }
.gchip.f { background: rgba(178, 58, 46, 0.12); color: var(--seal); }
.del {
  width: 30px; height: 30px; border-radius: 8px; color: #b39; color: #b58a80;
  transition: background 0.14s, color 0.14s;
}
.del:hover { background: rgba(178, 58, 46, 0.12); color: var(--seal); }

.footbar { display: flex; align-items: center; justify-content: space-between; gap: 0.8rem; margin-top: 1.1rem; flex-wrap: wrap; }
.psize { display: inline-flex; align-items: center; gap: 0.45rem; font-size: 0.8rem; color: #857a68; }
.psel {
  height: 34px; padding: 0 0.55rem; border-radius: 8px; font-size: 0.82rem; font-weight: 600; color: #6f6455;
  background: #fffdf7; border: 1px solid #ddceb0; outline: none; cursor: pointer;
}
.psel:focus { border-color: var(--seal); box-shadow: 0 0 0 3px rgba(178, 58, 46, 0.13); }
.pager { display: flex; align-items: center; gap: 0.3rem; justify-content: center; margin-left: auto; }
.pg {
  min-width: 34px; height: 34px; padding: 0 0.5rem; border-radius: 8px;
  font-size: 0.85rem; font-weight: 600; color: #6f6455; background: #fffdf7; border: 1px solid #ddceb0;
  transition: background 0.14s, color 0.14s;
}
.pg:hover:not(:disabled) { background: #f3ead6; }
.pg:disabled { opacity: 0.4; cursor: default; }
.pg.on { color: #fdefe2; background: var(--seal); border-color: #8e2a20; }
.pinfo { margin-left: 0.6rem; font-size: 0.8rem; color: #857a68; }
</style>
