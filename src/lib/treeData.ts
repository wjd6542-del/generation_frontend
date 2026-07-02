// @ts-nocheck
/** 백엔드 {nodes,edges} → echarts tree series data(단일 루트 배열). 루트 = 부모가 노드 집합에 없는 노드. */
export function toEchartsTree(nodes, edges, centerId, highlightId = null) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const childrenOf = new Map();
  const hasParentInSet = new Set();
  for (const e of edges) {
    if (!childrenOf.has(e.from)) childrenOf.set(e.from, []);
    childrenOf.get(e.from).push(e.to);
    if (byId.has(e.from)) hasParentInSet.add(e.to);
  }
  const CARD = {
    color: "#fffdf7",
    borderColor: "#d7c8a6",
    borderWidth: 1,
    borderRadius: 9,
    shadowBlur: 10,
    shadowColor: "rgba(27,23,20,0.12)",
    shadowOffsetY: 3,
  };
  const CENTER = {
    color: "#fbefe3",
    borderColor: "#b23a2e",
    borderWidth: 2,
    borderRadius: 9,
    shadowBlur: 14,
    shadowColor: "rgba(178,58,46,0.28)",
    shadowOffsetY: 3,
  };
  const HIGHLIGHT = {
    color: "#fff6df",
    borderColor: "#d99a00",
    borderWidth: 3,
    borderRadius: 9,
    shadowBlur: 24,
    shadowColor: "rgba(217,154,0,0.7)",
    shadowOffsetY: 0,
  };
  const build = (id) => {
    const n = byId.get(id);
    const kids = (childrenOf.get(id) || []).filter((cid) => byId.has(cid)).map(build);
    return {
      name: n.name,
      person_id: n.id,
      member_name: n.name,
      generation: n.generation,
      spouses: n.spouses || [],
      has_more_children: n.has_more_children,
      itemStyle: n.id === highlightId ? HIGHLIGHT : n.id === centerId ? CENTER : CARD,
      children: kids,
    };
  };
  const roots = nodes.filter((n) => !hasParentInSet.has(n.id)).map((n) => build(n.id));
  if (roots.length === 1) return roots;
  return [
    {
      name: "족보",
      person_id: null,
      member_name: "족보",
      spouses: [],
      itemStyle: { color: "#241f1a", borderColor: "#241f1a", borderRadius: 9 },
      children: roots,
    },
  ];
}
