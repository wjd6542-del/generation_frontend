// @ts-nocheck
import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";

import RootLayout from "@/layouts/RootLayout.vue";
import AuthLayout from "@/layouts/AuthLayout.vue";
import MainLayout from "@/layouts/MainLayout.vue";

import LoginPage from "@/pages/auth/LoginPage.vue";
import HomePage from "@/pages/home/HomePage.vue";

import GenealogyTreeView from "@/pages/genealogy/GenealogyTreeView.vue";
import PersonDetailView from "@/pages/genealogy/PersonDetailView.vue";
import PersonEditView from "@/pages/genealogy/PersonEditView.vue";
import SearchView from "@/pages/genealogy/SearchView.vue";
import MyPage from "@/pages/mypage/MyPage.vue";
import SettingsView from "@/pages/settings/SettingsView.vue";
import KinshipView from "@/pages/kinship/KinshipView.vue";
import BoardIndexView from "@/pages/board/BoardIndexView.vue";
import BoardView from "@/pages/board/BoardView.vue";
import PostDetailView from "@/pages/board/PostDetailView.vue";
import PostEditView from "@/pages/board/PostEditView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      component: RootLayout,
      children: [
        {
          path: "login",
          component: AuthLayout,
          children: [{ path: "", component: LoginPage }],
        },
        {
          path: "",
          component: MainLayout,
          children: [
            { path: "", component: HomePage, meta: { auth: true, title: "대시보드" } },
            { path: "tree", component: GenealogyTreeView, meta: { auth: true, title: "계보도" } },
            { path: "search", component: SearchView, meta: { auth: true, title: "인물 검색" } },
            { path: "kinship", component: KinshipView, meta: { auth: true, title: "촌수 확인" } },
            { path: "board", component: BoardIndexView, meta: { auth: true, title: "게시판" } },
            { path: "board/:slug", component: BoardView, meta: { auth: true, title: "게시판" } },
            { path: "board/:slug/write", component: PostEditView, meta: { auth: true, title: "글쓰기" } },
            { path: "post/:id", component: PostDetailView, meta: { auth: true, title: "게시글" } },
            { path: "post/:id/edit", component: PostEditView, meta: { auth: true, title: "글 수정" } },
            { path: "person/new", component: PersonEditView, meta: { auth: true, title: "인물 등록" } },
            { path: "person/:id", component: PersonDetailView, meta: { auth: true, title: "인물 상세" } },
            { path: "person/:id/edit", component: PersonEditView, meta: { auth: true, title: "인물 편집" } },
            { path: "mypage", component: MyPage, meta: { auth: true, title: "마이페이지" } },
            { path: "settings", component: SettingsView, meta: { auth: true, title: "설정" } },
          ],
        },
      ],
    },
  ],
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (!auth.isLoaded) return true;
  if (to.path === "/login") return true;
  if (to.meta.auth && !auth.user) return "/login";
  return true;
});

export default router;
