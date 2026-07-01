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
            { path: "", component: HomePage, meta: { auth: true } },
            { path: "tree", component: GenealogyTreeView, meta: { auth: true } },
            { path: "search", component: SearchView, meta: { auth: true } },
            { path: "person/new", component: PersonEditView, meta: { auth: true } },
            { path: "person/:id", component: PersonDetailView, meta: { auth: true } },
            { path: "person/:id/edit", component: PersonEditView, meta: { auth: true } },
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
