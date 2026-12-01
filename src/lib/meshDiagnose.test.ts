// P1「连接体检」的**可机判**那几条 —— 纯函数级（`src/lib/meshDiagnose.ts`）＋ 面板接线级。
//
// 覆盖（任务要求的 ≥5 个场景，逐个钉"原因 ＋ 下一步"）：
//   ① 全好：结论 ok，所有项都有话说；
//   ② 发现层关：结论 bad，且"下一步"明确指向开启开关；
//   ③ 端口不一致：精确到端口号（复用 J9 的同一句话 `portMismatchNotice`）；
//   ④ 对端不服务当前空间：用 `serves_reason` 说清 why（⛔ 不许只写"连不上"）；
//   ⑤ 钥匙变了：结论 warn，下一步指向「重新配对」；
//   ⑥ 读不到（旧构建/Web/命令失败）：结论 unknown，⛔ 不许当"没问题"；
//   ⑦ 复制诊断包：脱敏（⛔ 不含设备号/地址/设备名/公钥），但含短标识/端口/原因码；
//   ⑧ 面板真的挂上了入口与对话框（文本级接线判据，与 `syncPanelMesh.wiring.test.ts` 同一手法）。
//
// ⚠️ 本文件只测纯函数 ＋ 源码接线（不渲染组件）：组件级 DOM 判据要真平台/真读数，
//    这一片的价值在"结论对不对、说没说下一步、诊断包会不会泄漏" ⇒ 纯函数就能钉死。
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import type { LanStatus, MeshRoundReport, MeshWatermarks, NearbyPeer } from "./platform/commands";
import { clusterDiagnose, type DiagnoseItem } from "./meshDiagnose";
import {
  LEVEL_LABEL,
  diagnoseMesh,
  levelCountText,
  meshDiagnosticText,
  portOfBind,
  type SyncHistoryRow,
} from "./meshDiagnose";

/** 内部设备号：⛔ 诊断包**绝不许**出现它（脱敏判据的探针）。 */
const DEVICE_ID = "dev-0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
/** 设备名：⛔ 同样不许进诊断包（它可能带个人信息）。 */
const DEVICE_NAME = "AMD-书房";
/** 对端地址：⛔ 不许进诊断包（排障也不需要把内网地址发给别人）。 */
const PEER_ADDR = "192.168.43.9";
/** 公钥原文：⛔ 不写进诊断包（它不是秘密，但诊断包没必要带）。 */
const PUBKEY = "ab".repeat(32);

function okPeer(over: Partial<NearbyPeer> = {}): NearbyPeer {
  return {
    device_id: DEVICE_ID,
    device_name: DEVICE_NAME,
    short_id: "2QS2T",
    addr: PEER_ADDR,
    announced_port: 8788,
    spaces: ["space-x"],
    serves_current: true,
    serves_reason: "ok",
    invitable: true,
    pubkey: PUBKEY,
    key_changed: false,
    key_reason: "ok",
    ...over,
  };
}

/** 一份"全好"的 `lan_status`；按需覆盖整块 `mesh` 或 `nearby`。 */
function okStatus(over: Partial<LanStatus> = {}): LanStatus {
  return {
    enabled: true,
    peers: 1,
    kind: "lan",
    line: "同步地址：直连（同一网络） ｜ 附近发现 1 台",
    mesh: {
      enabled: true,
      bind: "0.0.0.0:8788",
      tokenSet: true,
      window: "0.0.0.0:8788",
      served: ["space-x"],
      paired: [],
      note: "网格开着",
      reach: "能被别人拉到 —— 报出去的是枚举到的 http://192.168.43.9:8788",
      announced: "http://192.168.43.9:8788",
    },
    nearby: [okPeer()],
    ...over,
  };
}

const item = (s: ReturnType<typeof diagnoseMesh>, key: string) =>
  s.items.find((i) => i.key === key);

