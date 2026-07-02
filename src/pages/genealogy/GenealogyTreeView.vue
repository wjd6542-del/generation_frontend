<template>
  <div class="treepage">
    <div class="toolbar">
      <div class="lookup">
        <BaseInput v-model="lookup" label="인물 검색(강조)" placeholder="이름 입력" @keyup.enter="onLookup" />
      </div>
      <button class="btn primary" @click="onLookup">검색·강조</button>
      <button class="btn" @click="resetView">초기화</button>
      <button class="btn" @click="toggleOrient"><i class="fa-solid" :class="orient === 'TB' ? 'fa-arrows-left-right' : 'fa-arrows-up-down'"></i> {{ orient === 'TB' ? '가로 보기' : '세로 보기' }}</button>
      <span class="gen">{{ store.centerId ? "루트 보기" : "전체 계보" }} · {{ store.subtree.nodes.length }}명</span>
      <span v-if="store.loading" class="loading">불러오는 중…</span>
      <span class="hint">노드를 클릭해 인물을 선택 · 휠로 확대, 드래그로 이동</span>
    </div>

    <div class="canvas">
      <v-chart v-if="option" :key="orient" :option="option" autoresize class="chart" @click="onNodeClick" />
      <div v-else class="empty">
        <div class="empty-seal">族譜</div>
        <p>등록된 인물이 없습니다.</p>
      </div>

      <transition name="slideup">
        <div v-if="selected" class="actionbar">
          <div class="sel">
            <span class="sel-name">{{ selected.name }}</span>
            <span v-if="selected.generation" class="sel-gen">{{ selected.generation }}대손</span>
          </div>
          <div class="acts">
            <button class="a root" @click="rootAt(selected.id)"><i class="fa-solid fa-diagram-project"></i> 루트로</button>
            <button class="a" @click="openDetail"><i class="fa-solid fa-eye"></i> 상세</button>
            <button class="a hi" @click="addChild"><i class="fa-solid fa-user-plus"></i> 자녀 등록</button>
            <button class="a hi" @click="addSpouse"><i class="fa-solid fa-heart"></i> 배우자 등록</button>
            <button class="a" @click="openEdit"><i class="fa-solid fa-pen"></i> 편집</button>
            <button class="a danger" @click="removeBranch"><i class="fa-solid fa-trash-can"></i> 하부 제거</button>
            <button class="a x" @click="selected = null" title="닫기"><i class="fa-solid fa-xmark"></i></button>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useToast } from "vue-toastification";
import { alertStore } from "@/plugins/alert.store";
import { useModalStore } from "@/stores/modal";
import BaseInput from "@/components/base/BaseInput.vue";
import PersonDetailView from "@/pages/genealogy/PersonDetailView.vue";
import PersonEditView from "@/pages/genealogy/PersonEditView.vue";
import { useGenealogyStore } from "@/stores/genealogy";
import { genealogyApi } from "@/api/genealogy";
import { toEchartsTree } from "@/lib/treeData";

const modal = useModalStore();

const store = useGenealogyStore();
const router = useRouter();
const toast = useToast();
const lookup = ref("");
const selected = ref(null);
const highlightId = ref(null);
const orient = ref("TB"); // 트리 방향: TB(세로) | LR(가로)

function toggleOrient() { orient.value = orient.value === "TB" ? "LR" : "TB"; }

function spouseText(d) {
  if (!d.spouses?.length) return "";
  const names = d.spouses.map((s) => s.name || "?");
  return "⚭ " + names.slice(0, 2).join(", ") + (names.length > 2 ? " 외" : "");
}

