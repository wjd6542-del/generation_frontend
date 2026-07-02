<template>
  <div class="max-w-3xl mx-auto space-y-4" v-if="person">
    <div class="flex items-center gap-2">
      <h1 class="text-xl font-bold">{{ person.name }} <span class="text-gray-400 text-base">{{ person.name_hanja }}</span></h1>
      <span v-if="person.generation" class="text-sm text-gray-500">{{ person.generation }}대손</span>
      <div v-if="!modal" class="ml-auto flex gap-2">
        <router-link :to="`/tree`" class="px-2 py-1 text-sm border rounded">계보도</router-link>
        <router-link :to="`/person/${person.id}/edit`" class="px-2 py-1 text-sm bg-gray-800 text-white rounded">편집</router-link>
      </div>
    </div>
    <section class="bg-white border rounded p-3">
      <h2 class="font-semibold mb-2">기본 정보</h2>
      <dl class="grid grid-cols-2 gap-y-1 text-sm">
        <dt class="text-gray-500">성별</dt><dd>{{ person.gender === 'M' ? '남' : '여' }}</dd>
        <dt class="text-gray-500">자(字)</dt><dd>{{ person.courtesy_name || '-' }}</dd>
        <dt class="text-gray-500">호(號)</dt><dd>{{ person.pen_name || '-' }}</dd>
        <dt class="text-gray-500">시호</dt><dd>{{ person.posthumous_name || '-' }}</dd>
        <dt class="text-gray-500">파(派)</dt><dd>{{ person.branch?.name || '-' }}</dd>
        <dt class="text-gray-500">생년</dt><dd>{{ person.birth_year || '-' }}</dd>
        <dt class="text-gray-500">몰년(사망년)</dt><dd>{{ person.death_year || '-' }}</dd>
        <dt class="text-gray-500">주소</dt><dd>{{ person.address || '-' }}</dd>
        <dt class="text-gray-500">묘소</dt><dd>{{ person.tomb || '-' }}</dd>
      </dl>
      <p v-if="person.bio" class="mt-2 text-sm whitespace-pre-wrap">{{ person.bio }}</p>
    </section>
    <section class="bg-white border rounded p-3">
      <h2 class="font-semibold mb-2">부모</h2>
      <div class="text-sm flex gap-4">
        <span>부: <router-link v-if="person.father" :to="`/person/${person.father.id}`" class="text-blue-600">{{ person.father.name }}</router-link><span v-else>-</span></span>
        <span>모: <router-link v-if="person.mother" :to="`/person/${person.mother.id}`" class="text-blue-600">{{ person.mother.name }}</router-link><span v-else>-</span></span>
      </div>
    </section>
    <section class="bg-white border rounded p-3">
      <h2 class="font-semibold mb-2">배우자 ({{ person.spouses.length }})</h2>
      <ul class="text-sm space-y-1">
        <li v-for="s in person.spouses" :key="s.marriage_id"><span class="text-gray-500 mr-2">{{ s.type || ('제'+s.order) }}</span>{{ s.name }} <span class="text-gray-400">{{ s.name_hanja }}</span></li>
        <li v-if="!person.spouses.length" class="text-gray-400">없음</li>
      </ul>
    </section>
    <section class="bg-white border rounded p-3">
      <h2 class="font-semibold mb-2">자녀 (모친별)</h2>
      <div v-for="g in person.children_by_mother" :key="g.mother_id ?? 'none'" class="mb-2">
        <div class="text-xs text-gray-500">{{ motherName(g.mother_id) }}</div>
        <ul class="text-sm flex flex-wrap gap-x-3"><li v-for="c in g.children" :key="c.id"><router-link :to="`/person/${c.id}`" class="text-blue-600">{{ c.name }}</router-link></li></ul>
      </div>
      <div v-if="!person.children_by_mother.length" class="text-gray-400 text-sm">없음</div>
    </section>
    <section class="bg-white border rounded p-3">
      <h2 class="font-semibold mb-2">형제 ({{ person.siblings.length }})</h2>
      <ul class="text-sm flex flex-wrap gap-x-3"><li v-for="sib in person.siblings" :key="sib.id"><router-link :to="`/person/${sib.id}`" :class="sib.id===person.id?'font-bold':'text-blue-600'">{{ sib.name }}</router-link></li></ul>
    </section>
  </div>
  <div v-else-if="error" class="text-red-500">{{ error }}</div>
  <div v-else class="text-gray-500">불러오는 중…</div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, watch, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { genealogyApi } from "@/api/genealogy";
const props = defineProps({ id: [Number, String], modal: Boolean });
const route = useRoute();
const person = ref(null);
const error = ref("");
const pid = computed(() => props.id ?? route.params.id);
function motherName(mid) {
  if (mid == null) return "모친 미상";
  const s = person.value?.spouses?.find((x) => x.id === mid);
  return s ? s.name : "모친(id " + mid + ")";
}
async function load(id) {
  person.value = null; error.value = "";
  try { person.value = await genealogyApi.personGet(Number(id)); } catch (e) { error.value = e?.message || "인물을 불러오지 못했습니다."; }
}
onMounted(() => load(pid.value));
watch(pid, (id) => { if (id) load(id); });
</script>
