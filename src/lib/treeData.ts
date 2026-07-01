// @ts-nocheck
/** 백엔드 {nodes,edges} → echarts tree series data(단일 루트 배열). 루트 = 부모가 노드 집합에 없는 노드. */
export function toEchartsTree(nodes, edges, centerId) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const childrenOf = new Map();
  const hasParentInSet = new Set();
  for (const e of edges) {
    if (!childrenOf.has(e.from)) childrenOf.set(e.from, []);
    childrenOf.get(e.from).push(e.to);
    if (byId.has(e.from)) hasParentInSet.add(e.to);
  }
  const build = (id) => {
    const n = byId.get(id);
    const kids = (childrenOf.get(id) || []).filter((cid) => byId.has(cid)).map(build);
    return {
      name: n.name,
      person_id: n.id,
      member_name: n.name,
      spouses: n.spouses || [],
      has_more_children: n.has_more_children,
      itemStyle: n.id === centerId ? { borderColor: "#2563eb", borderWidth: 2 } : {},
      children: kids,
    };
  };
  const roots = nodes.filter((n) => !hasParentInSet.has(n.id)).map((n) => build(n.id));
  if (roots.length === 1) return roots;
  return [{ name: "족보", person_id: null, member_name: "족보", spouses: [], children: roots }];
}