/** 每个场景都跑一遍的通用不变量：每项四个字段都有话说、键唯一、级别只用四档。 */
function expectWellFormed(s: ReturnType<typeof diagnoseMesh>) {
  expect(s.items.length).toBeGreaterThan(0);
  const keys = s.items.map((i) => i.key);
  expect(new Set(keys).size, `体检项的键必须唯一，实得 ${JSON.stringify(keys)}`).toBe(keys.length);
  for (const i of s.items) {
    expect(["ok", "warn", "bad", "unknown"], `级别不认识：${i.level}`).toContain(i.level);
    expect(i.title.trim().length, `「${i.key}」缺标题`).toBeGreaterThan(0);
    expect(i.reason.trim().length, `「${i.key}」缺原因（用户要知道为什么）`).toBeGreaterThan(0);
    expect(i.next.trim().length, `「${i.key}」缺下一步（用户要知道怎么办）`).toBeGreaterThan(0);
  }
  expect(s.counts.ok + s.counts.warn + s.counts.bad + s.counts.unknown).toBe(s.items.length);
  expect(levelCountText(s.counts)).toContain("未读到");
}

describe("体检纯函数 · 场景① 全好", () => {
  it("结论 ok；发现层/窗口/附近/端口/逐台都给出结论，且都有下一步", () => {
    const s = diagnoseMesh(okStatus(), null, { at: 1_700_000_000_000 });
    expectWellFormed(s);
    expect(s.overall, s.headline).toBe("ok");
    expect(s.counts).toEqual({ ok: 8, warn: 0, bad: 0, unknown: 0 });
    expect(s.headline).toContain("没有发现问题");
    for (const key of [
      "discovery",
      "window",
      "nearby",
      "port",
      "peer-1-serves",
      "peer-1-key",
      "peer-1-identity",
      "peer-1-short-id",
    ]) {
      expect(item(s, key), `少了一项：${key}`).toBeTruthy();
      expect(item(s, key)!.level, `「${key}」本该是 ok`).toBe("ok");
    }
    // 显示主体（设备名）只给界面；标题本身不带设备名（脱敏安全）。
    expect(item(s, "peer-1-serves")!.subject).toBe(DEVICE_NAME);
    expect(item(s, "peer-1-serves")!.title).not.toContain(DEVICE_NAME);
    // 窗口那项写的是真端口（来自 mesh.bind，⛔ 不写死）。
    expect(item(s, "window")!.reason).toContain(":8788");
  });
});

describe("体检纯函数 · 场景② 发现层关", () => {
  it("结论 bad；发现层那条说清后果，下一步指向「开启局域网同步」", () => {
    // 用户把「局域网同步」关掉时的形状：发现层关 ＋ 网格那一档也关（`mesh_set_config("", null)` 清掉绑定）。
    const off = okStatus().mesh;
    const s = diagnoseMesh(
      okStatus({
        enabled: false,
        peers: 0,
        nearby: [],
        kind: "",
        mesh: { ...off, enabled: false, bind: null, window: null, announced: null },
      }),
      null,
      { at: 1 },
    );
    expectWellFormed(s);
    expect(s.overall).toBe("bad");
    const d = item(s, "discovery")!;
    expect(d.level).toBe("bad");
    expect(d.reason).toContain("发现层关着");
    expect(d.reason).toContain("局域网同步不会发生");
    expect(d.next).toContain("开启局域网同步");
    // 附近设备：发现层关着 ⇒ 读不到（⛔ 不是"0 台"这个结论）
    const n = item(s, "nearby")!;
    expect(n.level).toBe("unknown");
    expect(n.reason, "⛔ 不许把「发现层关」写成「网段里没人」").toContain("不成立");
    // 窗口也没起来 ⇒ unknown（不是 bad：先修发现层那一条）
    expect(item(s, "window")!.level).toBe("unknown");
  });
});

describe("体检纯函数 · 场景③ 端口不一致", () => {
  it("精确到两端的端口号，下一步指向「高级」里改一致", () => {
    const s = diagnoseMesh(okStatus({ nearby: [okPeer({ announced_port: 47999 })] }), null, { at: 1 });
    expectWellFormed(s);
    const p = item(s, "port-1")!;
    expect(p.level).toBe("warn");
    expect(p.reason).toContain("端口不一致");
    expect(p.reason).toContain("本机 :8788");
    expect(p.reason).toContain("对方 :47999");
    expect(p.next).toContain("「高级」");
    expect(p.next).toContain("端口");
    // 两边一致时不许摆"不一致"（把结论说反比不说更坏）
    const same = diagnoseMesh(okStatus(), null, { at: 1 });
    expect(same.items.some((i) => i.title.includes("不一致"))).toBe(false);
  });

  it("对端没报端口 ⇒ unknown（说「没法比对」，⛔ 不拿本机端口替它凑）", () => {
    const s = diagnoseMesh(okStatus({ nearby: [okPeer({ announced_port: null })] }), null, { at: 1 });
    expectWellFormed(s);
    const p = item(s, "port")!;
    expect(p.level).toBe("unknown");
    expect(p.reason).toContain("没法比对");
  });
});

