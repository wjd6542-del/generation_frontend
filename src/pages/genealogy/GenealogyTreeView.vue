<template>
  <div class="treepage">
    <div class="toolbar">
      <div class="lookup">
        <BaseInput v-model="lookup" label="인물 검색(강조)" placeholder="이름 입력" @keyup.enter="onLookup" />
      </div>
      <button class="btn primary" @click="onLookup">검색·강조</button>
      <button class="btn" @click="resetView">초기화</button>
      <span class="gen">전체 계보 · {{ store.subtree.nodes.length }}명</span>
      <span v-if="store.loading" class="loading">불러오는 중…</span>
      <span class="hint">노드를 클릭해 인물을 선택하세요 · 휠로 확대, 드래그로 이동</span>
    </div>

    <div class="canvas">
      <v-chart v-if="option" :option="option" autoresize class="chart" @click="onNodeClick" />
      <div v-else class="empty">
        <div class="empty-seal">族譜</div>
        <p>중심 인물을 선택하세요. (예: 김시조)</p>
      </div>

      <!-- 선택 인물 액션바 -->
      <transition name="slideup">
        <div v-if="selected" class="actionbar">
          <div class="sel">
            <span class="sel-name">{{ selected.name }}</span>
            <span v-if="selected.generation" class="sel-gen">{{ selected.generation }}대손</span>
          </div>
          <div class="acts">
            <button class="a" @click="recenter(selected.id)"><i class="fa-solid fa-crosshairs"></i> 중심</button>
            <button class="a" @click="go(`/person/${selected.id}`)"><i class="fa-solid fa-eye"></i> 상세</button>
            <button class="a hi" @click="addChild"><i class="fa-solid fa-user-plus"></i> 자녀 등록</button>
            <button class="a hi" @click="addSpouse"><i class="fa-solid fa-heart"></i> 배우자 등록</button>
            <button class="a" @click="go(`/person/${selected.id}/edit`)"><i class="fa-solid fa-pen"></i> 편집</button>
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
import { useRoute, useRouter } from "vue-router";
import { useToast } from "vue-toastification";
import BaseInput from "@/components/base/BaseInput.vue";
import { useGenealogyStore } from "@/stores/genealogy";
import { genealogyApi } from "@/api/genealogy";
import { toEchartsTree } from "@/lib/treeData";

const store = useGenealogyStore();
const route = useRoute();
const router = useRouter();
const toast = useToast();
const lookup = ref("");
const selected = ref(null);
const highlightId = ref(null);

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
        top: "8%",
        bottom: "10%",
        left: "6%",
        right: "6%",
        layout: "orthogonal",
        orient: "TB",
        edgeShape: "polyline",
        edgeForkPosition: "63%",
        roam: true,
        initialTreeDepth: -1,
        expandAndCollapse: false,
        symbol: "roundRect",
        symbolSize: (v, p) => {
          const d = p.data;
          const nameW = (d.member_name?.length || 2) * 17 + 34;
          const sp = spouseText(d);
          const spW = sp ? sp.length * 11.5 + 30 : 0;
          const w = Math.min(272, Math.max(118, nameW, spW));
          return [w, sp ? 60 : 44];
        },
        label: {
          position: "inside",
          formatter: (p) => {
            const d = p.data;
            if (d.person_id === null) return "{root|족보}";
            const g = d.generation ? `{g| ${d.generation}대손}` : "";
            const m = `{m|${d.member_name}}${g}`;
            const sp = spouseText(d);
            return sp ? `${m}\n{sp|${sp}}` : m;
          },
          rich: {
            root: { fontFamily: "Noto Serif KR", fontWeight: 700, fontSize: 15, color: "#efe6d2" },
            m: { fontFamily: "Noto Serif KR", fontWeight: 700, fontSize: 15, color: "#1b1714", lineHeight: 22 },
            g: { fontSize: 10, color: "#a9852f", fontWeight: 700 },
            sp: { fontSize: 11.5, color: "#9c6b60", lineHeight: 17 },
          },
        },
        lineStyle: { color: "#cbb894", width: 1.4, curveness: 0 },
        emphasis: { focus: "relative", itemStyle: { shadowBlur: 18, shadowColor: "rgba(178,58,46,0.3)" } },
        animationDuration: 450,
        animationDurationUpdate: 500,
      },
    ],
  };
});

async function loadFor(id) {
  try { await store.loadSubtree(Number(id)); } catch (e) { toast.error(e?.message || "트리를 불러오지 못했습니다."); }
}
// 검색 → 중심이동 없이 강조만
async function onLookup() {
  if (!lookup.value.trim()) return;
  const res = await genealogyApi.personList({ name: lookup.value.trim(), size: 1 });
  if (!res.rows?.length) { toast.warning("인물을 찾지 못했습니다."); return; }
  const p = res.rows[0];
  if (!store.subtree.nodes.some((n) => n.id === p.id)) {
    toast.info(`${p.name} 님은 현재 계보에 표시되지 않습니다.`);
  }
  highlightId.value = p.id;
}

// 초기화: 강조·검색어 해제 + 기본 중심으로
function resetView() {
  highlightId.value = null;
  selected.value = null;
  lookup.value = "";
  router.replace({ path: "/tree" });
  pickDefaultCenter();
}

