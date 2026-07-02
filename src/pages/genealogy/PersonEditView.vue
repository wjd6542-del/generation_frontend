<template>
  <div class="editpage">
    <header class="phead">
      <p class="eyebrow">연생 · 인물</p>
      <h1 class="ttl">{{ isNew ? "인물 등록" : "인물 편집" }}</h1>
    </header>

    <form class="card" @submit.prevent="onSave">
      <div class="sec">
        <h2 class="sh">기본</h2>
        <div class="grid">
          <BaseInput v-model="form.name" label="이름" required />
          <BaseInput v-model="form.name_hanja" label="한자" />
          <div class="fld">
            <label class="lbl">성별</label>
            <SearchSelect v-model="form.gender" :options="genderOptions" />
          </div>
          <BaseInput v-if="form.is_lineage" v-model.number="form.generation" label="대손(代孫)" type="number" placeholder="시조 기준 몇 대손" />
          <BaseInput v-if="form.is_lineage" v-model.number="form.sib_order" label="형제 순서" type="number" />
          <label class="fld toggle">
            <span class="lbl">부계 구성원</span>
            <span class="sw" :class="{ on: form.is_lineage }" @click="form.is_lineage = !form.is_lineage">
              <span class="knob"></span>
            </span>
            <span class="sw-hint">{{ form.is_lineage ? "성씨 구성원" : "배우자 등" }}</span>
          </label>
        </div>
      </div>

      <div v-if="form.is_lineage" class="sec">
        <h2 class="sh">계보</h2>
        <div class="grid">
          <div class="fld">
            <label class="lbl">부친</label>
            <SearchSelect v-model="form.father_id" :options="personOptions" placeholder="부친 검색·선택" />
          </div>
          <div class="fld">
            <label class="lbl">모친</label>
            <SearchSelect v-model="form.mother_id" :options="personOptions" placeholder="모친 검색·선택" />
          </div>
          <div class="fld col2">
            <label class="lbl">파(派)</label>
            <SearchSelect v-model="form.branch_id" :options="branchOptions" placeholder="파 선택 (설정에서 등록)" />
          </div>
        </div>
      </div>

      <div class="sec">
        <h2 class="sh">생몰 · 약력</h2>
        <div class="grid">
          <BaseInput v-model.number="form.birth_year" label="생년" type="number" />
          <BaseInput v-model.number="form.death_year" label="몰년(사망년)" type="number" />
          <div class="fld col2">
            <label class="lbl">약력</label>
            <textarea v-model="form.bio" rows="3" class="ta" placeholder="생애·행적 등"></textarea>
          </div>
        </div>
      </div>

      <div class="sec">
        <h2 class="sh">주소 · 묘소 <span class="opt">(선택)</span></h2>
        <div class="grid">
          <div class="fld col2 addr">
            <label class="lbl">주소</label>
            <div class="addr-row">
              <input v-model="form.address" class="ta addr-in" placeholder="주소 검색으로 입력" />
              <button type="button" class="find" @click="openPostcode('address')">주소 검색</button>
            </div>
          </div>
          <div class="fld col2 addr">
            <label class="lbl">묘소</label>
            <div class="addr-row">
              <input v-model="form.tomb" class="ta addr-in" placeholder="주소 검색 또는 직접 입력" />
              <button type="button" class="find" @click="openPostcode('tomb')">주소 검색</button>
            </div>
          </div>
        </div>
      </div>

      <div class="actions">
        <button type="submit" class="btn primary">{{ isNew ? "등록" : "저장" }}</button>
        <router-link v-if="!isNew" :to="`/person/${id}`" class="btn ghost">상세 보기</router-link>
        <span v-if="msg" class="msg" :class="{ err: msgErr }">{{ msg }}</span>
      </div>
    </form>

    <section v-if="!isNew" class="card spouse">
      <h2 class="sh">배우자</h2>
      <ul class="slist">
        <li v-for="m in marriages" :key="m.id" class="srow">
          <span class="stype">{{ m.type || ("제" + m.order) }}</span>
          <span class="sname">{{ m.spouse?.name }}</span>
          <button class="sdel" @click="removeMarriage(m.id)" title="삭제"><i class="fa-solid fa-xmark"></i></button>
        </li>
        <li v-if="!marriages.length" class="sempty">등록된 배우자가 없습니다.</li>
      </ul>

      <div class="addrow">
        <div class="fld grow">
          <label class="lbl">배우자 인물</label>
          <SearchSelect v-model="newSpouse.spouse_id" :options="personOptions" placeholder="배우자 검색·선택" />
        </div>
        <BaseInput v-model.number="newSpouse.order" label="순서" type="number" />
        <BaseInput v-model="newSpouse.type" label="구분" placeholder="정실/계배" />
        <button class="btn primary sm" @click="addMarriage">추가</button>
      </div>
      <p class="tip">목록에 없으면 먼저 '인물 등록'(부계 구성원 해제)으로 배우자를 만드세요.</p>
    </section>

    <DaumPostcodeModal v-model="postcodeOpen" @select="applyAddress" />
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, reactive, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useToast } from "vue-toastification";
import BaseInput from "@/components/base/BaseInput.vue";
import SearchSelect from "@/components/base/SearchSelect.vue";
import DaumPostcodeModal from "@/components/base/DaumPostcodeModal.vue";
import { genealogyApi } from "@/api/genealogy";

