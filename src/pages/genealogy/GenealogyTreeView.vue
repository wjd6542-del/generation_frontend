<template>
  <div class="h-[calc(100vh-8rem)] flex flex-col gap-2">
    <div class="flex items-end gap-2">
      <div class="w-56">
        <BaseInput v-model="lookup" label="시조/중심 인물명" placeholder="예: 김시조" @keyup.enter="onLookup" />
      </div>
      <button class="px-3 h-[30px] text-xs bg-gray-800 text-white rounded-md" @click="onLookup">중심 이동</button>
      <span class="text-xs text-gray-500 mb-1.5">위 {{ store.up }}세대 · 아래 {{ store.down }}세대</span>
      <button class="px-3 h-[30px] text-xs border rounded-md" @click="reload">새로고침</button>
      <span v-if="store.loading" class="text-xs text-blue-500 mb-1.5">불러오는 중…</span>
    </div>
    <div class="flex-1 border rounded bg-white">
      <v-chart v-if="option" :option="option" autoresize class="w-full h-full" @click="onNodeClick" />
      <div v-else class="p-4 text-gray-500 text-sm">중심 인물을 선택하세요. (예: 김시조)</div>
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

const option = computed(() => {
  if (!store.subtree.nodes.length) return null;
  return {
    tooltip: { trigger: "item", formatter: (p) => p.data.member_name || "" },
    series: [{
      type: "tree", data: toEchartsTree(store.subtree.nodes, store.subtree.edges, store.centerId),
      top: "6%", bottom: "6%", left: "8%", right: "18%",
      layout: "orthogonal", orient: "TB", symbol: "roundRect", symbolSize: [12, 12],
      expandAndCollapse: false, initialTreeDepth: -1,
      label: {
        position: "bottom", align: "center", verticalAlign: "top", distance: 6,
        formatter: (p) => p.data.person_id === null ? "{root|족보}" : "{m|" + p.data.member_name + "}" + (p.data.spouses?.length ? "\n{sp|⚭ " + p.data.spouses.map((s) => s.name || "?").join(", ") + "}" : ""),
        rich: { root: { fontWeight: "bold", fontSize: 14 }, m: { fontWeight: "bold", fontSize: 14, color: "#111" }, sp: { fontSize: 11, color: "#888" } },
      },
      lineStyle: { color: "#bbb" }, emphasis: { focus: "descendant" },
    }],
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
