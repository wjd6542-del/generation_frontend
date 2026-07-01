// @ts-nocheck
// 가족 호칭·촌수 정리 (고정 데이터). 화면 출력 전용 — DB 저장 안 함.
// 각 세로 열(col)이 하나의 갈래(branch). row: 세대(1=위3대 … 4=나 … 6=아래2대).
// col: 1~7 (col4 = 중앙 직계 spine).

export const CHINGA = {
  title: "친가(親家) 가족 호칭·촌수",
  cols: 7,
  nodes: [
    // 중앙 직계 (col4)
    { row: 1, col: 4, label: "증조", sub: "증조할아버지", chon: 3 },
    { row: 2, col: 4, label: "조", sub: "할아버지", chon: 2 },
    { row: 3, col: 4, label: "부", sub: "아버지", chon: 1 },
    { row: 4, col: 4, label: "나", chon: null, me: true },
    { row: 5, col: 4, label: "자녀", chon: 1 },
    { row: 6, col: 4, label: "손", chon: 2 },

    // col1 : 대고모 갈래
    { row: 2, col: 1, label: "대고모", sub: "고모할머니", chon: 4 },
    { row: 3, col: 1, label: "내종숙", chon: 5 },
    { row: 4, col: 1, label: "내재종형제", sub: "고종형제", chon: 6 },
    { row: 5, col: 1, label: "내재종질", chon: 7 },
    { row: 6, col: 1, label: "내삼종손", chon: 8 },

    // col2 : 고모 갈래
    { row: 3, col: 2, label: "고모", chon: 3 },
    { row: 4, col: 2, label: "내종형제", sub: "사촌", chon: 4 },
    { row: 5, col: 2, label: "내종질", sub: "사촌조카", chon: 5 },
    { row: 6, col: 2, label: "내재종손", chon: 6 },

    // col3 : 자매 갈래
    { row: 4, col: 3, label: "자매", chon: 2 },
    { row: 5, col: 3, label: "생질", sub: "조카", chon: 3 },
    { row: 6, col: 3, label: "이손", chon: 4 },

    // col5 : 형제 갈래
    { row: 4, col: 5, label: "형제", chon: 2 },
    { row: 5, col: 5, label: "질", sub: "조카", chon: 3 },
    { row: 6, col: 5, label: "종손", chon: 4 },

    // col6 : 백숙부 갈래
    { row: 3, col: 6, label: "백숙부", sub: "큰·작은아버지", chon: 3 },
    { row: 4, col: 6, label: "종형제", sub: "사촌", chon: 4 },
    { row: 5, col: 6, label: "종질", sub: "사촌조카", chon: 5 },
    { row: 6, col: 6, label: "재종손", chon: 6 },

    // col7 : 종조 갈래
    { row: 2, col: 7, label: "종조", sub: "큰할아버지", chon: 4 },
    { row: 3, col: 7, label: "종백숙부", sub: "당숙", chon: 5 },
    { row: 4, col: 7, label: "재종형제", chon: 6 },
    { row: 5, col: 7, label: "재종질", chon: 7 },
    { row: 6, col: 7, label: "삼종손", chon: 8 },
  ],
};

export const OEGA = {
  title: "외가(外家) 가족 호칭·촌수",
  cols: 7,
  nodes: [
    // 중앙 직계 (col4)
    { row: 1, col: 4, label: "외증조", sub: "외증조할아버지", chon: 3 },
    { row: 2, col: 4, label: "외조", sub: "외할아버지", chon: 2 },
    { row: 3, col: 4, label: "모", sub: "어머니", chon: 1 },
    { row: 4, col: 4, label: "나", chon: null, me: true },

    // col1 : 존이모 갈래
    { row: 2, col: 1, label: "존이모", chon: 4 },
    { row: 3, col: 1, label: "이종숙", chon: 5 },
    { row: 4, col: 1, label: "외내재종형제", chon: 6 },
    { row: 5, col: 1, label: "외내재종질", chon: 7 },
    { row: 6, col: 1, label: "외내삼종손", chon: 8 },

    // col2 : 이모 갈래
    { row: 3, col: 2, label: "이모", chon: 3 },
    { row: 4, col: 2, label: "이종형제", sub: "사촌", chon: 4 },
    { row: 5, col: 2, label: "이종질", sub: "사촌조카", chon: 5 },
    { row: 6, col: 2, label: "이재종손", chon: 6 },

    // col5 : 외숙 갈래
    { row: 3, col: 5, label: "외숙", sub: "외삼촌", chon: 3 },
    { row: 4, col: 5, label: "외종형제", sub: "사촌", chon: 4 },
    { row: 5, col: 5, label: "외종질", sub: "사촌조카", chon: 5 },
    { row: 6, col: 5, label: "외재종손", chon: 6 },

    // col6 : 외종조 갈래
    { row: 2, col: 6, label: "외종조", chon: 4 },
    { row: 3, col: 6, label: "외종숙", sub: "외당숙", chon: 5 },
    { row: 4, col: 6, label: "외재종형제", chon: 6 },
    { row: 5, col: 6, label: "외재종질", chon: 7 },
    { row: 6, col: 6, label: "외삼종손", chon: 8 },
  ],
};

export const KINSHIP = [CHINGA, OEGA];
