<template>
  <div class="home">
    <section class="hero">
      <div class="hero-txt">
        <p class="eyebrow">연생 — 대를 잇다</p>
        <h1 class="ttl">어서 오세요,<br />{{ auth.user?.name || auth.user?.username }} 님</h1>
        <p class="sub">종중·문중의 계보를 잇고 기록합니다.</p>
      </div>
      <div class="hero-seal" aria-hidden="true">連<b>生</b></div>
    </section>

    <!-- 공지사항 -->
    <section class="notice">
      <div class="nhead">
        <h2 class="nt"><i class="fa-solid fa-bullhorn"></i> 공지사항</h2>
        <router-link v-if="noticeBoard" :to="`/board/${noticeBoard.slug}`" class="more">전체보기 ›</router-link>
      </div>
      <ul class="nlist">
        <li v-for="p in notices" :key="p.id" class="nitem" @click="openPost(p.id)">
          <span v-if="p.is_notice" class="pin">공지</span>
          <span class="npt">{{ p.title }}</span>
          <span class="nau">{{ p.author }}</span>
          <span class="ndate">{{ fmt(p.created_at) }}</span>
        </li>
        <li v-if="!notices.length" class="nempty">등록된 공지가 없습니다.</li>
      </ul>
    </section>

    <div class="quick">
      <router-link to="/tree" class="qcard"><i class="fa-solid fa-sitemap"></i><span class="qt">계보도</span></router-link>
      <router-link to="/search" class="qcard"><i class="fa-solid fa-magnifying-glass"></i><span class="qt">인물 검색</span></router-link>
      <router-link :to="noticeBoard ? `/board/${noticeBoard.slug}` : '/board/notice'" class="qcard"><i class="fa-solid fa-clipboard-list"></i><span class="qt">게시판</span></router-link>
      <router-link to="/kinship" class="qcard"><i class="fa-solid fa-diagram-project"></i><span class="qt">촌수 확인</span></router-link>
    </div>

    <!-- 물방울: 우리 종중 사람들 -->
    <section class="dropfield">
      <p class="dcap">우리 종중 사람들
        <span class="leg"><i class="sw m"></i>남 <i class="sw f"></i>여</span>
      </p>
      <div class="banner">
        <div class="drops" aria-hidden="true">
          <div
            v-for="d in drops"
            :key="d.id"
            class="drop"
            :style="{ left: d.left + '%', animationDuration: d.dur + 's', animationDelay: d.delay + 's' }"
          >
            <div class="bead" :class="d.gender === 'F' ? 'f' : 'm'" :style="{ width: d.size + 'px', height: d.size + 'px' }">
              <span :style="{ fontSize: d.font + 'px' }">{{ d.name }}</span>
            </div>
          </div>
          <div v-if="!drops.length" class="dnone">등록된 인물이 없습니다.</div>
        </div>
      </div>
    </section>

    <!-- 공지 상세 모달 -->
    <div v-if="modalPost" class="pmodal" @click.self="modalPost = null">
      <div class="pbox">
        <button class="pclose" @click="modalPost = null"><i class="fa-solid fa-xmark"></i></button>
        <p class="peyebrow">공지사항</p>
        <h3 class="ptitle">{{ modalPost.title }}</h3>
        <div class="pmeta">
          <span>{{ modalPost.user?.name || modalPost.user?.username || "-" }}</span>
          <span class="dot">·</span><span>{{ fmt(modalPost.created_at) }}</span>
          <span class="dot">·</span><span>조회 {{ modalPost.view_count }}</span>
        </div>
        <div class="pcontent prose" v-html="modalPost.content"></div>
        <div v-if="modalImages.length" class="pgallery">
          <a v-for="a in modalImages" :key="a.id" :href="mediaUrl(a.path)" target="_blank">
            <img :src="mediaUrl(a.path)" :alt="a.filename" />
          </a>
        </div>
        <router-link :to="`/post/${modalPost.id}`" class="pfull">게시판에서 열기 ›</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, computed, onMounted } from "vue";
import { useAuthStore } from "@/stores/auth";
import { boardApi, mediaUrl } from "@/api/board";
import { genealogyApi } from "@/api/genealogy";

const auth = useAuthStore();
const noticeBoard = ref(null);
const notices = ref([]);
const modalPost = ref(null);
const modalImages = computed(() => (modalPost.value?.attachments || []).filter((a) => a.is_image));
const drops = ref([]);

function buildDrops(persons) {
  return persons.map((p, i) => {
    const len = p.name?.length || 3;
    const size = Math.round(40 + len * 11 + Math.random() * 36); // 이름 최소 + 랜덤 크기 편차
    return {
      id: p.id ?? i,
      name: p.name,
      gender: p.gender,
      left: Math.round(Math.random() * 90) + 3,
      size,
      font: Math.max(12, Math.round(size * 0.26)),
      dur: (7 + Math.random() * 6).toFixed(2),
      delay: (Math.random() * 9).toFixed(2),
    };
  });
}

