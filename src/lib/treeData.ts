// @ts-nocheck
/** 백엔드 {nodes,edges} → echarts tree series data(단일 루트 배열). 루트 = 부모가 노드 집합에 없는 노드. */

// 두 hex 색을 t(0~1)로 선형 보간
function lerpHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const p = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return "#" + p.map((v) => v.toString(16).padStart(2, "0")).join("");
}

// 세대 깊이·성별에 따라 카드 테두리 톤을 달리해 계보 깊이를 시각화
function cardStyle(depth, gender) {
  const t = Math.min(depth / 6, 1); // 위(청동) → 아래(옅은 한지)
  let borderColor = lerpHex("#c2a978", "#e2d5b8", t);
  if (gender === "F") borderColor = "#d3a29a"; // 여성 계원은 인장 톤
  return {
    color: "#fffdf7",
    borderColor,
    borderWidth: 1.2,
    borderRadius: 12,
    shadowBlur: 12,
    shadowColor: "rgba(27,23,20,0.13)",
    shadowOffsetY: 3,
  };
}

export function toEchartsTree(nodes, edges, centerId, highlightId = null) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const childrenOf = new Map();
  const hasParentInSet = new Set();
  for (const e of edges) {
    if (!childrenOf.has(e.from)) childrenOf.set(e.from, []);
    childrenOf.get(e.from).push(e.to);
    if (byId.has(e.from)) hasParentInSet.add(e.to);
  }

  // 시조/현재 루트 — 금박 두른 위패(位牌)
  const ROOT = {
    color: "#fbf3e4",
    borderColor: "#a9852f",
    borderWidth: 2.4,
    borderRadius: 12,
    shadowBlur: 18,
    shadowColor: "rgba(169,133,47,0.42)",
    shadowOffsetY: 2,
  };
  const CENTER = {
    color: "#fbefe3",
    borderColor: "#b23a2e",
    borderWidth: 2,
    borderRadius: 12,
    shadowBlur: 14,
    shadowColor: "rgba(178,58,46,0.28)",
    shadowOffsetY: 3,
  };
  const HIGHLIGHT = {
    color: "#fff6df",
    borderColor: "#d99a00",
    borderWidth: 3,
    borderRadius: 12,
    shadowBlur: 24,
    shadowColor: "rgba(217,154,0,0.7)",
    shadowOffsetY: 0,
  };

  const build = (id, depth = 0) => {
    const n = byId.get(id);
    const kids = (childrenOf.get(id) || [])
      .filter((cid) => byId.has(cid))
      .map((cid) => build(cid, depth + 1));
    let style;
    if (n.id === highlightId) style = HIGHLIGHT;
    else if (n.id === centerId) style = CENTER;
    else if (depth === 0) style = ROOT;
    else style = cardStyle(depth, n.gender);
    return {
      name: n.name,
      person_id: n.id,
      member_name: n.name,
      generation: n.generation,
      gender: n.gender,
      branch_id: n.branch_id,
      spouses: n.spouses || [],
      has_more_children: n.has_more_children,
      itemStyle: style,
      children: kids,
    };
  };

  const roots = nodes.filter((n) => !hasParentInSet.has(n.id)).map((n) => build(n.id, 0));
  if (roots.length === 1) return roots;
  return [
    {
      name: "족보",
      person_id: null,
      member_name: "족보",
      spouses: [],
      itemStyle: { color: "#241f1a", borderColor: "#a9852f", borderWidth: 1.5, borderRadius: 12 },
      children: roots,
    },
  ];
}
