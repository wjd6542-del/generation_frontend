// @ts-nocheck
// 가족 호칭·촌수 정리 (고정 데이터). 화면 출력 전용 — DB 저장 안 함.
// row: 세대(1=위3대 … 4=나 … 6=아래2대), col: 1~7 (col4 = 중앙/나 라인)
// chon: 촌수(null=나). 출처: 친가/외가 가족호칭정리 도표.

export const CHINGA = {
  title: "친가(親家) 가족 호칭·촌수",
  cols: 7,
  rows: 6,
  nodes: [
    { row: 1, col: 4, label: "증조", sub: "증조할아버지", chon: 3 },

    { row: 2, col: 2, label: "대고모", sub: "고모할머니", chon: 4 },
    { row: 2, col: 4, label: "조", sub: "할아버지", chon: 2 },
    { row: 2, col: 6, label: "종조", sub: "큰할아버지", chon: 4 },

    { row: 3, col: 1, label: "내종숙", chon: 5 },
    { row: 3, col: 2, label: "고모", chon: 3 },
    { row: 3, col: 4, label: "부", sub: "아버지", chon: 1 },
    { row: 3, col: 5, label: "백숙부", sub: "큰·작은아버지", chon: 3 },
    { row: 3, col: 6, label: "종백숙부", sub: "당숙", chon: 5 },

    { row: 4, col: 1, label: "내재종형제", sub: "고종형제", chon: 6 },
    { row: 4, col: 2, label: "내종형제", sub: "사촌", chon: 4 },
    { row: 4, col: 3, label: "자매", chon: 2 },
    { row: 4, col: 4, label: "나", chon: null, me: true },
    { row: 4, col: 5, label: "형제", chon: 2 },
    { row: 4, col: 6, label: "종형제", sub: "사촌", chon: 4 },
    { row: 4, col: 7, label: "재종형제", chon: 6 },

    { row: 5, col: 1, label: "내재종질", chon: 7 },
    { row: 5, col: 2, label: "내종질", sub: "사촌조카", chon: 5 },
    { row: 5, col: 3, label: "생질", sub: "조카", chon: 3 },
    { row: 5, col: 4, label: "자녀", chon: 1 },
    { row: 5, col: 5, label: "질", sub: "조카", chon: 3 },
    { row: 5, col: 6, label: "종질", sub: "사촌조카", chon: 5 },
    { row: 5, col: 7, label: "재종질", chon: 7 },

    { row: 6, col: 1, label: "내삼종손", chon: 8 },
    { row: 6, col: 2, label: "내재종손", chon: 6 },
    { row: 6, col: 3, label: "이손", chon: 4 },
    { row: 6, col: 4, label: "손", chon: 2 },
    { row: 6, col: 5, label: "종손", chon: 4 },
    { row: 6, col: 6, label: "재종손", chon: 6 },
    { row: 6, col: 7, label: "삼종손", chon: 8 },
  ],
  edges: [
    ["1-4", "2-2"], ["1-4", "2-4"], ["1-4", "2-6"],
    ["2-2", "3-1"], ["2-4", "3-2"], ["2-4", "3-4"], ["2-4", "3-5"], ["2-6", "3-6"],
    ["3-1", "4-1"], ["3-2", "4-2"], ["3-4", "4-3"], ["3-4", "4-4"], ["3-4", "4-5"], ["3-5", "4-6"], ["3-6", "4-7"],
    ["4-1", "5-1"], ["4-2", "5-2"], ["4-3", "5-3"], ["4-4", "5-4"], ["4-5", "5-5"], ["4-6", "5-6"], ["4-7", "5-7"],
    ["5-1", "6-1"], ["5-2", "6-2"], ["5-3", "6-3"], ["5-4", "6-4"], ["5-5", "6-5"], ["5-6", "6-6"], ["5-7", "6-7"],
  ],
};

export const OEGA = {
  title: "외가(外家) 가족 호칭·촌수",
  cols: 7,
  rows: 6,
  nodes: [
    { row: 1, col: 4, label: "외증조", sub: "외증조할아버지", chon: 3 },

    { row: 2, col: 2, label: "존이모", chon: 4 },
    { row: 2, col: 4, label: "외조", sub: "외할아버지", chon: 2 },
    { row: 2, col: 6, label: "외종조", chon: 4 },

    { row: 3, col: 1, label: "이종숙", chon: 5 },
    { row: 3, col: 2, label: "이모", chon: 3 },
    { row: 3, col: 4, label: "모", sub: "어머니", chon: 1 },
    { row: 3, col: 5, label: "외숙", sub: "외삼촌", chon: 3 },
    { row: 3, col: 6, label: "외종숙", sub: "외당숙", chon: 5 },

    { row: 4, col: 1, label: "외내재종형제", chon: 6 },
    { row: 4, col: 2, label: "이종형제", sub: "사촌", chon: 4 },
    { row: 4, col: 4, label: "나", chon: null, me: true },
    { row: 4, col: 5, label: "외종형제", sub: "사촌", chon: 4 },
    { row: 4, col: 6, label: "외재종형제", chon: 6 },

    { row: 5, col: 1, label: "외내재종질", chon: 7 },
    { row: 5, col: 2, label: "이종질", sub: "사촌조카", chon: 5 },
    { row: 5, col: 5, label: "외종질", sub: "사촌조카", chon: 5 },
    { row: 5, col: 6, label: "외재종질", chon: 7 },

    { row: 6, col: 1, label: "외내삼종손", chon: 8 },
    { row: 6, col: 2, label: "이재종손", chon: 6 },
    { row: 6, col: 5, label: "외재종손", chon: 6 },
    { row: 6, col: 6, label: "외삼종손", chon: 8 },
  ],
  edges: [
    ["1-4", "2-2"], ["1-4", "2-4"], ["1-4", "2-6"],
    ["2-2", "3-1"], ["2-4", "3-2"], ["2-4", "3-4"], ["2-4", "3-5"], ["2-6", "3-6"],
    ["3-1", "4-1"], ["3-2", "4-2"], ["3-4", "4-4"], ["3-5", "4-5"], ["3-6", "4-6"],
    ["4-1", "5-1"], ["4-2", "5-2"], ["4-5", "5-5"], ["4-6", "5-6"],
    ["5-1", "6-1"], ["5-2", "6-2"], ["5-5", "6-5"], ["5-6", "6-6"],
  ],
};

export const KINSHIP = [CHINGA, OEGA];
