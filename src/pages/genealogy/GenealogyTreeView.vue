<template>
  <div class="treepage">
    <div class="toolbar">
      <div class="lookup">
        <BaseInput v-model="lookup" label="중심 인물" placeholder="예: 김시조" @keyup.enter="onLookup" />
      </div>
      <button class="btn primary" @click="onLookup">중심 이동</button>
      <button class="btn" @click="reload">새로고침</button>
      <span class="gen">위 {{ store.up }}세대 · 아래 {{ store.down }}세대</span>
      <span v-if="store.loading" class="loading">불러오는 중…</span>
      <span class="hint">노드를 클릭하면 그 인물 중심으로 이동 · 휠로 확대, 드래그로 이동</span>
    </div>

    <div class="canvas">
      <v-chart v-if="option" :option="option" autoresize class="chart" @click="onNodeClick" />
      <div v-else class="empty">
        <div class="empty-seal">族譜</div>
        <p>중심 인물을 선택하세요. (예: 김시조)</p>
      </div>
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

function spouseText(d) {
  if (!d.spouses?.length) return "";
  const names = d.spouses.map((s) => s.name || "?");
  const shown = names.slice(0, 2).join(", ") + (names.length > 2 ? " 외" : "");
  return "⚭ " + shown;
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
        const g = d.generation ? ` · ${d.generation}세` : "";
        const sp = d.spouses?.length ? `<br/><span style="color:#e0a">⚭</span> ${d.spouses.map((s) => s.name).join(", ")}` : "";
        return `<b>${d.member_name}</b>${g}${sp}`;
      },
    },
    series: [
      {
        type: "tree",
        data: toEchartsTree(store.subtree.nodes, store.subtree.edges, store.centerId),
        top: "8%",
        bottom: "8%",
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
            const g = d.generation ? `{g| ${d.generation}세}` : "";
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
async function onLookup() {
  if (!lookup.value.trim()) return;
  const res = await genealogyApi.personList({ name: lookup.value.trim(), size: 1 });
  if (!res.rows?.length) { toast.warning("인물을 찾지 못했습니다."); return; }
  router.replace({ path: "/tree", query: { center: res.rows[0].id } }); loadFor(res.rows[0].id);
}
function onNodeClick(params) {
  const pid = params?.data?.person_id; if (!pid) return;
  router.replace({ path: "/tree", query: { center: pid } }); loadFor(pid);
}
function reload() { if (store.centerId) loadFor(store.centerId); }
onMounted(async () => {
  const center = route.query.center;
  if (center) return loadFor(center);
  const res = await genealogyApi.personList({ name: "김시조", size: 1 });
  if (res.rows?.length) { router.replace({ path: "/tree", query: { center: res.rows[0].id } }); loadFor(res.rows[0].id); }
});
</script>

<style scoped>
.treepage { height: calc(100vh - 9rem); display: flex; flex-direction: column; gap: 0.85rem; }
.toolbar {
  display: flex;
  align-items: flex-end;
  gap: 0.6rem;
  flex-wrap: wrap;
}
.lookup { width: 200px; }
.btn {
  height: 34px;
  padding: 0 0.9rem;
  border-radius: 9px;
  font-size: 0.82rem;
  font-weight: 600;
  color: #6f6455;
  background: #fffdf7;
  border: 1px solid #d9cbab;
  transition: background 0.15s;
}
.btn:hover { background: #f3ead6; }
.btn.primary {
  color: #fdefe2;
  background: linear-gradient(180deg, #bd4133, var(--seal) 55%, #9c2c22);
  border-color: #8e2a20;
}
.gen { font-size: 0.75rem; color: #857a68; margin-bottom: 0.5rem; }
.loading { font-size: 0.75rem; color: var(--seal); margin-bottom: 0.5rem; font-weight: 600; }
.hint { font-size: 0.72rem; color: #a2957f; margin-bottom: 0.5rem; margin-left: auto; }

.canvas {
  flex: 1;
  min-height: 0;
  border: 1px solid #e2d4b6;
  border-radius: 16px;
  background:
    radial-gradient(90% 70% at 50% 0%, rgba(255, 253, 247, 0.7) 0%, transparent 60%),
    var(--hanji);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5);
  overflow: hidden;
}
.chart { width: 100%; height: 100%; }
.empty {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  color: #9b8f79;
}
.empty-seal {
  font-family: "Noto Serif KR", serif;
  font-weight: 900;
  font-size: 2.4rem;
  color: #d9cbab;
  letter-spacing: 0.1em;
}
</style>
