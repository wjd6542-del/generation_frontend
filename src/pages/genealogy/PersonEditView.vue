<template>
  <div class="max-w-2xl mx-auto space-y-4">
    <h1 class="text-xl font-bold">{{ isNew ? '인물 등록' : '인물 편집' }}</h1>
    <form class="bg-white border rounded p-4 grid grid-cols-2 gap-3" @submit.prevent="onSave">
      <BaseInput v-model="form.name" label="이름" required />
      <BaseInput v-model="form.name_hanja" label="한자" />
      <div>
        <label class="block text-[11px] font-semibold text-slate-600 mb-1">성별</label>
        <SearchSelect v-model="form.gender" :options="genderOptions" />
      </div>
      <BaseInput v-model.number="form.generation" label="세대(대수)" type="number" />
      <div>
        <label class="block text-[11px] font-semibold text-slate-600 mb-1">부친</label>
        <SearchSelect v-model="form.father_id" :options="personOptions" placeholder="부친 검색·선택" />
      </div>
      <div>
        <label class="block text-[11px] font-semibold text-slate-600 mb-1">모친</label>
        <SearchSelect v-model="form.mother_id" :options="personOptions" placeholder="모친 검색·선택" />
      </div>
      <BaseInput v-model.number="form.sib_order" label="형제 순서" type="number" />
      <BaseInput v-model.number="form.birth_year" label="생년" type="number" />
      <BaseInput v-model.number="form.death_year" label="몰년(사망년)" type="number" />
      <div class="col-span-2">
        <label class="block text-[11px] font-semibold text-slate-600 mb-1">파(派)</label>
        <SearchSelect v-model="form.branch_id" :options="branchOptions" placeholder="파 선택 (설정에서 등록)" />
      </div>
      <label class="text-sm col-span-2 flex items-center gap-2"><input v-model="form.is_lineage" type="checkbox" /> 부계 구성원(해제 시 배우자 등)</label>
      <label class="text-sm col-span-2">약력<textarea v-model="form.bio" rows="3" class="w-full border rounded px-2 py-1"></textarea></label>
      <div class="col-span-2 flex gap-2 items-center">
        <button type="submit" class="px-3 py-1.5 bg-gray-800 text-white rounded">{{ isNew ? '등록' : '저장' }}</button>
        <router-link v-if="!isNew" :to="`/person/${id}`" class="px-3 py-1.5 border rounded">상세</router-link>
        <span v-if="msg" class="text-sm" :class="msgErr ? 'text-red-500' : 'text-green-600'">{{ msg }}</span>
      </div>
    </form>

    <section v-if="!isNew" class="bg-white border rounded p-4">
      <h2 class="font-semibold mb-2">배우자</h2>
      <ul class="text-sm space-y-1 mb-3">
        <li v-for="m in marriages" :key="m.id" class="flex items-center gap-2">
          <span class="text-gray-500">{{ m.type || ('제'+m.order) }}</span><span>{{ m.spouse?.name }}</span>
          <button class="text-red-500 text-xs" @click="removeMarriage(m.id)">삭제</button>
        </li>
        <li v-if="!marriages.length" class="text-gray-400">없음</li>
      </ul>
      <div class="grid grid-cols-4 gap-2 items-end">
        <div class="col-span-2">
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">배우자 인물</label>
          <SearchSelect v-model="newSpouse.spouse_id" :options="personOptions" placeholder="배우자 검색·선택" />
        </div>
        <BaseInput v-model.number="newSpouse.order" label="순서" type="number" />
        <BaseInput v-model="newSpouse.type" label="구분(정실/계배)" />
        <button class="col-span-4 justify-self-start px-3 py-1.5 text-sm bg-gray-700 text-white rounded" @click="addMarriage">배우자 추가</button>
      </div>
      <p class="text-xs text-gray-400 mt-1">배우자로 지정할 인물이 목록에 없으면 먼저 '인물 등록'(구성원 체크 해제)으로 만드세요.</p>
    </section>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, reactive, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useToast } from "vue-toastification";
import BaseInput from "@/components/base/BaseInput.vue";
import SearchSelect from "@/components/base/SearchSelect.vue";
import { genealogyApi } from "@/api/genealogy";

const route = useRoute();
const router = useRouter();
const toast = useToast();
const id = computed(() => route.params.id);
const isNew = computed(() => !route.params.id);

const genderOptions = [{ value: "M", label: "남" }, { value: "F", label: "여" }];
const personOptions = ref([]);
const branchOptions = ref([]);

const form = reactive({
  clan_id: 1, name: "", name_hanja: "", gender: "M", is_lineage: true,
  generation: null, father_id: null, mother_id: null, branch_id: null, sib_order: 0,
  birth_year: null, death_year: null, bio: "",
});
const msg = ref(""); const msgErr = ref(false);
const marriages = ref([]);
const newSpouse = reactive({ spouse_id: null, order: 1, type: "" });

async function loadOptions() {
  const [pl, bl] = await Promise.all([
    genealogyApi.personList({ clan_id: 1, size: 200 }),
    genealogyApi.branchList(1),
  ]);
  personOptions.value = (pl.rows || []).map((p) => ({ value: p.id, label: `${p.name}${p.generation ? " (" + p.generation + "세)" : ""}` }));
  branchOptions.value = (bl || []).map((b) => ({ value: b.id, label: b.name }));
}
async function loadPerson() {
  await loadOptions();
  if (isNew.value) return;
  const p = await genealogyApi.personGet(Number(id.value));
  Object.assign(form, {
    clan_id: p.clan_id, name: p.name, name_hanja: p.name_hanja, gender: p.gender, is_lineage: p.is_lineage,
    generation: p.generation, father_id: p.father_id, mother_id: p.mother_id, branch_id: p.branch_id, sib_order: p.sib_order,
    birth_year: p.birth_year, death_year: p.death_year, bio: p.bio,
  });
  marriages.value = await genealogyApi.marriageListByMember(Number(id.value));
}
async function onSave() {
  msg.value = ""; msgErr.value = false;
  try {
    const body = { ...form };
    for (const k of ["father_id", "mother_id", "branch_id"]) {
      body[k] = body[k] === "" || body[k] == null ? null : Number(body[k]);
    }
    if (!isNew.value) body.id = Number(id.value);
    const saved = await genealogyApi.personSave(body);
    toast.success("저장되었습니다.");
    if (isNew.value) router.replace(`/person/${saved.id}/edit`); else await loadPerson();
  } catch (e) { msg.value = e?.message || "저장 실패"; msgErr.value = true; }
}
async function addMarriage() {
  if (!newSpouse.spouse_id) return;
  try {
    await genealogyApi.marriageSave({ member_id: Number(id.value), spouse_id: Number(newSpouse.spouse_id), order: newSpouse.order || 1, type: newSpouse.type || null });
    newSpouse.spouse_id = null; newSpouse.type = "";
    marriages.value = await genealogyApi.marriageListByMember(Number(id.value));
  } catch (e) { toast.error(e?.message || "배우자 추가 실패"); }
}
async function removeMarriage(mid) {
  try { await genealogyApi.marriageDelete(mid); marriages.value = await genealogyApi.marriageListByMember(Number(id.value)); }
  catch (e) { toast.error(e?.message || "삭제 실패"); }
}
onMounted(loadPerson);
watch(() => route.params.id, loadPerson);
</script>