describe("体检纯函数 · 场景④ 对端不服务当前空间（用原因码说清 why）", () => {
  const cases: Array<{ code: string; level: string; why: string; next: string }> = [
    { code: "peer_not_serving", level: "warn", why: "没报", next: "升级" },
    { code: "mismatch", level: "warn", why: "对不上", next: "同一个空间" },
    { code: "no_secret", level: "warn", why: "配对暗号", next: "配对" },
    { code: "space_deleted", level: "warn", why: "已删", next: "放回来" },
    // 不认识的原因码 ⇒ unknown（没有结论；⛔ 不替它编一个原因）
    { code: "future_code", level: "unknown", why: "不认识", next: "诊断包" },
  ];
  for (const c of cases) {
    it(`serves_reason=${c.code} ⇒ ${c.level}，原因含「${c.why}」，下一步含「${c.next}」`, () => {
      const s = diagnoseMesh(
        okStatus({ nearby: [okPeer({ serves_current: false, serves_reason: c.code })] }),
        null,
        { at: 1 },
      );
      expectWellFormed(s);
      const it0 = item(s, "peer-1-serves")!;
      expect(it0.level).toBe(c.level);
      expect(it0.reason).toContain(c.why);
      expect(it0.next).toContain(c.next);
    });
  }
});

describe("体检纯函数 · 场景⑤ 钥匙变了", () => {
  it("结论 warn；原因说清「与本机记录不一致」，下一步指向「重新配对」", () => {
    const s = diagnoseMesh(
      okStatus({ nearby: [okPeer({ key_changed: true, key_reason: "ok" })] }),
      null,
      { at: 1 },
    );
    expectWellFormed(s);
    expect(s.overall).toBe("warn");
    const k = item(s, "peer-1-key")!;
    expect(k.level).toBe("warn");
    expect(k.title).toContain("钥匙变了");
    expect(k.reason).toContain("不一致");
    expect(k.next).toContain("重新配对");
  });
});

describe("体检纯函数 · 补充：本轮网格读数（可选输入）", () => {
  const report = (over: Partial<MeshRoundReport> = {}): MeshRoundReport => ({
    enabled: true,
    note: "网格：拉了 1 台对端",
    candidates: 1,
    applied: 0,
    peers: [
      { peer: DEVICE_ID, fetched: 0, applied: 0, cursor: 0, superseded: 0, awaiting: 0, error: null },
    ],
    window: "0.0.0.0:8788",
    ...over,
  });

  it("网格没跑 ⇒ unknown；有台没拉动 ⇒ warn，原因里点出台数", () => {
    const off = diagnoseMesh(okStatus(), report({ enabled: false, note: "网格这一档没开" }), { at: 1 });
    expectWellFormed(off);
    expect(item(off, "round")!.level).toBe("unknown");
    expect(item(off, "round")!.next).toContain("立即同步");

    const bad = diagnoseMesh(
      okStatus(),
      report({
        peers: [
          { peer: DEVICE_ID, fetched: 0, applied: 0, cursor: 0, superseded: 0, awaiting: 0, error: "连不上" },
        ],
      }),
      { at: 1 },
    );
    expectWellFormed(bad);
    expect(item(bad, "round")!.level).toBe("warn");
    expect(item(bad, "round")!.reason).toContain("1 台没拉动");
  });

  it("后端原文里的 Markdown 标记不进诊断包（诊断包是纯文本）", () => {
    const s = diagnoseMesh(
      okStatus(),
      // `round_note` 的 Rust 原文带 `**…**`（如「**同名个人空间**」）⇒ 诊断包里要剥掉标记。
      report({ note: "网格：拉了 1 台对端，其中 1 台把**同名个人空间**并进来了" }),
      { at: 1 },
    );
    const text = meshDiagnosticText(s);
    expect(text).not.toContain("**");
    expect(text).toContain("同名个人空间");
  });
});

