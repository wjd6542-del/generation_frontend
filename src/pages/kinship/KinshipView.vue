<template>
  <div class="kinpage">
    <header class="phead">
      <p class="eyebrow">연생 · 촌수</p>
      <h1 class="ttl">가족 호칭 · 촌수</h1>
      <p class="desc">나를 기준으로 한 친가·외가 호칭과 촌수 정리입니다.</p>
    </header>

    <div class="switch">
      <button class="sw" :class="{ on: tab === 0 }" @click="tab = 0">친가</button>
      <button class="sw" :class="{ on: tab === 1 }" @click="tab = 1">외가</button>
    </div>

    <div class="chart">
      <h2 class="ct">{{ chart.title }}</h2>
      <div class="grid" :style="gridStyle">
        <div
          v-for="(n, i) in chart.nodes"
          :key="i"
          class="cell"
          :style="{ gridRow: n.row, gridColumn: n.col }"
        >
          <span class="dot" :class="{ me: n.me }" :style="{ background: n.me ? '' : dotColor(n.chon) }"></span>
          <span class="lab" :class="{ me: n.me }">{{ n.label }}</span>
          <span v-if="n.sub" class="sub">{{ n.sub }}</span>
          <span v-if="n.chon != null" class="chon">{{ n.chon }}촌</span>
        </div>
      </div>
    </div>

    <p class="note">※ 이 도표는 고정 자료입니다. 실제 계보 인물 간 관계는 <router-link to="/tree" class="lk">계보도</router-link>에서 확인하세요.</p>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, computed } from "vue";
import { KINSHIP } from "@/data/kinship";

const tab = ref(0);
const chart = computed(() => KINSHIP[tab.value]);
const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${chart.value.cols}, 1fr)`,
  gridTemplateRows: `repeat(${chart.value.rows}, auto)`,
}));

// 촌수별 색 (반복 팔레트)
const PALETTE = ["#e0b13a", "#e08a3a", "#c0553a", "#4f8a5a", "#3f6ea5", "#6a53a5", "#8a4a86"];
function dotColor(chon) {
  if (chon == null) return "#c0392b";
  return PALETTE[(chon - 1) % PALETTE.length];
}
</script>

<style scoped>
.kinpage { max-width: 1000px; margin: 0 auto; }
.phead { margin-bottom: 1rem; }
.eyebrow { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.2em; color: var(--seal); }
.ttl { font-family: "Noto Serif KR", serif; font-size: 1.6rem; font-weight: 700; color: var(--ink); margin-top: 0.25rem; }
.desc { margin-top: 0.35rem; font-size: 0.86rem; color: #857a68; }

.switch { display: inline-flex; gap: 0.35rem; margin-bottom: 1.1rem; background: #efe6d2; padding: 0.25rem; border-radius: 10px; }
.sw { height: 34px; padding: 0 1.2rem; border-radius: 8px; font-weight: 700; font-size: 0.86rem; color: #7a6e5c; }
.sw.on { color: #fdefe2; background: var(--seal); }

.chart {
  background:
    radial-gradient(90% 60% at 50% 0%, rgba(255, 253, 247, 0.8) 0%, transparent 60%),
    var(--hanji);
  border: 1px solid #e2d4b6;
  border-radius: 16px;
  padding: 1.5rem 1rem;
  overflow-x: auto;
}
.ct { font-family: "Noto Serif KR", serif; font-weight: 700; color: var(--ink); text-align: center; margin-bottom: 1.2rem; }
.grid {
  display: grid;
  gap: 0.6rem 0.5rem;
  min-width: 720px;
  justify-items: center;
  align-items: start;
}
.cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.15rem;
  width: 100%;
  max-width: 120px;
}
.dot {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 3px rgba(0, 0, 0, 0.75);
  margin-bottom: 0.15rem;
}
.dot.me {
  background: radial-gradient(circle at 50% 40%, #e5563f, #b5231a);
  box-shadow: inset 0 0 0 3px #7a140f, 0 0 0 3px rgba(178, 58, 46, 0.25);
  width: 26px;
  height: 26px;
}
.lab { font-family: "Noto Serif KR", serif; font-weight: 700; font-size: 0.9rem; color: var(--ink); line-height: 1.15; }
.lab.me { color: var(--seal); font-size: 1.05rem; }
.sub { font-size: 0.68rem; color: #8a7d68; line-height: 1.1; }
.chon {
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--seal);
  background: rgba(178, 58, 46, 0.1);
  padding: 0.02rem 0.4rem;
  border-radius: 999px;
  margin-top: 0.1rem;
}
.note { margin-top: 1rem; font-size: 0.78rem; color: #a2957f; }
.lk { color: var(--seal); font-weight: 600; }
</style>