// 노드 클릭 → 선택(중심 이동은 액션바에서 명시적으로)
function onNodeClick(params) {
  const d = params?.data;
  if (!d || d.person_id === null) { selected.value = null; return; }
  selected.value = { id: d.person_id, name: d.member_name, generation: d.generation };
}

function recenter(id) {
  selected.value = null;
  router.replace({ path: "/tree", query: { center: id } }); loadFor(id);
}
function go(path) { router.push(path); }

// 선택 인물의 자녀 등록: 부친 프리필 + 대손 +1
function addChild() {
  const s = selected.value;
  router.push({ path: "/person/new", query: { father_id: s.id, gen: s.generation ? s.generation + 1 : undefined } });
}
// 선택 인물의 배우자 등록
function addSpouse() {
  const s = selected.value;
  router.push({ path: "/person/new", query: { spouse_of: s.id, lineage: "0" } });
}

function reload() { if (store.centerId) loadFor(store.centerId); }

// 기본 중심 인물: 쿼리 center → 없으면 DB의 첫 인물(가장 낮은 대손)
async function pickDefaultCenter() {
  // 배우자(비계보)는 중심이 될 수 없음 → 부계 구성원 중 최상단
  const res = await genealogyApi.personList({ is_lineage: true, size: 1 });
  if (res.rows?.length) {
    router.replace({ path: "/tree", query: { center: res.rows[0].id } });
    loadFor(res.rows[0].id);
  } else {
    toast.info("등록된 인물이 없습니다. 인물을 먼저 등록하세요.");
  }
}
onMounted(async () => {
  const center = route.query.center;
  if (center) return loadFor(center);
  await pickDefaultCenter();
});
</script>

<style scoped>
.treepage { height: calc(100vh - 9rem); display: flex; flex-direction: column; gap: 0.85rem; }
.toolbar { display: flex; align-items: flex-end; gap: 0.6rem; flex-wrap: wrap; }
.lookup { width: 200px; }
.btn {
  height: 34px; padding: 0 0.9rem; border-radius: 9px; font-size: 0.82rem; font-weight: 600;
  color: #6f6455; background: #fffdf7; border: 1px solid #d9cbab; transition: background 0.15s;
}
.btn:hover { background: #f3ead6; }
.btn.primary { color: #fdefe2; background: linear-gradient(180deg, #bd4133, var(--seal) 55%, #9c2c22); border-color: #8e2a20; }
.gen { font-size: 0.75rem; color: #857a68; margin-bottom: 0.5rem; }
.loading { font-size: 0.75rem; color: var(--seal); margin-bottom: 0.5rem; font-weight: 600; }
.hint { font-size: 0.72rem; color: #a2957f; margin-bottom: 0.5rem; margin-left: auto; }

.canvas {
  position: relative;
  flex: 1;
  min-height: 0;
  border: 1px solid #e2d4b6;
  border-radius: 16px;
  background: radial-gradient(90% 70% at 50% 0%, rgba(255, 253, 247, 0.7) 0%, transparent 60%), var(--hanji);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5);
  overflow: hidden;
}
.chart { width: 100%; height: 100%; }
.empty { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.75rem; color: #9b8f79; }
.empty-seal { font-family: "Noto Serif KR", serif; font-weight: 900; font-size: 2.4rem; color: #d9cbab; letter-spacing: 0.1em; }

/* 선택 액션바 */
.actionbar {
  position: absolute;
  left: 50%;
  bottom: 1rem;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.55rem 0.7rem 0.55rem 1rem;
  border-radius: 14px;
  background: rgba(27, 23, 20, 0.94);
  box-shadow: 0 12px 30px rgba(20, 16, 13, 0.35);
  border: 1px solid rgba(233, 221, 194, 0.12);
  max-width: calc(100% - 2rem);
}
.sel { display: flex; align-items: baseline; gap: 0.5rem; padding-right: 0.7rem; border-right: 1px solid rgba(233, 221, 194, 0.15); }
.sel-name { font-family: "Noto Serif KR", serif; font-weight: 700; font-size: 1rem; color: #f3ead6; }
.sel-gen { font-size: 0.72rem; color: #c9a; color: #e0a58f; }
.acts { display: flex; align-items: center; gap: 0.3rem; flex-wrap: wrap; }
.a {
  display: inline-flex; align-items: center; gap: 0.35rem;
  height: 32px; padding: 0 0.7rem; border-radius: 8px;
  font-size: 0.8rem; font-weight: 600; color: #e7dcc4;
  background: rgba(233, 221, 194, 0.08); transition: background 0.14s, color 0.14s;
}
.a:hover { background: rgba(233, 221, 194, 0.16); color: #fff; }
.a.hi { color: #fbeee0; background: rgba(178, 58, 46, 0.9); }
.a.hi:hover { background: var(--seal); }
.a.x { width: 32px; padding: 0; justify-content: center; }

.slideup-enter-active, .slideup-leave-active { transition: opacity 0.2s, transform 0.2s; }
.slideup-enter-from, .slideup-leave-to { opacity: 0; transform: translate(-50%, 12px); }

@media (max-width: 640px) {
  .actionbar { flex-direction: column; align-items: stretch; gap: 0.5rem; }
  .sel { border-right: none; border-bottom: 1px solid rgba(233, 221, 194, 0.15); padding: 0 0 0.4rem; }
}
</style>