describe("体检纯函数 · 场景⑥ 读不到（unknown，不许假装正常）", () => {  it("整份读数读不到 ⇒ 只有一条 unknown，且说清怎么办", () => {
    const s = diagnoseMesh(null, null, { at: 1 });
    expect(s.overall).toBe("unknown");
    expect(s.items).toHaveLength(1);
    expect(s.items[0].level).toBe("unknown");
    expect(s.items[0].reason).toContain("没读到");
    expect(s.items[0].next).toContain("重新读取");
    expect(meshDiagnosticText(s)).toContain("连接体检");
  });

  it("对端没报短标识 / 没报身份 / 钥匙读不到 ⇒ 各自 unknown，而不是「没问题」", () => {
    const s = diagnoseMesh(
      okStatus({
        nearby: [
          okPeer({
            short_id: "",
            pubkey: "",
            key_changed: null,
            key_reason: "peer_no_key",
            announced_port: null,
          }),
        ],
      }),
      null,
      { at: 1 },
    );
    expectWellFormed(s);
    expect(s.overall).toBe("unknown");
    expect(item(s, "peer-1-short-id")!.level).toBe("unknown");
    expect(item(s, "peer-1-short-id")!.reason).toContain("短标识");
    expect(item(s, "peer-1-identity")!.level).toBe("unknown");
    expect(item(s, "peer-1-identity")!.reason).toContain("没有公钥");
    const k = item(s, "peer-1-key")!;
    expect(k.level).toBe("unknown");
    expect(k.reason).toContain("没法核对钥匙");
    // ⛔ 读不到不许被算成"没变"（那是一个结论，而这里没有结论）
    expect(k.title).not.toContain("没变");
  });
});

describe("体检纯函数 · 场景⑦ 诊断包脱敏", () => {
  it("含短标识/端口/原因码；⛔ 不含设备号/地址/设备名/公钥", () => {
    const s = diagnoseMesh(okStatus(), null, { at: 1_700_000_000_000 });
    const text = meshDiagnosticText(s);
    expect(text).toContain("连接体检");
    expect(text).toContain(`短标识=2QS2T`);
    expect(text).toContain(":8788");
    expect(text).toContain("原因码 ok");
    expect(text, `⛔ 诊断包泄漏了设备号：${DEVICE_ID}`).not.toContain(DEVICE_ID);
    expect(text, `⛔ 诊断包泄漏了设备名：${DEVICE_NAME}`).not.toContain(DEVICE_NAME);
    expect(text, `⛔ 诊断包泄漏了地址：${PEER_ADDR}`).not.toContain(PEER_ADDR);
    expect(text, "⛔ 诊断包泄漏了公钥").not.toContain(PUBKEY);
    // 每个非 ok 项都要把"下一步"写进诊断包（支持人员需要它）；ok 项不写（不用处理，占行）。
    for (const i of s.items.filter((x) => x.level !== "ok")) {
      expect(text).toContain(`下一步：${i.next}`);
    }
  });
});

describe("体检纯函数 · 小工具", () => {
  it("portOfBind 只认 地址:端口 的最后一段，拆不出来就 null（⛔ 不猜默认端口）", () => {
    expect(portOfBind("0.0.0.0:8788")).toBe(8788);
    expect(portOfBind("[::]:47999")).toBe(47999);
    expect(portOfBind(" 127.0.0.1:1 ")).toBe(1);
    expect(portOfBind("")).toBeNull();
    expect(portOfBind(null)).toBeNull();
    expect(portOfBind(undefined)).toBeNull();
    expect(portOfBind("0.0.0.0")).toBeNull();
    expect(portOfBind("0.0.0.0:0")).toBeNull();
    expect(portOfBind("0.0.0.0:65536")).toBeNull();
    expect(portOfBind("0.0.0.0:abc")).toBeNull();
  });

  it("LEVEL_LABEL 四档都有人话（未知档写「未读到」，⛔ 不写「正常」）", () => {
    expect(LEVEL_LABEL.ok).toBe("好");
    expect(LEVEL_LABEL.warn).toBe("注意");
    expect(LEVEL_LABEL.bad).toBe("问题");
    expect(LEVEL_LABEL.unknown).toBe("未读到");
  });
});