const option = computed(() => {
  if (!store.subtree.nodes.length) return null;
  return {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item",
      backgroundColor: "#241f1a",
      borderColor: "#241f1a",
      textStyle: { color: "#efe6d2", fontSize: 12 },
      formatter: (p) => {
        const d = p.data;
        if (d.person_id === null) return "족보";
        const g = d.generation ? ` · ${d.generation}대손` : "";
        const sp = d.spouses?.length ? `<br/>⚭ ${d.spouses.map((s) => s.name).join(", ")}` : "";
        return `<b>${d.member_name}</b>${g}${sp}`;
      },
    },
    series: [
      {
        type: "tree",
        data: toEchartsTree(store.subtree.nodes, store.subtree.edges, store.centerId, highlightId.value),
        top: orient.value === "TB" ? "8%" : "5%",
        bottom: orient.value === "TB" ? "10%" : "6%",
        left: orient.value === "TB" ? "6%" : "9%",
        right: orient.value === "TB" ? "6%" : "12%",
        layout: "orthogonal", orient: orient.value,
        edgeShape: "polyline", edgeForkPosition: "58%",
        roam: true, initialTreeDepth: -1, expandAndCollapse: false,
        symbol: "roundRect",
        symbolSize: (v, p) => {
          const d = p.data;
          const genW = d.generation ? 44 : 0;
          const nameW = (d.member_name?.length || 2) * 18 + 44 + genW;
          const sp = spouseText(d);
          const spW = sp ? sp.length * 11.5 + 30 : 0;
          const w = Math.min(280, Math.max(126, nameW, spW));
          return [w, sp ? 60 : 46];
        },
        label: {
          position: "inside",
          formatter: (p) => {
            const d = p.data;
            if (d.person_id === null) return "{root|族譜}";
            const g = d.generation ? ` {g|${d.generation}대손}` : "";
            const m = `{m|${d.member_name}}${g}`;
            const sp = spouseText(d);
            return sp ? `${m}\n{sp|${sp}}` : m;
          },
          rich: {
            root: { fontFamily: "Noto Serif KR", fontWeight: 900, fontSize: 16, color: "#efe6d2", letterSpacing: 2 },
            m: { fontFamily: "Noto Serif KR", fontWeight: 700, fontSize: 15, color: "#1b1714", lineHeight: 22 },
            g: {
              fontSize: 10, color: "#8a6c1f", fontWeight: 700,
              backgroundColor: "rgba(169,133,47,0.15)", padding: [2, 5, 2, 5], borderRadius: 6, lineHeight: 15,
            },
            sp: { fontSize: 11.5, color: "#9c6b60", lineHeight: 17 },
          },
        },
        lineStyle: { color: "#c8b58c", width: 1.5, curveness: 0 },
        emphasis: { focus: "relative", itemStyle: { shadowBlur: 20, shadowColor: "rgba(178,58,46,0.32)" }, lineStyle: { color: "#b23a2e", width: 2 } },
        animationDuration: 450,
        animationDurationUpdate: 500,
      },
    ],
  };
});

async function loadTree() {
  try { await store.loadFull(1); } catch (e) { toast.error(e?.message || "트리를 불러오지 못했습니다."); }
}

// 검색 → 중심이동 없이 강조만
async function onLookup() {
  if (!lookup.value.trim()) return;
  const res = await genealogyApi.personList({ name: lookup.value.trim(), size: 1 });
  if (!res.rows?.length) { toast.warning("인물을 찾지 못했습니다."); return; }
  const p = res.rows[0];
  if (!store.subtree.nodes.some((n) => n.id === p.id)) {
    toast.info(`${p.name} 님은 계보(부계)에 표시되지 않습니다.`);
  }
  highlightId.value = p.id;
}

// 선택 노드를 루트로: 그 인물 + 하위 자손만 (조상 제외)
async function rootAt(id) {
  selected.value = null;
  highlightId.value = null;
  try { await store.loadSubtree(id, 0, 100); }
  catch (e) { toast.error(e?.message || "트리를 불러오지 못했습니다."); }
}

function resetView() {
  highlightId.value = null;
  selected.value = null;
  lookup.value = "";
  loadTree(); // 전체 계보(루트=최상단)로 복귀
}

function onNodeClick(params) {
  const d = params?.data;
  if (!d || d.person_id === null) { selected.value = null; return; }
  selected.value = { id: d.person_id, name: d.member_name, generation: d.generation, gender: d.gender, branch_id: d.branch_id };
}
function go(path) { router.push(path); }

// 상세/편집 → 모달 (계보도 유지)
function openDetail() {
  modal.openModal(PersonDetailView, { id: selected.value.id, modal: true }, "lg");
}
function openEdit() {
  const sid = selected.value.id;
  modal.openModal(PersonEditView, {
    id: sid,
    modal: true,
    onSaved: () => { modal.closeModal(); loadTree(); },
  }, "xl");
}

function addChild() {
  const s = selected.value;
  modal.openModal(PersonEditView, {
    modal: true,
    presetFatherId: s.id,
    presetGen: s.generation ? s.generation + 1 : undefined,
    presetBranchId: s.branch_id ?? undefined, // 부모 파 자동 상속
    onSaved: () => { modal.closeModal(); loadTree(); },
  }, "xl");
}
function addSpouse() {
  const s = selected.value;
  modal.openModal(PersonEditView, {
    modal: true,
    spouseOf: s.id,
    presetLineage: "0",
    presetGender: s.gender === "M" ? "F" : "M", // 반대 성별 자동
    onSaved: () => { modal.closeModal(); loadTree(); },
  }, "xl");
}
async function removeBranch() {
  const s = selected.value;
  const ok = await alertStore.openConfirm(
    `'${s.name}' 님과 그 아래 자손·배우자를 모두 삭제합니다. 되돌릴 수 없습니다.`,
    "하부 제거", "danger",
  );
  if (!ok) return;
  try {
    const res = await genealogyApi.personRemoveBranch(s.id);
    toast.success(`${res.deleted}명(배우자 ${res.spouses}명 포함) 삭제되었습니다.`);
    selected.value = null;
    await loadTree();
  } catch (e) { toast.error(e?.message || "삭제 실패"); }
}

