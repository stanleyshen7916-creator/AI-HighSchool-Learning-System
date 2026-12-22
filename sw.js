/* sw.js — 網站檔案快取（2026-12-22，Stanley 同意放寬 fetch 禁令，僅限本檔）。

   目的：每頁有幾十到上百個小檔，GitHub Pages 快取只有 10 分鐘。
   做法：開頁面（HTML）一律先問網路；GitHub Pages 每次部署會讓全站檔案的
   Last-Modified 一致更新，用它當版本號。版本沒變，其餘檔案直接用本機快取；
   版本一變就整批丟掉重抓，避免新舊腳本混用。沒有網路時用快取的頁面。
   只處理同網域的 GET；Supabase 等其他網域完全不經手。

   要停用：把本檔內容換成只執行 self.registration.unregister() 的版本再部署。 */
"use strict";
var PREFIX = "ahs-site-";

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (event) { event.waitUntil(self.clients.claim()); });

function currentName() {
  return caches.keys().then(function (names) {
    return names.filter(function (n) { return n.indexOf(PREFIX) === 0; })[0] || null;
  });
}

/* 切到指定版本：刪掉其他版本，回傳該版本的 cache */
function useVersion(stamp) {
  var name = PREFIX + stamp;
  return caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n.indexOf(PREFIX) === 0 && n !== name; })
      .map(function (n) { return caches.delete(n); }));
  }).then(function () { return caches.open(name); });
}

function page(request) {
  return fetch(request.url, { cache: "no-cache", credentials: "same-origin" }).then(function (response) {
    var stamp = response.headers.get("last-modified");
    if (!response.ok || !stamp) { return response; }
    var copy = response.clone();
    return useVersion(stamp).then(function (cache) { return cache.put(request.url, copy); })
      .then(function () { return response; }, function () { return response; });
  }, function (error) {
    return caches.match(request.url, { ignoreSearch: true }).then(function (hit) {
      if (hit) { return hit; }
      throw error;
    });
  });
}

function asset(request) {
  return currentName().then(function (name) {
    if (!name) { return fetch(request); }
    return caches.open(name).then(function (cache) {
      return cache.match(request).then(function (hit) {
        if (hit) { return hit; }
        return fetch(request.url, { cache: "no-cache", credentials: "same-origin" }).then(function (response) {
          if (response.ok) { cache.put(request, response.clone()).catch(function () {}); }
          return response;
        });
      });
    });
  });
}

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) { return; }
  if (new URL(request.url).origin !== self.location.origin) { return; }
  event.respondWith(request.mode === "navigate" ? page(request) : asset(request));
});
