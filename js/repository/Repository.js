/* js/repository/Repository.js — Sprint AI-126B Repository Foundation.

   Abstract Repository interface. Every concrete Repository (currently
   only SupabaseRepository.js; a future LocalRepository.js could target
   sessionStorage/PersistenceAdapter instead) must implement every method
   below. This is the ONLY contract a Runtime is ever meant to depend on
   once a future Runtime Integration phase wires one in — no Runtime
   currently references this file (Sprint AI-126B is Repository Layer +
   Authentication only, zero Runtime/UI change, per its own Scope). */
window.AHS = window.AHS || {};

(function () {
  "use strict";

  function notImplemented(method) {
    throw new Error("Repository." + method + "() not implemented — use a concrete Repository (e.g. AHS.SupabaseRepository) via AHS.RepositoryFactory.create()");
  }

  AHS.Repository = function Repository() {};
  AHS.Repository.prototype.connect = function () { notImplemented("connect"); };
  AHS.Repository.prototype.login = function (/* email, password */) { notImplemented("login"); };
  AHS.Repository.prototype.logout = function () { notImplemented("logout"); };
  AHS.Repository.prototype.getSession = function () { notImplemented("getSession"); };
  AHS.Repository.prototype.read = function (/* table, query */) { notImplemented("read"); };
  /* readAll(table, query) — 2026-12-30：雲端一次最多回 1000 列，依 id 逐頁讀到沒有為止。
     query 不可自帶 order／limit，有 select 時要包含 id。任一頁失敗就回傳該錯誤，
     不回傳不完整的清單。 */
  var PAGE_SIZE = 1000;
  AHS.Repository.prototype.readAll = function (table, query) {
    var self = this;
    var rows = [];
    function next(lastId) {
      var q = (query ? query + "&" : "") + "order=id.asc&limit=" + PAGE_SIZE + (lastId ? "&id=gt." + lastId : "");
      return self.read(table, q).then(function (result) {
        if (result.error || !Array.isArray(result.data)) { return result; }
        rows = rows.concat(result.data);
        if (result.data.length < PAGE_SIZE) { return { data: rows, error: null }; }
        return next(result.data[result.data.length - 1].id);
      });
    }
    return next(null);
  };
  AHS.Repository.prototype.insert = function (/* table, row */) { notImplemented("insert"); };
  AHS.Repository.prototype.update = function (/* table, query, patch */) { notImplemented("update"); };
  AHS.Repository.prototype.delete = function (/* table, query */) { notImplemented("delete"); };
})();