describe("面板接线 · 连接体检（文本级，与 syncPanelMesh.wiring.test.ts 同一手法）", () => {
  const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
  const panel = read("src/components/SyncPanel.tsx");
  const dialog = read("src/components/MeshDiagnoseDialog.tsx");

  it("入口在「局域网同步」状态卡里：有 testid、有开关、挂上了对话框", () => {
    expect(panel, "面板里没有体检入口 ⇒ 用户找不到这一屏").toContain('data-testid="mesh-diagnose-entry"');
    expect(panel, "入口按钮没有 testid ⇒ 判据/验收点不到它").toContain('data-testid="mesh-diagnose-open"');
    expect(panel, "没有挂对话框 ⇒ 点开是空的").toContain("<MeshDiagnoseDialog");
    // 开关：点入口要真的把 open 置真（⛔ 只挂一个没有 onClick 的按钮 ✗）
    expect(panel).toContain("setMeshDiagnoseOpen(true)");
    // 重新读取只重读 lan_status（⛔ 不许在体检里新开第二条同步路）
    expect(panel).toContain("const reloadLanForDiagnose = async () => {");
    expect(panel).toContain("await api.lanStatus(activeId)");
  });

  it("对话框只摆纯函数的结论（⛔ 组件里不自己判档）＋ 真的提供三个动作", () => {
    expect(dialog).toContain("diagnoseMesh(");
    expect(dialog).toContain("meshDiagnosticText(");
    // ⭐ 后端原文（`round.note`）按行内 Markdown 写 ⇒ 渲染边界必须过 `inlineMd`（⛔ 不许裸渲染 ✗）
    expect(dialog, "原因那一项没过 inlineMd ⇒ 屏上会出现字面 **").toContain("inlineMd(it.reason)");
    expect(dialog).toContain('data-testid="mesh-diagnose-reload"');
    expect(dialog).toContain('data-testid="mesh-diagnose-copy"');
    expect(dialog).toContain('data-testid="mesh-diagnose-close"');
    // 关闭/返回栈：浮层必须登记（否则安卓返回键会直接退出应用 —— check-overlay-registry 的来由）
    expect(dialog).toContain('useOverlayLayer("mesh-diagnose"');
    // ⛔ 可见代码里不许出现内部标识（剥注释后再判：文件头用注释解释这条纪律是允许的）
    const code = dialog
      .replace(/\/\/[^\n]*/g, "")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
    for (const id of ["device_id", "space_id", "ws_id", "pair_secret"]) {
      expect(code, `⛔ 对话框可见代码里出现内部标识 ${id}`).not.toContain(id);
    }
    // ⛔ 自己写的 JSX 文案不许用 Markdown 粗体（会在界面上原样显示星号）
    const bold = code.match(/\*\*[^*\n]{1,40}\*\*/g);
    expect(bold, `JSX 文本里出现了 Markdown 粗体：${bold?.[0]}`).toBeNull();
  });
});

