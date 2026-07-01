<template>
  <div class="home">
    <section class="hero">
      <div class="hero-txt">
        <p class="eyebrow">연생 · 連生 — 대를 잇다</p>
        <h1 class="ttl">{{ greeting }},<br />{{ auth.user?.name || auth.user?.username }} 님</h1>
        <p class="sub">종중·문중의 계보를 잇고 기록합니다. 아래에서 시작하세요.</p>
      </div>
      <div class="hero-seal" aria-hidden="true">連<b>生</b></div>
    </section>

    <div class="quick">
      <RouterLink to="/tree" class="qcard">
        <i class="fa-solid fa-sitemap"></i>
        <span class="qt">계보도</span>
        <span class="qd">시조 중심으로 세대를 펼쳐 봅니다</span>
      </RouterLink>
      <RouterLink to="/search" class="qcard">
        <i class="fa-solid fa-magnifying-glass"></i>
        <span class="qt">인물 검색</span>
        <span class="qd">이름·세대로 인물을 찾습니다</span>
      </RouterLink>
      <RouterLink to="/person/new" class="qcard">
        <i class="fa-solid fa-user-plus"></i>
        <span class="qt">인물 등록</span>
        <span class="qd">새 인물과 배우자를 기록합니다</span>
      </RouterLink>
      <RouterLink to="/mypage" class="qcard">
        <i class="fa-solid fa-id-card"></i>
        <span class="qt">마이페이지</span>
        <span class="qd">계정 정보와 비밀번호 관리</span>
      </RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { computed } from "vue";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();
const greeting = computed(() => "어서 오세요");
</script>

<style scoped>
.home { max-width: 980px; margin: 0 auto; }
.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 2rem 2.2rem;
  border-radius: 18px;
  color: #efe6d2;
  overflow: hidden;
  background:
    radial-gradient(120% 120% at 90% 0%, #322a22 0%, transparent 55%),
    linear-gradient(150deg, #241f1a 0%, var(--ink) 70%);
  box-shadow: 0 14px 34px rgba(20, 16, 13, 0.22);
}
.eyebrow { font-size: 0.7rem; font-weight: 700; letter-spacing: 0.2em; color: #e0836f; }
.ttl {
  margin-top: 0.55rem;
  font-family: "Noto Serif KR", serif;
  font-size: 1.9rem;
  font-weight: 700;
  line-height: 1.25;
  color: #f4ebd7;
}
.sub { margin-top: 0.7rem; font-size: 0.92rem; color: rgba(233, 221, 194, 0.62); }
.hero-seal {
  flex-shrink: 0;
  width: 108px;
  height: 108px;
  display: grid;
  place-items: center;
  border-radius: 18px;
  font-family: "Noto Serif KR", serif;
  font-weight: 900;
  font-size: 2rem;
  letter-spacing: -2px;
  color: #ffefe0;
  background: linear-gradient(145deg, #c24334, var(--seal) 55%, #97281f);
  box-shadow: inset 0 0 0 3px rgba(255, 236, 214, 0.8), 0 10px 24px rgba(120, 26, 20, 0.4);
  transform: rotate(-5deg);
}
.hero-seal b { display: block; margin-top: -6px; }

.quick {
  margin-top: 1.25rem;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.9rem;
}
@media (max-width: 820px) { .quick { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 460px) { .quick { grid-template-columns: 1fr; } }
.qcard {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1.1rem;
  border-radius: 14px;
  background: #fffdf7;
  border: 1px solid #e6d9bd;
  text-decoration: none;
  transition: transform 0.12s, box-shadow 0.15s, border-color 0.15s;
}
.qcard:hover {
  transform: translateY(-2px);
  border-color: #d9b7a2;
  box-shadow: 0 10px 22px rgba(120, 92, 42, 0.12);
}
.qcard i {
  font-size: 1.1rem;
  color: var(--seal);
  width: 34px; height: 34px;
  display: grid; place-items: center;
  border-radius: 9px;
  background: rgba(178, 58, 46, 0.09);
}
.qt { font-family: "Noto Serif KR", serif; font-weight: 700; font-size: 1.02rem; color: var(--ink); }
.qd { font-size: 0.78rem; color: #857a68; }
</style>
