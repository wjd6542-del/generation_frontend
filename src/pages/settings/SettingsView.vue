<template>
  <div class="settings">
    <header class="phead">
      <p class="eyebrow">연생 · 설정</p>
      <h1 class="ttl">파(派) 관리</h1>
      <p class="desc">종중의 파(派)를 등록·관리합니다. 인물 등록 시 여기 등록된 파를 선택합니다.</p>
    </header>

    <section class="card add">
      <div class="add-f">
        <BaseInput v-model="newName" label="새 파 이름" placeholder="예: 충정공파" @keyup.enter="addBranch" />
      </div>
      <button class="go" @click="addBranch" :disabled="saving">파 추가</button>
    </section>

    <section class="card">
      <h2 class="ch">등록된 파 <span class="cnt">{{ branches.length }}</span></h2>
      <ul class="list">
        <li v-for="b in branches" :key="b.id" class="row">
          <template v-if="editId === b.id">
            <input v-model="editName" class="edit-in" @keyup.enter="saveEdit(b)" />
            <div class="acts">
              <button class="mini primary" @click="saveEdit(b)">저장</button>
              <button class="mini" @click="cancelEdit">취소</button>
            </div>
          </template>
          <template v-else>
            <div class="rinfo">
              <span class="bname">{{ b.name }}</span>
              <span class="bcnt">{{ b.person_count }}명</span>
            </div>
            <div class="acts">
              <button class="mini" @click="startEdit(b)">수정</button>
              <button class="mini danger" @click="del(b)">삭제</button>
            </div>
          </template>
        </li>
        <li v-if="!branches.length" class="empty">등록된 파가 없습니다. 위에서 추가하세요.</li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, onMounted } from "vue";
import { useToast } from "vue-toastification";
import BaseInput from "@/components/base/BaseInput.vue";
import { genealogyApi } from "@/api/genealogy";

const toast = useToast();
const branches = ref([]);
const newName = ref("");
const saving = ref(false);
const editId = ref(null);
const editName = ref("");

async function load() {
  branches.value = await genealogyApi.branchList(1);
}
async function addBranch() {
  if (!newName.value.trim()) return;
  saving.value = true;
  try {
    await genealogyApi.branchSave({ clan_id: 1, name: newName.value.trim() });
    newName.value = "";
    await load();
    toast.success("파가 추가되었습니다.");
  } catch (e) {
    toast.error(e?.message || "추가 실패");
  } finally {
    saving.value = false;
  }
}
function startEdit(b) { editId.value = b.id; editName.value = b.name; }
function cancelEdit() { editId.value = null; editName.value = ""; }
async function saveEdit(b) {
  if (!editName.value.trim()) return;
  try {
    await genealogyApi.branchSave({ id: b.id, clan_id: b.clan_id, name: editName.value.trim() });
    cancelEdit();
    await load();
  } catch (e) { toast.error(e?.message || "수정 실패"); }
}
async function del(b) {
  try {
    await genealogyApi.branchDelete(b.id);
    await load();
  } catch (e) { toast.error(e?.message || "삭제 실패"); }
}
onMounted(load);
</script>

<style scoped>
.settings { max-width: 720px; margin: 0 auto; }
.phead { margin-bottom: 1.25rem; }
.eyebrow { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.2em; color: var(--seal); }
.ttl { font-family: "Noto Serif KR", serif; font-size: 1.6rem; font-weight: 700; color: var(--ink); margin-top: 0.25rem; }
.desc { margin-top: 0.4rem; font-size: 0.85rem; color: #857a68; }

.card { background: #fffdf7; border: 1px solid #e6d9bd; border-radius: 14px; padding: 1.2rem; margin-bottom: 1rem; }
.add { display: flex; align-items: flex-end; gap: 0.7rem; }
.add-f { flex: 1; }
.go {
  height: 44px; padding: 0 1.2rem; border-radius: 10px; font-weight: 700; font-size: 0.9rem;
  color: #fdefe2; background: linear-gradient(180deg, #bd4133, var(--seal) 55%, #9c2c22);
  border: 1px solid #8e2a20; transition: filter 0.15s;
}
.go:hover { filter: brightness(1.05); }
.go:disabled { opacity: 0.6; }

.ch { font-family: "Noto Serif KR", serif; font-size: 1.05rem; font-weight: 700; color: var(--ink); margin-bottom: 0.8rem; }
.cnt { color: var(--seal); font-size: 0.9rem; margin-left: 0.25rem; }
.list { display: flex; flex-direction: column; }
.row {
  display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;
  padding: 0.7rem 0.25rem; border-bottom: 1px solid #efe6d2;
}
.row:last-child { border-bottom: none; }
.rinfo { display: flex; align-items: baseline; gap: 0.6rem; }
.bname { font-weight: 700; color: var(--ink); font-size: 0.95rem; }
.bcnt { font-size: 0.75rem; color: #9a8d76; }
.edit-in {
  flex: 1; height: 36px; padding: 0 0.6rem; border: 1px solid var(--seal); border-radius: 8px;
  font-size: 0.9rem; outline: none; background: #fffef9;
}
.acts { display: flex; gap: 0.35rem; }
.mini {
  height: 30px; padding: 0 0.7rem; border-radius: 7px; font-size: 0.78rem; font-weight: 600;
  color: #6f6455; background: #f4ead6; border: 1px solid #ddceb0;
}
.mini:hover { background: #ece0c6; }
.mini.primary { color: #fff; background: var(--seal); border-color: #8e2a20; }
.mini.danger { color: var(--seal); }
.mini.danger:hover { background: rgba(178, 58, 46, 0.1); }
.empty { padding: 1.25rem 0.25rem; color: #a2957f; font-size: 0.85rem; }
</style>