// ⭐ §13.6 O2：诊断包升级 —— 当前空间水位矩阵（哪一台不同步、差多少、为什么）。
describe("体检纯函数 · §13.6 O2 水位矩阵", () => {
  function wm(over: Partial<MeshWatermarks> = {}): MeshWatermarks {
    return {
      spaceName: "研发空间",
      localMaxSeq: 120,
      peers: [
        { index: 1, cursor: 120, online: true, lastOkAgoMs: 12_000 },
        { index: 2, cursor: 100, online: false, lastOkAgoMs: 3_600_000 },
      ],
      onlineCount: 1,
      offlineCount: 1,
      unknownCount: 0,
      note: "读数来自本机记录",
      ...over,
    };
  }

  it("离线且落后 ⇒ warn，原因写清差多少、最近成功多久", () => {
    const s = diagnoseMesh(okStatus(), null, { watermarks: wm() });
    expectWellFormed(s);
    const it2 = item(s, "watermark-2")!;
    expect(it2.level).toBe("warn");
    expect(it2.reason).toContain("落后 20");
    expect(it2.reason).toContain("离线");
    expect(it2.reason).toContain("1 小时前");
    expect(s.overall).toBe("warn");
  });

  it("在线但没拉齐 ⇒ warn；已拉齐 ⇒ ok", () => {
    const s = diagnoseMesh(okStatus(), null, {
      watermarks: wm({
        peers: [
          { index: 1, cursor: 120, online: true, lastOkAgoMs: 1000 },
          { index: 2, cursor: 119, online: true, lastOkAgoMs: 2000 },
        ],
        onlineCount: 2,
        offlineCount: 0,
      }),
    });
    expect(item(s, "watermark-1")!.level).toBe("ok");
    expect(item(s, "watermark-2")!.level).toBe("warn");
    expect(item(s, "watermark-2")!.title).toContain("在线但没拉齐");
    expect(item(s, "watermark-2")!.reason).toContain("落后 1");
  });

  it("没有成功记录 ⇒ unknown（⛔ 不写成已齐）", () => {
    const s = diagnoseMesh(okStatus(), null, {
      watermarks: wm({
        peers: [{ index: 1, cursor: 0, online: null, lastOkAgoMs: null }],
        onlineCount: 0,
        offlineCount: 0,
        unknownCount: 1,
      }),
    });
    expect(item(s, "watermark-1")!.level).toBe("unknown");
    expect(item(s, "watermark-1")!.reason).toContain("还没有成功记录");
  });

  it("不传水位 ⇒ 一项都不添（旧构建/读不到，⛔ 不装成已齐）", () => {
    const s = diagnoseMesh(okStatus(), null, { at: 1 });
    expect(s.watermarks).toBeNull();
    expect(s.items.some((i) => i.key.startsWith("watermark"))).toBe(false);
    expect(meshDiagnosticText(s)).not.toContain("水位矩阵");
  });

  it("诊断包含矩阵且脱敏：有对端序号/落后，⛔ 无空间名/设备名/设备号/地址", () => {
    const s = diagnoseMesh(okStatus(), null, { watermarks: wm() });
    const text = meshDiagnosticText(s);
    expect(text).toContain("水位矩阵");
    expect(text).toContain("对端[2]");
    expect(text).toContain("落后=20");
    expect(text).not.toContain("研发空间");
    expect(text).not.toContain(DEVICE_ID);
    expect(text).not.toContain(DEVICE_NAME);
    expect(text).not.toContain(PEER_ADDR);
  });
});

// ⭐ §13.6 O2 接线：面板把 `mesh_watermarks` 传给对话框，对话框再交给纯函数（⛔ 组件里不自判）。
describe("接线 · O2 水位矩阵", () => {
  it("SyncPanel 传入 watermarks；对话框把它交给 diagnoseMesh", () => {
    const panel = readFileSync(resolve("src/components/SyncPanel.tsx"), "utf8");
    const dialog = readFileSync(resolve("src/components/MeshDiagnoseDialog.tsx"), "utf8");
    expect(panel).toContain("watermarks={watermarks}");
    expect(panel).toContain("history={history}");
    expect(dialog).toContain("{ watermarks, history }");
    expect(dialog).toContain("diagnoseMesh(status, round, { watermarks, history })");
  });
});