onMounted(loadTree);
</script>

<style scoped>
.treepage { height: calc(100vh - 9rem); display: flex; flex-direction: column; gap: 0.85rem; }
.toolbar { display: flex; align-items: flex-end; gap: 0.6rem; flex-wrap: wrap; }
.lookup { width: 200px; }
.btn { height: 34px; padding: 0 0.9rem; border-radius: 9px; font-size: 0.82rem; font-weight: 600; color: #6f6455; background: #fffdf7; border: 1px solid #d9cbab; transition: background 0.15s; }
.btn:hover { background: #f3ead6; }
.btn.primary { color: #fdefe2; background: linear-gradient(180deg, #bd4133, var(--seal) 55%, #9c2c22); border-color: #8e2a20; }
.gen { font-size: 0.75rem; color: #857a68; margin-bottom: 0.5rem; }
.loading { font-size: 0.75rem; color: var(--seal); margin-bottom: 0.5rem; font-weight: 600; }
.hint { font-size: 0.72rem; color: #a2957f; margin-bottom: 0.5rem; margin-left: auto; }

.canvas {
  position: relative; flex: 1; min-height: 0;
  border: 1px solid #e2d4b6; border-radius: 16px;
  background: radial-gradient(90% 70% at 50% 0%, rgba(255, 253, 247, 0.7) 0%, transparent 60%), var(--hanji);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5); overflow: hidden;
}
.chart { width: 100%; height: 100%; }
.empty { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.75rem; color: #9b8f79; }
.empty-seal { font-family: "Noto Serif KR", serif; font-weight: 900; font-size: 2.4rem; color: #d9cbab; letter-spacing: 0.1em; }

.actionbar {
  position: absolute; left: 50%; bottom: 1rem; transform: translateX(-50%);
  display: flex; align-items: center; gap: 0.9rem;
  padding: 0.55rem 0.7rem 0.55rem 1rem; border-radius: 14px;
  background: rgba(27, 23, 20, 0.94); box-shadow: 0 12px 30px rgba(20, 16, 13, 0.35);
  border: 1px solid rgba(233, 221, 194, 0.12); max-width: calc(100% - 2rem);
}
.sel { display: flex; align-items: baseline; gap: 0.5rem; padding-right: 0.7rem; border-right: 1px solid rgba(233, 221, 194, 0.15); }
.sel-name { font-family: "Noto Serif KR", serif; font-weight: 700; font-size: 1rem; color: #f3ead6; }
.sel-gen { font-size: 0.72rem; color: #e0a58f; }
.acts { display: flex; align-items: center; gap: 0.3rem; flex-wrap: wrap; }
.a { display: inline-flex; align-items: center; gap: 0.35rem; height: 32px; padding: 0 0.7rem; border-radius: 8px; font-size: 0.8rem; font-weight: 600; color: #e7dcc4; background: rgba(233, 221, 194, 0.08); transition: background 0.14s, color 0.14s; }
.a:hover { background: rgba(233, 221, 194, 0.16); color: #fff; }
.a.hi { color: #fbeee0; background: rgba(178, 58, 46, 0.9); }
.a.hi:hover { background: var(--seal); }
.a.root { color: #cfe0b6; background: rgba(120, 160, 90, 0.22); }
.a.root:hover { background: rgba(120, 160, 90, 0.38); color: #fff; }
.a.danger { color: #f0b4ab; }
.a.danger:hover { background: rgba(178, 58, 46, 0.35); color: #fff; }
.a.x { width: 32px; padding: 0; justify-content: center; }

.slideup-enter-active, .slideup-leave-active { transition: opacity 0.2s, transform 0.2s; }
.slideup-enter-from, .slideup-leave-to { opacity: 0; transform: translate(-50%, 12px); }
@media (max-width: 640px) { .actionbar { flex-direction: column; align-items: stretch; gap: 0.5rem; } .sel { border-right: none; border-bottom: 1px solid rgba(233, 221, 194, 0.15); padding: 0 0 0.4rem; } }
</style>