const props = defineProps({
  id: [Number, String],
  modal: Boolean,
  presetFatherId: [Number, String],
  presetGen: [Number, String],
  spouseOf: [Number, String],
  presetLineage: [String, Number, Boolean],
  presetGender: String,
  presetBranchId: [Number, String],
});
const emit = defineEmits(["saved"]);
const route = useRoute();
const router = useRouter();
const toast = useToast();
const id = computed(() => props.id ?? route.params.id);
const isNew = computed(() => !(props.id ?? route.params.id));

const genderOptions = [{ value: "M", label: "남" }, { value: "F", label: "여" }];
const personOptions = ref([]);
const branchOptions = ref([]);

const form = reactive({
  clan_id: 1, name: "", name_hanja: "", gender: "M", is_lineage: true,
  generation: null, father_id: null, mother_id: null, branch_id: null, sib_order: 0,
  birth_year: null, death_year: null, bio: "", address: "", tomb: "",
});
const postcodeOpen = ref(false);
const postcodeTarget = ref("address");
function openPostcode(target) { postcodeTarget.value = target; postcodeOpen.value = true; }
function applyAddress(res) { form[postcodeTarget.value] = res.address; }
const msg = ref(""); const msgErr = ref(false);
const marriages = ref([]);
const newSpouse = reactive({ spouse_id: null, order: 1, type: "" });
// 트리에서 "배우자 등록"으로 진입한 경우 대상 구성원 id
const spouseOf = ref(null);

// 트리에서 넘어온 컨텍스트(자녀/배우자 등록)를 폼에 반영 (모달 prop 또는 라우트 쿼리)
function applyQueryPrefill() {
  const q = route.query;
  const fatherId = props.presetFatherId ?? q.father_id;
  const gen = props.presetGen ?? q.gen;
  const spOf = props.spouseOf ?? q.spouse_of;
  const lineage = props.presetLineage ?? q.lineage;
  if (fatherId) form.father_id = Number(fatherId);
  if (gen) form.generation = Number(gen);
  if (props.presetBranchId) form.branch_id = Number(props.presetBranchId); // 자녀=부모 파 상속
  if (spOf) {
    spouseOf.value = Number(spOf);
    form.is_lineage = false;
    // 배우자는 구성원과 반대 성별로 자동 설정
    if (props.presetGender) form.gender = props.presetGender;
    else genealogyApi.personGet(Number(spOf)).then((m) => { form.gender = m.gender === "M" ? "F" : "M"; }).catch(() => {});
  }
  if (lineage === "0" || lineage === 0 || lineage === false) form.is_lineage = false;
}