// ⭐ §13.6 O2 第二刀：最近 N 轮（最近发生了什么、失败原文）。
describe("体检纯函数 · §13.6 O2 最近同步轮次", () => {
  const AT = 1_700_000_000_000;
  function rows(): SyncHistoryRow[] {
    return [
      {
        at: AT - 60_000,
        ok: false,
        pushed: 0,
        pulled: 0,
        message: "**拉不动**：401",
        items: [{}, {}],
      },
      { at: AT - 300_000, ok: true, pushed: 2, pulled: 3, message: "", items: [{}] },
    ];
  }

  it("最近一轮失败 ⇒ 总结与逐轮都是 warn，原因带后端原文（去掉 Markdown 粗体标记）", () => {
    const s = diagnoseMesh(okStatus(), null, { at: AT, history: rows() });
    expectWellFormed(s);
    const sum = item(s, "history")!;
    expect(sum.level).toBe("warn");
    expect(sum.reason).toContain("成功 1 · 失败 1");
    const r1 = item(s, "history-1")!;
    expect(r1.level).toBe("warn");
    expect(r1.title).toContain("失败");
    expect(r1.reason).toContain("拉不动：401");
    expect(r1.reason).not.toContain("**");
    expect(item(s, "history-2")!.level).toBe("ok");
  });

  it("全部成功 ⇒ history 项是 ok", () => {
    const s = diagnoseMesh(okStatus(), null, {
      at: AT,
      history: [{ at: AT - 1000, ok: true, pushed: 1, pulled: 1, message: "", items: [] }],
    });
    expect(item(s, "history")!.level).toBe("ok");
    expect(s.overall).toBe("ok");
  });

  it("不传历史 ⇒ 一项都不添（读不到 ≠ 没有失败）", () => {
    const s = diagnoseMesh(okStatus(), null, { at: AT });
    expect(s.history).toBeNull();
    expect(s.items.some((i) => i.key === "history" || i.key.startsWith("history-"))).toBe(false);
    expect(meshDiagnosticText(s)).not.toContain("最近同步轮次");
  });

  it("诊断包含最近轮次且脱敏：有轮次/拉取/推送，⛔ 无空间名/条目标题/设备号", () => {
    const withTitle = rows().map((r) => ({
      ...r,
      // 模拟后端行里可能带的敏感字段：摘要函数只取白名单字段，它们不该出现。
      ws_name: "研发空间",
      items: [{ title: "机密页标题" }],
    })) as unknown as SyncHistoryRow[];
    const s = diagnoseMesh(okStatus(), null, { at: AT, history: withTitle });
    const text = meshDiagnosticText(s);
    expect(text).toContain("最近同步轮次");
    expect(text).toContain("第 1 轮");
    expect(text).toContain("拉取=0 · 推送=0");
    expect(text).toContain("失败");
    expect(text).not.toContain("研发空间");
    expect(text).not.toContain("机密页标题");
    expect(text).not.toContain(DEVICE_ID);
    expect(text).not.toContain(PEER_ADDR);
  });
});

// ⭐ §13.6 **O1 接线**（owner 2026-11-18 拍：只进「连接体检」的复制诊断包，主界面一个像素不动）。
// 钉三件事：① 图必须与体检用**同一份**读数（⛔ 组件里另算）；② 包里说得出**哪条边断了**；
// ③ 包里仍然脱敏，且**不跟 O2 那两段撞标题**（否则 `not.toContain("水位矩阵")` 那类判据会假红）。
describe("体检纯函数 · §13.6 O1 同步图（只进复制诊断包）", () => {
  const AT = 1_700_000_000_000;

  function wm(): MeshWatermarks {
    return {
      spaceName: "研发空间",
      localMaxSeq: 120,
      peers: [
        { index: 1, cursor: 120, online: true, lastOkAgoMs: 12_000 },
        { index: 2, cursor: 100, online: true, lastOkAgoMs: 60_000 },
        { index: 3, cursor: 120, online: false, lastOkAgoMs: 3_600_000 },
      ],
      onlineCount: 2,
      offlineCount: 1,
      unknownCount: 0,
      note: "读数来自本机记录",
    };
  }

  /** 后端行的**完整**形状（含 `ws_name` / `items[].title` 这类不该进包的字段）。 */
  function rows(): SyncHistoryRow[] {
    return [
      {
        ws_id: "ws-secret-1",
        ws_name: "研发空间",
        at: AT - 60_000,
        ok: false,
        pushed: 0,
        pulled: 0,
        message: "**拉不动**：连接超时",
        items: [{ title: "机密页标题" }],
      },
    ] as unknown as SyncHistoryRow[];
  }

  it("图与体检同一份读数：3 台里 1 台断，包里写得出是哪条边", () => {
    const s = diagnoseMesh(okStatus(), null, { at: AT, watermarks: wm(), history: rows() });
    // 纯函数结果本身（⛔ 不是组件里第二份实现）
    expect(s.graph.edges).toHaveLength(3);
    expect(s.graph.counts).toEqual({ ok: 1, behind: 1, down: 1, unknown: 0 });
    expect(s.graph.at).toBe(AT);
    const text = meshDiagnosticText(s);
    expect(text).toContain("多设备同步图");
    expect(text).toContain("断 1");
    expect(text).toContain("对端 3：down");
    expect(text).toContain("对端 2：behind");
    expect(text).toContain("落后 20");
    expect(text).toContain("各空间轮次");
    // 后端原文照写（owner 拍③），但 `**` 要剥掉（诊断包是纯文本）
    expect(text).toContain("拉不动：连接超时");
    expect(text).not.toContain("**");
  });

  it("包里仍然脱敏：⛔ 无空间名/空间号/设备号/设备名/条目标题", () => {
    const s = diagnoseMesh(okStatus(), null, { at: AT, watermarks: wm(), history: rows() });
    const text = meshDiagnosticText(s);
    expect(text).not.toContain("研发空间");
    expect(text).not.toContain("ws-secret-1");
    expect(text).not.toContain("机密页标题");
    expect(text, `⛔ 泄漏设备号：${DEVICE_ID}`).not.toContain(DEVICE_ID);
    expect(text, `⛔ 泄漏设备名：${DEVICE_NAME}`).not.toContain(DEVICE_NAME);
    expect(text, `⛔ 泄漏地址：${PEER_ADDR}`).not.toContain(PEER_ADDR);
  });

  it("两支都没读到 ⇒ 图照样出现在包里，但写「读不到」而⛔ 不写 0 台、也⛔ 不跟 O2 两段撞标题", () => {
    const s = diagnoseMesh(okStatus(), null, { at: AT });
    expect(s.graph.readable).toEqual({ watermarks: false, history: false });
    const text = meshDiagnosticText(s);
    expect(text).toContain("多设备同步图");
    expect(text).toContain("这一次读不到");
    expect(text).not.toContain("水位矩阵");
    expect(text).not.toContain("最近同步轮次");
  });

  it("界面读数整支读不到时（status=null）图也按「没读到」记 —— ⛔ 不拿过期读数装成现在", () => {
    const s = diagnoseMesh(null, null, { at: AT, watermarks: wm(), history: rows() });
    expect(s.graph.readable).toEqual({ watermarks: false, history: false });
    expect(s.graph.edges).toHaveLength(0);
  });

  it("接线：对话框不另算图（只调 diagnoseMesh ＋ meshDiagnosticText），面板照旧传两支读数", () => {
    const dialog = readFileSync(resolve(process.cwd(), "src/components/MeshDiagnoseDialog.tsx"), "utf8");
    expect(dialog, "⛔ 对话框里另算了一份图 ⇒ 会出现两份真相源").not.toContain("meshSyncGraph(");
    expect(dialog).toContain("diagnoseMesh(status, round, { watermarks, history })");
    expect(dialog).toContain("meshDiagnosticText(diag)");
  });
});

