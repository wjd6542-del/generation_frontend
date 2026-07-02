<template>
  <div class="bidx">
    <header class="phead">
      <p class="eyebrow">연생 · 소통</p>
      <h1 class="ttl">게시판</h1>
    </header>
    <div class="cards">
      <router-link v-for="b in boards" :key="b.id" :to="`/board/${b.slug}`" class="bcard">
        <div class="ic"><i class="fa-solid" :class="iconOf(b.slug)"></i></div>
        <div class="bmeta">
          <div class="bn">{{ b.name }}</div>
          <div class="bd">{{ b.description || "게시판" }}</div>
        </div>
        <div class="tags">
          <span class="tag">{{ levelLabel(b.read_level) }} 열람</span>
          <span v-if="b.allow_comment" class="tag">댓글</span>
          <span v-if="b.allow_upload" class="tag">첨부</span>
        </div>
      </router-link>
      <div v-if="!boards.length" class="empty">등록된 게시판이 없습니다.</div>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, onMounted } from "vue";
import { boardApi } from "@/api/board";

const boards = ref([]);
const ICONS = { notice: "fa-bullhorn", free: "fa-comments", gallery: "fa-images" };
function iconOf(slug) { return ICONS[slug] || "fa-clipboard"; }
function levelLabel(l) { return l === "ADMIN" ? "관리자" : l === "MEMBER" ? "회원" : "전체"; }
onMounted(async () => { boards.value = await boardApi.list(); });
</script>

<style scoped>
.bidx { max-width: 900px; margin: 0 auto; }
.phead { margin-bottom: 1.1rem; }
.eyebrow { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.2em; color: var(--seal); }
.ttl { font-family: "Noto Serif KR", serif; font-size: 1.6rem; font-weight: 700; color: var(--ink); margin-top: 0.25rem; }
.cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
@media (max-width: 640px) { .cards { grid-template-columns: 1fr; } }
.bcard {
  display: flex; align-items: center; gap: 1rem; padding: 1.2rem;
  background: #fffdf7; border: 1px solid #e6d9bd; border-radius: 16px; text-decoration: none;
  transition: transform 0.12s, box-shadow 0.15s, border-color 0.15s;
}
.bcard:hover { transform: translateY(-2px); border-color: #d9b7a2; box-shadow: 0 10px 22px rgba(120, 92, 42, 0.12); }
.ic {
  width: 52px; height: 52px; flex-shrink: 0; display: grid; place-items: center; border-radius: 14px;
  font-size: 1.3rem; color: var(--seal); background: rgba(178, 58, 46, 0.09);
}
.bmeta { flex: 1; min-width: 0; }
.bn { font-family: "Noto Serif KR", serif; font-weight: 700; font-size: 1.1rem; color: var(--ink); }
.bd { font-size: 0.82rem; color: #857a68; margin-top: 0.15rem; }
.tags { display: flex; flex-direction: column; gap: 0.25rem; align-items: flex-end; }
.tag { font-size: 0.68rem; font-weight: 700; color: #8a7d68; background: #efe6d2; padding: 0.1rem 0.5rem; border-radius: 999px; }
.empty { grid-column: 1 / -1; text-align: center; color: #a2957f; padding: 2rem; }
</style>
