<template>
  <div class="settings">
    <header class="phead">
      <p class="eyebrow">연생 · 설정</p>
      <h1 class="ttl">설정</h1>
    </header>

    <div class="tabs" role="tablist">
      <button
        v-for="t in tabs"
        :key="t.key"
        class="tab"
        :class="{ on: active === t.key, disabled: t.disabled }"
        :disabled="t.disabled"
        role="tab"
        @click="!t.disabled && (active = t.key)"
      >
        <i class="fa-solid" :class="t.icon"></i>
        <span>{{ t.label }}</span>
        <span v-if="t.disabled" class="soon">준비중</span>
      </button>
    </div>

    <div class="panel">
      <p v-if="activeTab?.desc" class="pdesc">{{ activeTab.desc }}</p>
      <component :is="activeTab.comp" v-if="activeTab?.comp" />
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, computed, markRaw } from "vue";
import BranchSettings from "@/pages/settings/BranchSettings.vue";
import ClanSettings from "@/pages/settings/ClanSettings.vue";
import AccountSettings from "@/pages/settings/AccountSettings.vue";
import BoardSettings from "@/pages/settings/BoardSettings.vue";

// 탭 정의 — 항목은 여기 추가하면 된다 (comp/disabled)
const tabs = [
  { key: "clan", label: "종중 정보", icon: "fa-landmark", comp: markRaw(ClanSettings), desc: "이 족보의 종중명(성씨)·본관 등 기본 정보를 관리합니다." },
  { key: "branch", label: "파(派) 관리", icon: "fa-code-branch", comp: markRaw(BranchSettings), desc: "종중의 파(派)를 등록·관리합니다. 인물 등록 시 여기 등록된 파를 선택합니다." },
  { key: "board", label: "게시판 관리", icon: "fa-clipboard-list", comp: markRaw(BoardSettings), desc: "게시판을 만들고 타입·권한(읽기/쓰기)·댓글·첨부 허용을 설정합니다." },
  { key: "account", label: "계정·권한", icon: "fa-users-gear", comp: markRaw(AccountSettings), desc: "계정을 만들고 역할별 권한을 지정합니다." },
];

const active = ref("clan");
const activeTab = computed(() => tabs.find((t) => t.key === active.value));
</script>

<style scoped>
.settings { max-width: 760px; margin: 0 auto; }
.phead { margin-bottom: 1.1rem; }
.eyebrow { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.2em; color: var(--seal); }
.ttl { font-family: "Noto Serif KR", serif; font-size: 1.6rem; font-weight: 700; color: var(--ink); margin-top: 0.25rem; }

.tabs {
  display: flex;
  gap: 0.35rem;
  border-bottom: 2px solid #e2d4b6;
  margin-bottom: 1.25rem;
  flex-wrap: wrap;
}
.tab {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.6rem 1rem;
  margin-bottom: -2px;
  border-bottom: 2px solid transparent;
  font-size: 0.9rem;
  font-weight: 600;
  color: #8a7d68;
  transition: color 0.15s, border-color 0.15s;
}
.tab:hover:not(.disabled) { color: var(--ink); }
.tab.on {
  color: var(--seal);
  border-bottom-color: var(--seal);
  font-family: "Noto Serif KR", serif;
  font-weight: 700;
}
.tab.disabled { color: #c3b79d; cursor: not-allowed; }
.tab i { font-size: 0.85rem; }
.soon {
  font-size: 0.6rem;
  font-weight: 700;
  color: #b6a888;
  background: #efe6d2;
  padding: 0.05rem 0.35rem;
  border-radius: 999px;
}
.pdesc { font-size: 0.85rem; color: #857a68; margin-bottom: 1rem; }
</style>