describe("⭐ 2026-12-01 面板去噪：同标题合并成簇", () => {
  const item = (key: string, title: string, level: DiagnoseItem["level"], subject?: string, next = "点「立即同步」"): DiagnoseItem => ({
    key,
    title,
    level,
    subject,
    reason: `${subject ?? ""}${key} 的原因`,
    next,
  });

  it("同标题合并成一簇，顺序按首次出现", () => {
    const cs = clusterDiagnose([
      item("a", "这一台还没有成功记录", "unknown", "对端 2"),
      item("b", "这一台还没有成功记录", "unknown", "对端 3"),
      item("c", "局域网发现", "ok"),
    ]);
    expect(cs.map((c) => c.title)).toEqual(["这一台还没有成功记录", "局域网发现"]);
    expect(cs[0].items).toHaveLength(2);
    // subject 全不同 ⇒ 簇上不给（由成员行各自显示），防止把"对端 2"错当成整簇的名字
    expect(cs[0].subject).toBeUndefined();
    expect(cs[2 - 1].items).toHaveLength(1);
  });

  it("簇的级别取成员里最严重的一档", () => {
    const cs = clusterDiagnose([
      item("a", "这一台还没有成功记录", "ok", "对端 2"),
      item("b", "这一台还没有成功记录", "warn", "对端 3"),
      item("c", "这一台还没有成功记录", "unknown", "对端 4"),
    ]);
    expect(cs).toHaveLength(1);
    expect(cs[0].level).toBe("warn");
  });

  it("合并只发生在同标题之间；成员的 next 全相同才在簇上印一次", () => {
    const same = clusterDiagnose([
      item("a", "同一件事", "warn", undefined, "做 X"),
      item("b", "同一件事", "warn", undefined, "做 X"),
    ]);
    expect(same[0].next).toBe("做 X");
    const diff = clusterDiagnose([
      item("a", "同一件事", "warn", undefined, "做 X"),
      item("b", "同一件事", "warn", undefined, "做 Y"),
    ]);
    expect(diff[0].next).toBeUndefined();
  });
});
