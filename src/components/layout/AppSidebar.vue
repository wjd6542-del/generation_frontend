<template>
  <aside class="side" :class="{ open, mobile: isMobile, closed: !open }">
    <div class="brand">
      <div class="mark" aria-hidden="true">連<b>生</b></div>
      <div v-if="open" class="word">
        <span class="ko">연생</span>
      </div>
    </div>

    <nav class="menu">
      <RouterLink
        v-for="m in visibleMenus"
        :key="m.to"
        :to="m.to"
        class="item"
        :class="{ on: isActive(m) }"
        :title="m.label"
        @click="isMobile && emit('close')"
      >
        <i class="fa-solid ic" :class="m.icon"></i>
        <span v-if="open" class="lbl">{{ m.label }}</span>
      </RouterLink>
    </nav>

    <div v-if="open" class="foot">連生 · 대를 잇다</div>
  </aside>
</template>

<script setup lang="ts">
// @ts-nocheck
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useAuthStore } from "@/stores/auth";

defineProps({ open: { type: Boolean, default: true }, isMobile: { type: Boolean, default: false } });
const emit = defineEmits(["close"]);

const route = useRoute();
const auth = useAuthStore();

const menus = [
  { label: "대시보드", to: "/", icon: "fa-gauge-high", exact: true },
  { label: "계보도", to: "/tree", icon: "fa-sitemap" },
  { label: "인물 검색", to: "/search", icon: "fa-magnifying-glass" },
  { label: "촌수 확인", to: "/kinship", icon: "fa-diagram-project" },
  { label: "게시판", to: "/board", icon: "fa-clipboard-list" },
  { label: "인물 등록", to: "/person/new", icon: "fa-user-plus" },
  { label: "마이페이지", to: "/mypage", icon: "fa-id-card" },
  { label: "설정", to: "/settings", icon: "fa-gear" },
];

const visibleMenus = computed(() => menus);

function isActive(m) {
  if (m.exact) return route.path === m.to;
  return route.path === m.to || route.path.startsWith(m.to + "/");
}
</script>

<style scoped>
.side {
  width: 236px;
  flex-shrink: 0;
  height: 100vh;
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  color: #e7dcc4;
  background:
    radial-gradient(120% 40% at 50% 0%, #2a241e 0%, transparent 60%),
    linear-gradient(180deg, #201b17 0%, var(--ink) 100%);
  border-right: 1px solid rgba(233, 221, 194, 0.08);
  transition: width 0.25s ease, transform 0.25s ease;
}
.side.closed {
  width: 70px;
}

.brand {
  height: 64px;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0 1rem;
  border-bottom: 1px solid rgba(233, 221, 194, 0.08);
}
.mark {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  font-family: "Noto Serif KR", serif;
  font-weight: 900;
  font-size: 0.82rem;
  line-height: 1;
  color: #ffefe0;
  letter-spacing: -1px;
  background: linear-gradient(145deg, #c24334, var(--seal) 55%, #97281f);
  box-shadow: inset 0 0 0 2px rgba(255, 236, 214, 0.7), 0 4px 12px rgba(120, 26, 20, 0.4);
}
.mark b { font-weight: 900; }
.word { display: flex; flex-direction: column; line-height: 1.05; overflow: hidden; }
.word .ko {
  font-family: "Noto Serif KR", serif;
  font-weight: 700;
  font-size: 1.15rem;
  color: #f3ead6;
  letter-spacing: 0.04em;
}
.word .en { font-size: 0.62rem; letter-spacing: 0.18em; color: rgba(233, 221, 194, 0.45); }

.menu { flex: 1; padding: 0.75rem 0.6rem; display: flex; flex-direction: column; gap: 2px; overflow-y: auto; }
.item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem 0.7rem;
  border-radius: 9px;
  color: rgba(231, 220, 196, 0.72);
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none;
  position: relative;
  transition: background 0.15s, color 0.15s;
}
.closed .item { justify-content: center; }
.item .ic { width: 20px; text-align: center; font-size: 0.95rem; color: rgba(231, 220, 196, 0.55); transition: color 0.15s; }
.item:hover { background: rgba(233, 221, 194, 0.07); color: #f3ead6; }
.item:hover .ic { color: #e7dcc4; }
.item.on { background: rgba(178, 58, 46, 0.16); color: #fbeee0; }
.item.on .ic { color: #e0836f; }
.item.on::before {
  content: "";
  position: absolute;
  left: 0;
  top: 18%;
  bottom: 18%;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--seal);
}

.foot {
  padding: 0.9rem 1rem;
  font-size: 0.68rem;
  letter-spacing: 0.06em;
  color: rgba(233, 221, 194, 0.35);
  border-top: 1px solid rgba(233, 221, 194, 0.08);
}

.side.mobile {
  position: fixed;
  left: 0;
  top: 0;
  z-index: 60;
  box-shadow: 0 0 40px rgba(0, 0, 0, 0.5);
}
.side.mobile.closed { transform: translateX(-100%); width: 236px; }
</style>
