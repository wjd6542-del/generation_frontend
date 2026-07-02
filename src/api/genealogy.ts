// @ts-nocheck
import api from "@/api/api";

export const genealogyApi = {
  // person
  personList: (body) => api.post("/person/list", body).then((r) => r.data),
  personGet: (id) => api.post("/person/get", { id }).then((r) => r.data),
  personSave: (body) => api.post("/person/save", body).then((r) => r.data),
  personDelete: (id) => api.post("/person/delete", { id }).then((r) => r.data),
  personRemoveBranch: (id) => api.post("/person/removeBranch", { id }).then((r) => r.data),
  // marriage
  marriageListByMember: (member_id) => api.post("/marriage/listByMember", { member_id }).then((r) => r.data),
  marriageSave: (body) => api.post("/marriage/save", body).then((r) => r.data),
  marriageDelete: (id) => api.post("/marriage/delete", { id }).then((r) => r.data),
  // tree
  fullTree: (clan_id = 1) => api.post("/tree/full", { clan_id }).then((r) => r.data),
  subtree: (personId, up = 2, down = 2) => api.post("/tree/subtree", { personId, up, down }).then((r) => r.data),
  treeChildren: (personId) => api.post("/tree/children", { personId }).then((r) => r.data),
  // clan (종중)
  clanGet: (id = 1) => api.post("/clan/get", { id }).then((r) => r.data),
  clanSave: (body) => api.post("/clan/save", body).then((r) => r.data),
  // branch (파)
  branchList: (clan_id = 1) => api.post("/branch/list", { clan_id }).then((r) => r.data),
  branchSave: (body) => api.post("/branch/save", body).then((r) => r.data),
  branchDelete: (id) => api.post("/branch/delete", { id }).then((r) => r.data),
};
