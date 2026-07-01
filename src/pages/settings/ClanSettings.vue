<template>
  <section class="card">
    <form class="cform" @submit.prevent="save">
      <div class="grid">
        <BaseInput v-model="form.name" label="종중명(성씨)" required placeholder="예: 진주강씨" />
        <BaseInput v-model="form.origin" label="본관(관향)" placeholder="예: 진주" />
      </div>
      <div class="fld">
        <label class="lbl">비고</label>
        <textarea v-model="form.note" rows="3" class="ta" placeholder="종중 소개·연혁 등"></textarea>
      </div>
      <div class="actions">
        <button type="submit" class="save" :disabled="saving">{{ saving ? "저장 중…" : "저장" }}</button>
        <span v-if="msg" class="msg" :class="{ err: msgErr }">{{ msg }}</span>
      </div>
    </form>
  </section>
</template>

<script setup lang="ts">
// @ts-nocheck
import { reactive, ref, onMounted } from "vue";
import BaseInput from "@/components/base/BaseInput.vue";
import { genealogyApi } from "@/api/genealogy";

const form = reactive({ id: 1, name: "", origin: "", note: "" });
const saving = ref(false);
const msg = ref("");
const msgErr = ref(false);

async function load() {
  const c = await genealogyApi.clanGet(1);
  if (c) Object.assign(form, { id: c.id, name: c.name, origin: c.origin || "", note: c.note || "" });
}
async function save() {
  msg.value = ""; msgErr.value = false;
  saving.value = true;
  try {
    const saved = await genealogyApi.clanSave({ ...form });
    form.id = saved.id;
    msg.value = "저장되었습니다.";
  } catch (e) {
    msg.value = e?.message || "저장 실패";
    msgErr.value = true;
  } finally {
    saving.value = false;
  }
}
onMounted(load);
</script>

<style scoped>
.card { background: #fffdf7; border: 1px solid #e6d9bd; border-radius: 14px; padding: 1.3rem; }
.cform { display: flex; flex-direction: column; gap: 1rem; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
@media (max-width: 560px) { .grid { grid-template-columns: 1fr; } }
.fld { display: block; }
.lbl { display: block; font-size: 0.72rem; font-weight: 700; color: #7a6e5c; margin-bottom: 0.4rem; }
.ta {
  width: 100%; padding: 0.6rem 0.7rem; font-size: 0.9rem; color: var(--ink);
  background: #fffef9; border: 1px solid #cdbf9f; border-radius: 10px; outline: none; resize: vertical;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.ta:focus { border-color: var(--seal); box-shadow: 0 0 0 3px rgba(178, 58, 46, 0.13); }
.actions { display: flex; align-items: center; gap: 0.8rem; }
.save {
  height: 44px; padding: 0 1.4rem; border-radius: 10px; font-weight: 700; font-size: 0.9rem;
  color: #fdefe2; background: linear-gradient(180deg, #bd4133, var(--seal) 55%, #9c2c22);
  border: 1px solid #8e2a20; transition: filter 0.15s;
}
.save:hover { filter: brightness(1.05); }
.save:disabled { opacity: 0.6; }
.msg { font-size: 0.85rem; font-weight: 600; color: #2e7d43; }
.msg.err { color: var(--seal); }
</style>