async function loadOptions() {
  const [pl, bl] = await Promise.all([
    genealogyApi.personList({ clan_id: 1, size: 200 }),
    genealogyApi.branchList(1),
  ]);
  personOptions.value = (pl.rows || []).map((p) => ({ value: p.id, label: `${p.name}${p.generation ? " (" + p.generation + "대손)" : ""}` }));
  branchOptions.value = (bl || []).map((b) => ({ value: b.id, label: b.name }));
}
async function loadPerson() {
  await loadOptions();
  if (isNew.value) { applyQueryPrefill(); return; }
  const p = await genealogyApi.personGet(Number(id.value));
  Object.assign(form, {
    clan_id: p.clan_id, name: p.name, name_hanja: p.name_hanja, gender: p.gender, is_lineage: p.is_lineage,
    generation: p.generation, father_id: p.father_id, mother_id: p.mother_id, branch_id: p.branch_id, sib_order: p.sib_order,
    birth_year: p.birth_year, death_year: p.death_year, bio: p.bio, address: p.address || "", tomb: p.tomb || "",
  });
  marriages.value = await genealogyApi.marriageListByMember(Number(id.value));
}
async function onSave() {
  msg.value = ""; msgErr.value = false;
  try {
    const body = { ...form };
    // 배우자(비계보)는 계보 필드를 비운다
    if (!body.is_lineage) {
      body.father_id = null; body.mother_id = null; body.branch_id = null;
      body.generation = null; body.sib_order = 0;
    }
    for (const k of ["father_id", "mother_id", "branch_id"]) {
      body[k] = body[k] === "" || body[k] == null ? null : Number(body[k]);
    }
    if (!isNew.value) body.id = Number(id.value);
    const saved = await genealogyApi.personSave(body);
    // 배우자 등록 컨텍스트면 혼인 생성
    if (isNew.value && spouseOf.value) {
      await genealogyApi.marriageSave({ member_id: spouseOf.value, spouse_id: saved.id, order: 1 });
    }
    toast.success(spouseOf.value ? "배우자가 등록되었습니다." : "저장되었습니다.");
    // 모달: 닫고 부모(트리)가 갱신
    if (props.modal) { emit("saved", saved); return; }
    // 페이지 모드 네비게이션
    if (isNew.value && spouseOf.value) return router.replace(`/person/${spouseOf.value}`);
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

<style scoped>
.editpage { max-width: 720px; margin: 0 auto; }
.phead { margin-bottom: 1.1rem; }
.eyebrow { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.2em; color: var(--seal); }
.ttl { font-family: "Noto Serif KR", serif; font-size: 1.6rem; font-weight: 700; color: var(--ink); margin-top: 0.25rem; }

.card {
  background: #fffdf7;
  border: 1px solid #e6d9bd;
  border-radius: 16px;
  padding: 1.4rem;
  box-shadow: 0 6px 18px rgba(120, 92, 42, 0.07);
  margin-bottom: 1rem;
}
.sec + .sec { margin-top: 1.4rem; padding-top: 1.4rem; border-top: 1px dashed #e6d9bd; }
.sh {
  font-family: "Noto Serif KR", serif;
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--seal);
  margin-bottom: 0.9rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.sh::before { content: ""; width: 4px; height: 14px; border-radius: 2px; background: var(--seal); display: inline-block; }

.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.9rem 1rem; }
.fld { display: block; }
.col2 { grid-column: 1 / -1; }
.lbl { display: block; font-size: 0.72rem; font-weight: 700; color: #7a6e5c; margin-bottom: 0.4rem; }

.ta {
  width: 100%;
  padding: 0.6rem 0.7rem;
  font-size: 0.9rem;
  color: var(--ink);
  background: #fffef9;
  border: 1px solid #cdbf9f;
  border-radius: 10px;
  outline: none;
  resize: vertical;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.ta:focus { border-color: var(--seal); box-shadow: 0 0 0 3px rgba(178, 58, 46, 0.13); }
.opt { font-size: 0.72rem; font-weight: 500; color: #a2957f; }
.addr-row { display: flex; gap: 0.5rem; }
.addr-in { flex: 1; height: 42px; }
.find { flex-shrink: 0; height: 42px; padding: 0 0.9rem; border-radius: 9px; font-size: 0.82rem; font-weight: 600; color: #6f6455; background: #f4ead6; border: 1px solid #ddceb0; }
.find:hover { background: #ece0c6; }

/* 토글 */
.toggle { display: flex; align-items: center; gap: 0.6rem; }
.toggle .lbl { margin-bottom: 0; }
.sw {
  width: 44px; height: 24px; border-radius: 999px; background: #d8cbaf; position: relative;
  cursor: pointer; transition: background 0.18s; flex-shrink: 0;
}
.sw.on { background: var(--seal); }
.sw .knob {
  position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%;
  background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25); transition: transform 0.18s;
}
.sw.on .knob { transform: translateX(20px); }
.sw-hint { font-size: 0.78rem; color: #8a7d68; }

.actions { display: flex; align-items: center; gap: 0.7rem; margin-top: 1.4rem; }
.btn {
  height: 42px; padding: 0 1.3rem; border-radius: 10px; font-weight: 700; font-size: 0.9rem;
  display: inline-flex; align-items: center; text-decoration: none; cursor: pointer;
  border: 1px solid transparent; transition: filter 0.15s, background 0.15s, transform 0.08s;
}
.btn.sm { height: 38px; padding: 0 1rem; font-size: 0.84rem; }
.btn.primary {
  color: #fdefe2; background: linear-gradient(180deg, #bd4133, var(--seal) 55%, #9c2c22); border-color: #8e2a20;
}
.btn.primary:hover { filter: brightness(1.05); }
.btn.primary:active { transform: translateY(1px); }
.btn.ghost { color: #6f6455; background: #f4ead6; border-color: #ddceb0; }
.btn.ghost:hover { background: #ece0c6; }
.msg { font-size: 0.85rem; font-weight: 600; color: #2e7d43; }
.msg.err { color: var(--seal); }

/* 배우자 */
.spouse .sh { color: var(--ink); }
.spouse .sh::before { background: var(--gold); }
.slist { margin-bottom: 1rem; }
.srow {
  display: flex; align-items: center; gap: 0.7rem; padding: 0.55rem 0.2rem;
  border-bottom: 1px solid #efe6d2;
}
.srow:last-child { border-bottom: none; }
.stype {
  font-size: 0.72rem; font-weight: 700; color: var(--seal);
  background: rgba(178, 58, 46, 0.1); padding: 0.1rem 0.5rem; border-radius: 999px;
}
.sname { font-weight: 600; color: var(--ink); }
.sdel { margin-left: auto; width: 26px; height: 26px; border-radius: 7px; color: #b98; }
.sdel:hover { background: rgba(178, 58, 46, 0.1); color: var(--seal); }
.sempty { color: #a2957f; font-size: 0.85rem; padding: 0.4rem 0.2rem; }

.addrow {
  display: grid; grid-template-columns: 2fr 0.8fr 1fr auto; gap: 0.6rem; align-items: end;
  padding-top: 1rem; border-top: 1px dashed #e6d9bd;
}
.addrow .grow { grid-column: auto; }
.tip { font-size: 0.74rem; color: #a2957f; margin-top: 0.6rem; }

@media (max-width: 640px) {
  .grid { grid-template-columns: 1fr; }
  .addrow { grid-template-columns: 1fr 1fr; }
  .addrow .grow { grid-column: 1 / -1; }
}
</style>
