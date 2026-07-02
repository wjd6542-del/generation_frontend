<template>
  <aside class="side" :class="{ open, mobile: isMobile, closed: !open }">
    <div class="brand">
      <div class="mark" aria-hidden="true">連<b>生</b></div>
      <div v-if="open" class="word">
        <span class="ko">연생</span>
      </div>
    </div>

    <nav class="menu">
      <template v-for="m in menus" :key="m.label">
        <!-- 단일 링크 -->
        <RouterLink
          v-if="m.to"
          :to="m.to"
          class="item"
          :class="{ on: isActive(m) }"
          :title="m.label"
          @click="isMobile && emit('close')"
        >
          <i class="fa-solid ic" :class="m.icon"></i>
          <span v-if="open" class="lbl">{{ m.label }}</span>
        </RouterLink>

        <!-- 하위 메뉴 그룹 (게시판) -->
        <template v-else>
          <div class="item group" :class="{ on: groupActive(m) }" :title="m.label" @click="toggle(m)">
            <i class="fa-solid ic" :class="m.icon"></i>
            <span v-if="open" class="lbl">{{ m.label }}</span>
            <i v-if="open" class="fa-solid fa-chevron-down chev" :class="{ up: expanded[m.label] }"></i>
          </div>
          <div v-if="open && expanded[m.label]" class="children">
            <RouterLink
              v-for="c in m.children"
              :key="c.to"
              :to="c.to"
              class="child"
              :class="{ on: isActive(c) }"
              @click="isMobile && emit('close')"
            >
              <span class="dot"></span>{{ c.label }}
            </RouterLink>
            <div v-if="!m.children.length" class="child empty">게시판 없음</div>
          </div>
        </template>
      </template>
    </nav>

    <div v-if="open" class="foot">連生 · 대를 잇다</div>
  </aside>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, reactive, computed, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { boardApi } from "@/api/board";

defineProps({ open: { type: Boolean, default: true }, isMobile: { type: Boolean, default: false } });
const emit = defineEmits(["close"]);

const route = useRoute();
const boards = ref([]);
const expanded = reactive({ 게시판: false });

const menus = computed(() => [
  { label: "대시보드", to: "/", icon: "fa-gauge-high", exact: true },
  { label: "계보도", to: "/tree", icon: "fa-sitemap" },
  { label: "인물 검색", to: "/search", icon: "fa-magnifying-glass" },
  { label: "촌수 확인", to: "/kinship", icon: "fa-diagram-project" },
  { label: "게시판", icon: "fa-clipboard-list", children: boards.value.map((b) => ({ label: b.name, to: `/board/${b.slug}` })) },
  { label: "인물 등록", to: "/person/new", icon: "fa-user-plus" },
  { label: "마이페이지", to: "/mypage", icon: "fa-id-card" },
  { label: "설정", to: "/settings", icon: "fa-gear" },
]);

function isActive(m) {
  if (m.exact) return route.path === m.to;
  return route.path === m.to || route.path.startsWith(m.to + "/");
}
function groupActive(m) {
  return (m.children || []).some((c) => isActive(c));
}
function toggle(m) {
  expanded[m.label] = !expanded[m.label];
}

async function load() {
  try { boards.value = await boardApi.list(); } catch (e) { boards.value = []; }
}
onMounted(load);
// 게시판/게시글 경로면 자동 펼침
watch(() => route.path, (p) => { if (p.startsWith("/board") || p.startsWith("/post")) expanded.게시판 = true; }, { immediate: true });
</script>

<style scoped>
.side { width: 236px; flex-shrink: 0; height: 100vh; position: sticky; top: 0; display: flex; flex-direction: column; color: #e7dcc4; background: radial-gradient(120% 40% at 50% 0%, #2a241e 0%, transparent 60%), linear-gradient(180deg, #201b17 0%, var(--ink) 100%); border-right: 1px solid rgba(233, 221, 194, 0.08); transition: width 0.25s ease, transform 0.25s ease; }
.side.closed { width: 70px; }
.brand { height: 64px; display: flex; align-items: center; gap: 0.7rem; padding: 0 1rem; border-bottom: 1px solid rgba(233, 221, 194, 0.08); }
.mark { flex-shrink: 0; width: 38px; height: 38px; display: grid; place-items: center; border-radius: 9px; font-family: "Noto Serif KR", serif; font-weight: 900; font-size: 0.82rem; line-height: 1; color: #ffefe0; letter-spacing: -1px; background: linear-gradient(145deg, #c24334, var(--seal) 55%, #97281f); box-shadow: inset 0 0 0 2px rgba(255, 236, 214, 0.7), 0 4px 12px rgba(120, 26, 20, 0.4); }
.mark b { font-weight: 900; }
.word { display: flex; flex-direction: column; line-height: 1.05; overflow: hidden; }
.word .ko { font-family: "Noto Serif KR", serif; font-weight: 700; font-size: 1.15rem; color: #f3ead6; letter-spacing: 0.04em; }

.menu { flex: 1; padding: 0.75rem 0.6rem; display: flex; flex-direction: column; gap: 2px; overflow-y: auto; }
.item { display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 0.7rem; border-radius: 9px; color: rgba(231, 220, 196, 0.72); font-size: 0.9rem; font-weight: 500; text-decoration: none; position: relative; transition: background 0.15s, color 0.15s; cursor: pointer; }
.closed .item { justify-content: center; }
.item .ic { width: 20px; text-align: center; font-size: 0.95rem; color: rgba(231, 220, 196, 0.55); transition: color 0.15s; }
.item:hover { background: rgba(233, 221, 194, 0.07); color: #f3ead6; }
.item:hover .ic { color: #e7dcc4; }
.item.on { background: rgba(178, 58, 46, 0.16); color: #fbeee0; }
.item.on .ic { color: #e0836f; }
.item.on::before { content: ""; position: absolute; left: 0; top: 18%; bottom: 18%; width: 3px; border-radius: 0 3px 3px 0; background: var(--seal); }
.chev { margin-left: auto; font-size: 0.65rem; opacity: 0.5; transition: transform 0.2s; }
.chev.up { transform: rotate(180deg); }

.children { display: flex; flex-direction: column; gap: 1px; margin: 2px 0 4px 0.7rem; padding-left: 0.5rem; border-left: 1px solid rgba(233, 221, 194, 0.1); }
.child { display: flex; align-items: center; gap: 0.5rem; padding: 0.45rem 0.6rem; border-radius: 8px; font-size: 0.85rem; color: rgba(231, 220, 196, 0.62); text-decoration: none; transition: background 0.14s, color 0.14s; }
.child .dot { width: 4px; height: 4px; border-radius: 50%; background: rgba(233, 221, 194, 0.4); }
.child:hover { background: rgba(233, 221, 194, 0.06); color: #f3ead6; }
.child.on { color: #fbeee0; }
.child.on .dot { background: var(--seal); }
.child.empty { color: rgba(233, 221, 194, 0.3); cursor: default; }

.foot { padding: 0.9rem 1rem; font-size: 0.68rem; letter-spacing: 0.06em; color: rgba(233, 221, 194, 0.35); border-top: 1px solid rgba(233, 221, 194, 0.08); }
.side.mobile { position: fixed; left: 0; top: 0; z-index: 60; box-shadow: 0 0 40px rgba(0, 0, 0, 0.5); }
.side.mobile.closed { transform: translateX(-100%); width: 236px; }
</style>
