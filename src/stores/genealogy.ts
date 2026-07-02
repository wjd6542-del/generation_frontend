// @ts-nocheck
import { defineStore } from "pinia";
import { genealogyApi } from "@/api/genealogy";

export const useGenealogyStore = defineStore("genealogy", {
  state: () => ({
    centerId: null,
    // 총 1만 미만 → 전체 계보를 한 번에 표시(실질 무제한)
    up: 100,
    down: 100,
    subtree: { nodes: [], edges: [] },
    loading: false,
  }),
  actions: {
    async loadFull(clan_id = 1) {
      this.loading = true;
      try {
        const res = await genealogyApi.fullTree(clan_id);
        this.centerId = null;
        this.subtree = { nodes: res.nodes || [], edges: res.edges || [] };
      } finally {
        this.loading = false;
      }
    },
    async loadSubtree(personId, up = this.up, down = this.down) {
      this.loading = true;
      try {
        const res = await genealogyApi.subtree(personId, up, down);
        this.centerId = res.center;
        this.up = res.up;
        this.down = res.down;
        this.subtree = { nodes: res.nodes || [], edges: res.edges || [] };
      } finally {
        this.loading = false;
      }
    },
    recenter(personId) {
      return this.loadSubtree(personId, this.up, this.down);
    },
  },
});