function fmt(d) {
  if (!d) return "";
  const t = new Date(d);
  return `${t.getFullYear()}.${String(t.getMonth() + 1).padStart(2, "0")}.${String(t.getDate()).padStart(2, "0")}`;
}

async function openPost(id) {
  try { modalPost.value = await boardApi.postGet(id); } catch (e) { /* noop */ }
}

onMounted(async () => {
  try {
    noticeBoard.value = await boardApi.get("notice");
    const res = await boardApi.postList(noticeBoard.value.id, null, 5);
    notices.value = [...(res.notices || []), ...(res.rows || [])].slice(0, 5);
  } catch (e) {
    // 공지 게시판이 없으면 조용히 넘어감
  }
  try {
    const pl = await genealogyApi.personList({ size: 60 });
    drops.value = buildDrops(pl.rows || []);
  } catch (e) {
    // 인물 없으면 물방울 없음
  }
});
</script>

<style scoped>
.home { max-width: 980px; margin: 0 auto; }

.hero {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 1.8rem 2.2rem; border-radius: 18px; color: #efe6d2; overflow: hidden;
  background: radial-gradient(120% 120% at 90% 0%, #322a22 0%, transparent 55%), linear-gradient(150deg, #241f1a 0%, var(--ink) 70%);
  box-shadow: 0 14px 34px rgba(20, 16, 13, 0.22);
}
.hero-txt { min-width: 0; }
.hero-seal { flex-shrink: 0; width: 98px; height: 98px; display: grid; place-items: center; border-radius: 18px; font-family: "Noto Serif KR", serif; font-weight: 900; font-size: 1.9rem; letter-spacing: -2px; color: #ffefe0; background: linear-gradient(145deg, #c24334, var(--seal) 55%, #97281f); box-shadow: inset 0 0 0 3px rgba(255, 236, 214, 0.8), 0 10px 24px rgba(120, 26, 20, 0.4); transform: rotate(-5deg); }
.hero-seal b { display: block; margin-top: -6px; }

/* 물방울 영역 (맨 아래) */
.dropfield { margin-top: 1.25rem; }
.dcap { font-family: "Noto Serif KR", serif; font-weight: 700; color: var(--ink); margin-bottom: 0.6rem; }
.dcap .leg { display: inline-flex; align-items: center; gap: 0.3rem; margin-left: 0.5rem; font-family: "Noto Sans KR"; font-weight: 600; font-size: 0.76rem; color: #948872; vertical-align: 2px; }
.dcap .sw { width: 10px; height: 10px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(233, 214, 168, 0.5); }
.dcap .sw.m { background: #2e4756; }
.dcap .sw.f { background: var(--seal); }
.dcap .sw.f { margin-left: 0.35rem; }
.banner {
  position: relative;
  height: 300px;
  border-radius: 18px;
  overflow: hidden;
  background: radial-gradient(120% 90% at 80% -10%, #2b2620 0%, transparent 55%), linear-gradient(160deg, #221d18 0%, var(--ink) 75%);
  box-shadow: 0 14px 34px rgba(20, 16, 13, 0.22), inset 0 0 0 1px rgba(169, 133, 47, 0.22);
}
.dnone { position: absolute; inset: 0; display: grid; place-items: center; color: rgba(233, 221, 194, 0.4); font-size: 0.9rem; }
.drops { position: absolute; inset: 0; pointer-events: none; }
/* .drop = 낙하 담당 (translateY 애니메이션) */
.drop {
  position: absolute;
  top: -96px;
  animation-name: fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  will-change: transform;
}
/* .bead = 인장(印章) 원반 (남 청먹 / 여 인장홍) */
.bead {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  box-shadow:
    inset 0 0 0 1.5px rgba(233, 214, 168, 0.28), /* 금박 림 */
    inset 0 2px 6px rgba(255, 255, 255, 0.1),
    0 5px 13px rgba(0, 0, 0, 0.32);
}
.bead span {
  white-space: nowrap;
  font-family: "Noto Serif KR", serif;
  color: #f4ebd7;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
}
.bead.m { background: radial-gradient(circle at 38% 32%, #3f5f73 0%, #2e4756 58%, #22384a 100%); }
.bead.f { background: radial-gradient(circle at 38% 32%, #c24334 0%, var(--seal) 56%, #8e2a20 100%); }
.drop.m { background: radial-gradient(circle at 38% 28%, #7db0e6, #3f6ea5 60%, #2c5386); }
.drop.f { background: radial-gradient(circle at 38% 28%, #e88a7c, #c0392b 58%, #9c2c22); }
@keyframes fall {
  0% { transform: translateY(0); opacity: 0; }
  10% { opacity: 1; }
  88% { opacity: 1; }
  100% { transform: translateY(360px); opacity: 0; }
}

.greet {
  position: absolute;
  left: 0; bottom: 0; right: 0;
  padding: 1.6rem 2rem;
  background: linear-gradient(to top, rgba(20, 16, 13, 0.72) 0%, transparent 100%);
}
.eyebrow { font-size: 0.7rem; font-weight: 700; letter-spacing: 0.2em; color: #e0836f; }
.ttl { margin-top: 0.4rem; font-family: "Noto Serif KR", serif; font-size: 1.55rem; font-weight: 700; line-height: 1.25; color: #f4ebd7; }
.sub { margin-top: 0.4rem; font-size: 0.88rem; color: rgba(233, 221, 194, 0.72); }
@media (prefers-reduced-motion: reduce) { .drop { animation: none; display: none; } }

.notice { margin-top: 1.25rem; background: #fffdf7; border: 1px solid #e6d9bd; border-radius: 16px; padding: 1.2rem 1.3rem; }
.nhead { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.7rem; }
.nt { font-family: "Noto Serif KR", serif; font-weight: 700; color: var(--ink); display: flex; align-items: center; gap: 0.5rem; }
.nt i { color: var(--seal); font-size: 0.9rem; }
.more { font-size: 0.8rem; color: #857a68; text-decoration: none; }
.more:hover { color: var(--seal); }
.nlist { display: flex; flex-direction: column; }
.nitem { display: flex; align-items: center; gap: 0.6rem; padding: 0.6rem 0.2rem; border-bottom: 1px solid #efe6d2; cursor: pointer; font-size: 0.9rem; }
.nitem:last-child { border-bottom: none; }
.nitem:hover .npt { color: var(--seal); }
.pin { font-size: 0.66rem; font-weight: 700; color: var(--seal); background: rgba(178, 58, 46, 0.1); padding: 0.05rem 0.4rem; border-radius: 999px; }
.npt { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ink); font-weight: 600; }
.nau { color: #948872; font-size: 0.8rem; }
.ndate { color: #a2957f; font-size: 0.78rem; }
.nempty { color: #a2957f; font-size: 0.86rem; padding: 0.8rem 0.2rem; }

.quick { margin-top: 1.25rem; display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.9rem; }
@media (max-width: 640px) { .quick { grid-template-columns: repeat(2, 1fr); } }
.qcard { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; padding: 1.1rem; border-radius: 14px; background: #fffdf7; border: 1px solid #e6d9bd; text-decoration: none; transition: transform 0.12s, box-shadow 0.15s; }
.qcard:hover { transform: translateY(-2px); box-shadow: 0 10px 22px rgba(120, 92, 42, 0.12); }
.qcard i { font-size: 1.15rem; color: var(--seal); }
.qt { font-family: "Noto Serif KR", serif; font-weight: 700; font-size: 0.95rem; color: var(--ink); }

.pmodal { position: fixed; inset: 0; z-index: 220; background: rgba(20, 16, 13, 0.5); display: flex; align-items: center; justify-content: center; padding: 1rem; }
.pbox { position: relative; width: 560px; max-width: 100%; max-height: 85vh; overflow-y: auto; background: #fffdf7; border: 1px solid #e6d9bd; border-radius: 18px; padding: 1.6rem; box-shadow: 0 24px 60px rgba(20, 16, 13, 0.4); }
.pclose { position: absolute; top: 1rem; right: 1rem; width: 34px; height: 34px; border-radius: 9px; color: #857a68; }
.pclose:hover { background: #efe6d2; color: var(--ink); }
.peyebrow { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.15em; color: var(--seal); }
.ptitle { font-family: "Noto Serif KR", serif; font-size: 1.35rem; font-weight: 700; color: var(--ink); margin-top: 0.3rem; }
.pmeta { display: flex; gap: 0.4rem; align-items: center; margin-top: 0.5rem; font-size: 0.8rem; color: #948872; padding-bottom: 0.9rem; border-bottom: 1px solid #e6d9bd; }
.pmeta .dot { color: #cabb9f; }
.pcontent { padding: 1.1rem 0; font-size: 0.95rem; line-height: 1.75; color: #2a241d; }
.prose :deep(h2) { font-family: "Noto Serif KR", serif; font-size: 1.2rem; font-weight: 700; margin: 0.8rem 0 0.3rem; }
.prose :deep(blockquote) { border-left: 3px solid var(--seal); margin: 0.5rem 0; padding: 0.25rem 0.9rem; color: #6b5f4b; background: #f7f0df; border-radius: 0 8px 8px 0; }
.prose :deep(ul), .prose :deep(ol) { padding-left: 1.4rem; margin: 0.4rem 0; }
.prose :deep(a) { color: var(--seal); text-decoration: underline; }
.prose :deep(img) { max-width: 100%; border-radius: 8px; margin: 0.4rem 0; }
.pgallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 0.5rem; margin-bottom: 0.5rem; }
.pgallery img { width: 100%; height: 110px; object-fit: cover; border-radius: 10px; border: 1px solid #e6d9bd; }
.pfull { display: inline-block; margin-top: 0.6rem; font-size: 0.84rem; font-weight: 600; color: var(--seal); text-decoration: none; }
</style>
