import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/userscript/entry-prefix.js", import.meta.url), "utf8");
const start = source.indexOf('const GUEST_NETWORK_REPLY_RE =');
const end = source.indexOf('const GUEST_LOGIN_GUARD_PROMPTED_KEY', start);
if (start < 0 || end < 0) throw new Error("找不到免登录公开内容模块");
const moduleSource = source.slice(start, end);

if (!moduleSource.includes("GUEST_NETWORK_REPLY_RE") ||
    !moduleSource.includes("(?:wbi\\/)?") ||
    !moduleSource.includes("(?:main|reply)")) {
  throw new Error("评论接口匹配范围不完整：需要带 WBI/普通 main 和 reply");
}
if (!moduleSource.includes('credentials: "omit"')) throw new Error("评论请求没有使用 credentials omit");
if (!moduleSource.includes('x-bili-device-req-json')) throw new Error("展开回复没有清理 x-bili-device-req-json");
if (!moduleSource.includes("__BILIKIT_GUEST_COMMENT_STATS__")) throw new Error("缺少公开评论诊断接口");
if (!moduleSource.includes('key: "comments"') || !moduleSource.includes("default: false")) {
  throw new Error("免登录评论开关必须存在且默认关闭");
}
for (const forbidden of [
  "GUEST_NETWORK_PLAYURL_RE",
  "guestNetworkIsPreviewPlayurl",
  "guestNetworkRewritePlayurl",
  "qualityEnabled",
  "playurlRequests",
  "playurlRewrites",
  "wbiWaits",
  "__BILIKIT_GUEST_PLAYURL_STATS__",
  'key: "quality"',
  'params.qn = "80"',
  'params.try_look = "1"',
  'params.fnval = "4048"'
]) {
  if (moduleSource.includes(forbidden)) throw new Error(`免登录公开内容模块不应残留播放清晰度改写：${forbidden}`);
}
for (const forbidden of ["DedeUserID", "login_mid", "mockUserInfoResult", "__playinfo__"]) {
  if (moduleSource.includes(forbidden)) throw new Error(`免登录公开内容模块不应伪造登录态或播放器状态：${forbidden}`);
}
console.log("免登录公开内容测试通过：仅保留默认关闭的公开评论兼容处理，播放清晰度改写已移除。");
