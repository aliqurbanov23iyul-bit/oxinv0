import { PaymentAdmin } from "../payments/admin.js?v=broker1";
import { b as React, a9 as Activity, a7 as ArrowRight, ax as Bell, a4 as CalendarDays, C as ChartCandlestick, A as ChartNoAxesCombined, au as CheckCheck, K as ChevronDown, _ as ChevronLeft, Z as ChevronRight, aX as ChevronsUpDown, aK as Clock, aS as CloudOff, Q as Download, F as Files, aL as Globe, H as Headset, ai as History, ay as KeyRound, y as Languages, L as LayoutDashboard, M as Megaphone, aU as Menu, ab as Monitor, aV as Moon, aT as PanelLeft, x as PanelsTopLeft, aa as Radio, az as RefreshCw, J as SearchX, I as Search, z as Settings2, S as ShieldCheck, aW as Sun, a8 as UserPlus, U as Users, W as Wallet, X, af as Globe2 } from "./vendor-6f7zx9Bj.js";
import { u as useLocation, a as useNavigate, H as HashRouter, c as ReactDOM } from "./react-core-3aRltbF2.js";
import { R as ResponsiveContainer, C as ComposedChart, a as CartesianGrid, X as XAxis, Y as YAxis, T as Tooltip, A as Area, L as Line, P as PieChart, b as Pie, c as Cell } from "./charts-BLF_g75n.js";
const { useEffect, useState, useRef, createContext, useContext } = React;
const menu = [
  [
    "\u0130cmal|Overview",
    "dashboard:\u0130dar\u0259 paneli|Dashboard",
    "analytics:Analitika|Analytics",
    "reports:Hesabatlar|Reports"
  ],
  [
    "\u0130stifad\u0259\xE7il\u0259r|User management",
    "users:B\xFCt\xFCn istifad\u0259\xE7il\u0259r|All users",
    "profiles:Profill\u0259r|User profiles",
    "restrictions:M\u0259hdudiyy\u0259tl\u0259r|Account restrictions",
    "verification:T\u0259sdiq sor\u011Fular\u0131|Verification requests",
    "sessions:Aktiv sessiyalar|Active sessions"
  ],
  [
    "Maliyy\u0259|Finance",
    "finance:Maliyy\u0259 icmal\u0131|Financial overview",
    "balances:Müştəri balansları|Customer balances",
    "methods:\xD6d\u0259ni\u015F \xFCsullar\u0131|Payment methods",
    "deposits:Depozit sor\u011Fular\u0131|Deposit requests",
    "withdrawals:\xC7\u0131xar\u0131\u015F sor\u011Fular\u0131|Withdrawal requests",
    "transactions:\u018Fm\u0259liyyat tarix\xE7\u0259si|Transaction history",
    "reconciliation:\xDCzl\u0259\u015Fdirm\u0259|Reconciliation"
  ],
  [
    "Terminal",
    "broker:Broker API|Broker API",
    "assets:Demo aktivl\u0259r|Demo assets",
    "charts:Qrafik parametrl\u0259ri|Chart parameters",
    "accounts:Demo hesablar|Demo accounts",
    "activity:Demo f\u0259aliyy\u0259ti|Demo activity",
    "sources:M\u0259lumat m\u0259nb\u0259l\u0259ri|Data sources"
  ],
  [
    "Marketinq|Marketing",
    "campaigns:Kampaniyalar|Campaigns",
    "promotions:T\u0259klifl\u0259r|Promotions",
    "announcements:Elanlar|Announcements",
    "notifications:Bildiri\u015F m\u0259rk\u0259zi|Notification center",
    "emails:E-po\xE7t \u015Fablonlar\u0131|Email templates"
  ],
  [
    "M\u0259zmun|Content",
    "homepage:Ana s\u0259hif\u0259|Homepage",
    "categories:Kateqoriyalar|Categories",
    "pages:S\u0259hif\u0259l\u0259r|Pages",
    "lessons:T\u0259dris materiallar\u0131|Educational content",
    "faq:Tez-tez veril\u0259n suallar|FAQ",
    "banners:Bannerl\u0259r|Banners",
    "media:Media kitabxanas\u0131|Media library",
    "seo:SEO",
    "footer:Alt menyu|Footer"
  ],
  [
    "Dill\u0259r|Languages",
    "languages:Dil siyah\u0131s\u0131|Languages",
    "translations:T\u0259rc\xFCm\u0259l\u0259r|Translations",
    "missing:\xC7at\u0131\u015Fmayan t\u0259rc\xFCm\u0259l\u0259r|Missing translations",
    "import:L\xFC\u011F\u0259t ixrac\u0131|Export dictionaries"
  ],
  [
    "D\u0259st\u0259k|Support",
    "chat:Canl\u0131 s\xF6hb\u0259t|Live chat",
    "tickets:M\xFCraci\u0259tl\u0259r|Tickets",
    "operators:Operatorlar|Operators",
    "replies:Haz\u0131r cavablar|Saved replies",
    "history:S\xF6hb\u0259t tarix\xE7\u0259si|Conversation history"
  ],
  [
    "T\u0259hl\xFCk\u0259sizlik|Security",
    "admins:\u0130nzibat\xE7\u0131lar|Administrators",
    "roles:Rollar v\u0259 icaz\u0259l\u0259r|Roles and permissions",
    "twofactor:\u0130kim\u0259rh\u0259l\u0259li do\u011Frulama|Two-factor authentication",
    "logins:Giri\u015F tarix\xE7\u0259si|Login history",
    "audit:Sor\u011Fu tarix\xE7\u0259si|Request history",
    "alerts:T\u0259hl\xFCk\u0259sizlik siqnallar\u0131|Security alerts"
  ],
  [
    "Sistem|System",
    "settings:\xDCmumi ayarlar|General settings",
    "branding:Brend|Branding",
    "integrations:\u0130nteqrasiyalar|Integrations",
    "telegram:Telegram Bot",
    "mail:E-po\xE7t ayarlar\u0131|Email settings",
    "flags:Funksiyalar|Feature flags",
    "maintenance:Texniki xidm\u0259t|Maintenance mode",
    "api:API statusu|API status",
    "database:Veril\u0259nl\u0259r bazas\u0131|Database status",
    "errors:X\u0259ta jurnal\u0131|Error logs",
    "backup:Ehtiyat n\xFCsx\u0259l\u0259r|Backup status"
  ]
];
const icons = [
  LayoutDashboard,
  Users,
  Wallet,
  ChartCandlestick,
  Megaphone,
  PanelsTopLeft,
  Languages,
  Headset,
  ShieldCheck,
  Settings2
];
const overview = [LayoutDashboard, ChartNoAxesCombined, Files];
const groups = menu.map(([title, ...links], group) => ({
  title,
  links: links.map((link) => {
    const [id, label2] = link.split(":");
    return { id, label: label2, group };
  })
}));
const routes = groups.flatMap((g) => g.links);
const label = (id) => routes.find((r) => r.id === id)?.label ?? id;
const AppContext = createContext(null);
const useApp = () => useContext(AppContext);
function Dialog({
  title,
  close,
  children,
  drawer = false,
  wide = false
}) {
  const { t } = useApp(), ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    const first = el.querySelector("[data-focus]");
    first?.focus();
    return () => el.close();
  }, []);
  return /* @__PURE__ */ React.createElement(
    "dialog",
    {
      "aria-label": t(title),
      ref,
      onCancel: (e) => {
        e.preventDefault();
        close();
      },
      onClick: (e) => {
        if (e.target === ref.current) close();
      },
      className: (drawer ? "drawer " : "") + (wide ? "wide" : "")
    },
    /* @__PURE__ */ React.createElement(
      "div",
      {
        className: "dialogBody"
      },
      /* @__PURE__ */ React.createElement("div", { className: "between stickyHead" }, /* @__PURE__ */ React.createElement("h2", null, t(title)), /* @__PURE__ */ React.createElement("button", { type: "button", "aria-label": t("Ba\u011Fla|Close"), onClick: close }, /* @__PURE__ */ React.createElement(X, null))),
      /* @__PURE__ */ React.createElement("div", { className: "pad stack" }, children)
    )
  );
}
function Avatar({ name }) {
  return /* @__PURE__ */ React.createElement("span", { className: "avatar a" + name.charCodeAt(0) % 5 }, name.split(" ").slice(0, 2).map((x) => x[0]).join(""));
}
function Empty() {
  const { t } = useApp();
  return /* @__PURE__ */ React.createElement("div", { className: "empty" }, /* @__PURE__ */ React.createElement(SearchX, null), t("N\u0259tic\u0259 tap\u0131lmad\u0131|No results found"));
}
function SearchBox({
  q,
  set,
  hint = "Axtar\u2026|Search\u2026"
}) {
  const { t } = useApp();
  return /* @__PURE__ */ React.createElement("label", { className: "search" }, /* @__PURE__ */ React.createElement(Search, null), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-focus": "",
      type: "search",
      value: q,
      onChange: (e) => set(e.target.value),
      "aria-label": t(hint),
      placeholder: t(hint)
    }
  ));
}
function Shell({ initial }) {
  const { pathname, search } = useLocation(), navigate = useNavigate(), id = pathname.slice(1) || "dashboard", group = routes.find((r) => r.id === id)?.group ?? 0;
  const db = initial, [en, E] = useState(false), [light, L] = useState(false), [small, S] = useState(false), [mobile, M] = useState(false), [expanded, G] = useState(group), [pop, P] = useState(""), [q, Q] = useState(""), [roleID, R] = useState("1");
  const role = { name: "Admin" }, can = () => true;
  const t = (s = "") => {
    const v = s.split("|");
    return v.length === 2 ? v[en ? 1 : 0] : s;
  };
  const go = (s) => {
    P("");
    M(false);
    navigate("/" + s);
  };
  useEffect(() => {
    G(group);
    window.scrollTo(0, 0);
    M(false);
    P("");
  }, [group, id, search]);
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "az";
    document.documentElement.dataset.theme = light ? "light" : "dark";
    document.title = t(label(id)) + " \xB7 OXINVO";
  }, [light, en, id]);
  useEffect(() => {
    function hot(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        Q("");
        P("search");
      }
      if (e.key === "Escape") M(false);
    }
    window.addEventListener("keydown", hot);
    return () => window.removeEventListener("keydown", hot);
  }, []);
  useEffect(() => {
    if (!small && expanded > 0)
      document.querySelector(mobile ? "dialog nav .sub" : "nav .sub")?.scrollIntoView({ block: "nearest" });
  }, [expanded, small, mobile]);
  const link = (dest, idx) => {
    const Icon = overview[idx];
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: dest,
        title: t(label(dest)),
        className: id === dest ? "selected" : "",
        disabled: unavailable.has(dest),
        onClick: () => go(dest)
      },
      Icon && /* @__PURE__ */ React.createElement(Icon, null),
      /* @__PURE__ */ React.createElement("span", null, t(label(dest))),
      unavailable.has(dest) && /* @__PURE__ */ React.createElement("small", null, t("Plan|Planned"))
    );
  };
  const side = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "logoRow" }, /* @__PURE__ */ React.createElement("button", { onClick: () => go("dashboard"), "aria-label": "OXINVO" }, /* @__PURE__ */ React.createElement("span", { className: "logo" }), /* @__PURE__ */ React.createElement("img", { className: "mark", src: "/admin-v1/mark.svg", alt: "" })), /* @__PURE__ */ React.createElement("small", null, "ADMIN"), /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "mobileOnly ml-auto",
      onClick: () => M(false),
      "aria-label": t("Ba\u011Fla|Close")
    },
    /* @__PURE__ */ React.createElement(X, null)
  )), /* @__PURE__ */ React.createElement("nav", { "aria-label": t("\u018Fsas menyu|Main menu") }, groups.map(({ title, links }, i) => {
    const Icon = icons[i];
    if (!can("read", i)) return null;
    return /* @__PURE__ */ React.createElement("div", { key: title }, [0, 1, 8].includes(i) && /* @__PURE__ */ React.createElement("h4", null, t(
      i === 0 ? "\u0130cmal|Overview" : i === 1 ? "\u0130dar\u0259etm\u0259|Management" : "Konfiqurasiya|Configuration"
    )), i === 0 ? links.map((r, j) => link(r.id, j)) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
      "button",
      {
        className: group === i && small ? "selected" : group === i ? "current" : "",
        "aria-expanded": expanded === i && !small,
        title: t(title),
        onClick: () => {
          if (small) S(false);
          G(expanded === i && !small ? -1 : i);
        }
      },
      /* @__PURE__ */ React.createElement(Icon, null),
      /* @__PURE__ */ React.createElement("span", null, t(title)),
      /* @__PURE__ */ React.createElement(ChevronRight, { className: expanded === i ? "rot" : "" })
    ), expanded === i && /* @__PURE__ */ React.createElement("div", { className: "sub" }, links.filter((r) => r.id !== "telegram" || roleID === "1").map((r) => link(r.id, -1)))));
  })), /* @__PURE__ */ React.createElement("div", { className: "bottom" }, roleID === "1" && /* @__PURE__ */ React.createElement(
    "button",
    {
      title: "Telegram Bot",
      onClick: () => go("telegram"),
      className: id === "telegram" ? "selected" : ""
    },
    /* @__PURE__ */ React.createElement("img", { src: "/admin-v1/icons/telegram.svg", alt: "" }),
    /* @__PURE__ */ React.createElement("span", null, "Telegram Bot"),
    /* @__PURE__ */ React.createElement(ArrowRight, null)
  ), /* @__PURE__ */ React.createElement("button", { title: t(label("api")), onClick: () => go("api") }, /* @__PURE__ */ React.createElement(Activity, null), /* @__PURE__ */ React.createElement("span", null, t("Sistem statusu|System status")), /* @__PURE__ */ React.createElement("i", { className: "dot" }))));
  const results = [
    ...routes.filter(
      (r) => !unavailable.has(r.id) && can("read", r.group) && (r.id !== "telegram" || roleID === "1")
    ).map((r) => [r.id, r.label, groups[r.group].title]),
    ...can("read", 1) ? db.users.map((u) => [
      "users?user=" + u.id,
      u.name,
      u.id + " \xB7 " + u.username
    ]) : []
  ].filter((r) => r.join(" ").toLowerCase().includes(q.toLowerCase()));
  return /* @__PURE__ */ React.createElement(
    AppContext.Provider,
    {
      value: { t, en, id, role, db, go, can }
    },
    /* @__PURE__ */ React.createElement("div", { className: "shell " + (small ? "mini" : "") }, /* @__PURE__ */ React.createElement("aside", null, side), mobile && /* @__PURE__ */ React.createElement(Mobile, { close: () => M(false) }, side), /* @__PURE__ */ React.createElement("div", { className: "main" }, /* @__PURE__ */ React.createElement("header", null, /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "desktopOnly",
        "aria-label": t("Menyunu y\u0131\u011F|Collapse sidebar"),
        onClick: () => S(!small)
      },
      /* @__PURE__ */ React.createElement(PanelLeft, null)
    ), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "mobileOnly",
        "aria-label": t("Menyu|Menu"),
        onClick: () => {
          S(false);
          M(true);
        }
      },
      /* @__PURE__ */ React.createElement(Menu, null)
    ), /* @__PURE__ */ React.createElement("div", { className: "crumb row" }, /* @__PURE__ */ React.createElement("span", { className: "muted" }, t(groups[group].title)), /* @__PURE__ */ React.createElement(ChevronRight, null), id === "telegram" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { onClick: () => go("integrations") }, t(label("integrations"))), /* @__PURE__ */ React.createElement(ChevronRight, null)), t(label(id))), /* @__PURE__ */ React.createElement(
      "img",
      {
        src: "/admin-v1/mark.svg",
        className: "mobileOnly mobileMark",
        alt: "OXINVO"
      }
    ), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "command",
        "aria-label": t("Axtar|Search"),
        onClick: () => {
          Q("");
          P("search");
        }
      },
      /* @__PURE__ */ React.createElement(Search, null),
      /* @__PURE__ */ React.createElement("span", null, t("Axtar\u0131\u015F\u2026|Search\u2026")),
      /* @__PURE__ */ React.createElement("kbd", null, "Ctrl K")
    ), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "locale",
        onClick: () => E(!en),
        "aria-label": "AZ / EN"
      },
      /* @__PURE__ */ React.createElement(Globe2, null),
      en ? "EN" : "AZ",
      /* @__PURE__ */ React.createElement(ChevronDown, null)
    ), /* @__PURE__ */ React.createElement("button", { "aria-label": t("M\xF6vzu|Theme"), onClick: () => L(!light) }, light ? /* @__PURE__ */ React.createElement(Moon, null) : /* @__PURE__ */ React.createElement(Sun, null)), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "bell",
        "aria-label": t("Bildiri\u015Fl\u0259r|Notifications"),
        onClick: () => go("verification")
      },
      /* @__PURE__ */ React.createElement(Bell, null),
      Number(db.stats.waiting) > 0 && /* @__PURE__ */ React.createElement("i", null)
    ), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "profile",
        "aria-label": t("Profil|Profile"),
        onClick: () => P("profile")
      },
      /* @__PURE__ */ React.createElement(Avatar, { name: "admin" }),
      /* @__PURE__ */ React.createElement("span", null, "admin", /* @__PURE__ */ React.createElement("small", null, role.name)),
      /* @__PURE__ */ React.createElement(ChevronsUpDown, null)
    )), /* @__PURE__ */ React.createElement("main", { key: id + search }, /* @__PURE__ */ React.createElement("div", { className: "pageTitle between wrap" }, /* @__PURE__ */ React.createElement("div", { className: "row wrap" }, /* @__PURE__ */ React.createElement("h1", null, t(label(id))), /* @__PURE__ */ React.createElement("span", { className: "demo" }, /* @__PURE__ */ React.createElement("i", null), t("Admin"))), /* @__PURE__ */ React.createElement("div", { id: "actions", className: "row wrap" })), /* @__PURE__ */ React.createElement(Workspace, null)))),
    pop === "search" && /* @__PURE__ */ React.createElement(Dialog, { title: "Axtar\u0131\u015F|Search", close: () => P("") }, /* @__PURE__ */ React.createElement(
      "div",
      {
        onKeyDown: (e) => {
          if (e.key === "Enter" && e.target instanceof HTMLInputElement && results.length)
            go(results[0][0]);
        }
      },
      /* @__PURE__ */ React.createElement(
        SearchBox,
        {
          q,
          set: Q,
          hint: "S\u0259hif\u0259 v\u0259 ya son hesab|Page or recent account"
        }
      )
    ), /* @__PURE__ */ React.createElement("div", { className: "stack tight" }, results.slice(0, 18).map(([url, name, hint]) => /* @__PURE__ */ React.createElement("button", { key: url, className: "between", onClick: () => go(url) }, t(name), /* @__PURE__ */ React.createElement("small", null, t(hint)))), !results.length && /* @__PURE__ */ React.createElement(Empty, null))),
    pop === "profile" && /* @__PURE__ */ React.createElement(Dialog, { title: "\u0130nzibat\xE7\u0131 profili|Admin profile", close: () => P("") }, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement(Avatar, { name: "admin" }), "admin \xB7 ", role.name), /* @__PURE__ */ React.createElement("button", { className: "outline", onClick: () => go("settings") }, t(label("settings"))), /* @__PURE__ */ React.createElement("button", { className: "outline danger", onClick: logout }, t("\xC7\u0131x\u0131\u015F|Sign out")))
  );
}
function Mobile({
  children,
  close
}) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return /* @__PURE__ */ React.createElement(
    "dialog",
    {
      className: "mobileNav",
      ref,
      onCancel: close,
      onClick: (e) => {
        if (e.target === ref.current) close();
      }
    },
    /* @__PURE__ */ React.createElement("aside", null, children)
  );
}
const colors = ["var(--green)", "#9780ff", "#5da4ff", "#f7b75c"];
const fmt = (n) => n.toLocaleString("en-US").replaceAll(",", " ");
const postAdmin = (action, extra = {}) => fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json", "X-OX": "1" }, body: JSON.stringify({ action, ...extra }) });
async function logout() {
  try {
    if ((await postAdmin("adminLogout")).ok) return location.replace("/admin");
  } catch {
  }
  alert("\xC7\u0131x\u0131\u015F al\u0131nmad\u0131 / Sign out failed");
}
function Workspace() {
  const { t, en, id, db, go } = useApp(), { stats } = db;
  const [days, setDays] = useState(7), [compare, setCompare] = useState(false);
  if (["broker", "balances", "methods", "transactions", "deposits", "withdrawals"].includes(id)) return React.createElement(PaymentAdmin, { id, en, go, Dialog });
  const captions = ["\xDCmumi istifad\u0259\xE7il\u0259r|Total users", "Son 24 saat|Last 24 hours", "A\xE7\u0131q sessiyal\u0131 hesablar|Signed-in accounts", "G\xF6zl\u0259y\u0259n m\xFCraci\u0259tl\u0259r|Pending requests"];
  const nums = ["members", "recent", "active", "waiting"].map((k) => Number(stats[k]));
  const shares = [Number(stats.googleOnly), Number(stats.emailOnly), Number(stats.both)];
  const methods = ["Google", "E-po\xE7t|Email", "H\u0259r ikisi|Both"];
  const exportStats = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + captions.map((label2, i) => t(label2) + "," + nums[i]).join("\r\n")], { type: "text/csv" }));
    a.download = "OXINVO.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
  };
  if (["users", "profiles", "verification"].includes(id)) return /* @__PURE__ */ React.createElement(Members, { pending: id === "verification" });
  if (id === "settings" || id === "admins") return /* @__PURE__ */ React.createElement("section", { className: "panel stack pad" }, /* @__PURE__ */ React.createElement("h2", null, "admin"), /* @__PURE__ */ React.createElement("p", null, t("\u015Eifr\u0259ni yenil\u0259m\u0259k \xFC\xE7\xFCn \xE7\u0131x\u0131\u015F et v\u0259 giri\u015F s\u0259hif\u0259sind\u0259 e-po\xE7tla t\u0259sdiqi se\xE7.|To reset your password, sign out and choose email verification.")), /* @__PURE__ */ React.createElement("button", { className: "outline", onClick: logout }, t("\xC7\u0131x\u0131\u015F|Sign out")));
  if (["assets", "charts", "sources", "accounts", "activity"].includes(id)) return /* @__PURE__ */ React.createElement(TerminalData, null);
  if (["finance", "sessions", "audit", "notifications"].includes(id)) return /* @__PURE__ */ React.createElement(ServerRecords, null);
  if (publicViews.has(id)) return /* @__PURE__ */ React.createElement(PublicData, null);
  if (!["dashboard", "analytics", "reports"].includes(id)) return /* @__PURE__ */ React.createElement(ServiceStatus, null);
  const series = db.daily.slice(-days).map((r, i) => ({ label: r.day.slice(5), current: Number(r.n), previous: Number(db.daily.at(i - 2 * days).n) }));
  return /* @__PURE__ */ React.createElement("div", { className: "stack dashboard" }, /* @__PURE__ */ React.createElement("div", { className: "between wrap" }, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement(CalendarDays, null), t("Bak\u0131 vaxt\u0131|Baku time"), " \xB7 ", db.time), /* @__PURE__ */ React.createElement("div", { className: "row wrap" }, /* @__PURE__ */ React.createElement("select", { style: { width: "auto" }, value: days, "aria-label": t("D\xF6vr|Period"), onChange: (e) => setDays(+e.target.value) }, [7, 14, 30].map((n) => /* @__PURE__ */ React.createElement("option", { key: n, value: n }, n, " ", t("g\xFCn|days")))), /* @__PURE__ */ React.createElement("button", { className: "outline", onClick: () => location.reload() }, /* @__PURE__ */ React.createElement(RefreshCw, null), t("Yenil\u0259|Refresh")), /* @__PURE__ */ React.createElement("button", { className: "primary", onClick: exportStats }, /* @__PURE__ */ React.createElement(Download, null), "CSV"))), /* @__PURE__ */ React.createElement("div", { className: "grid4" }, [Users, UserPlus, Activity, Radio].map((Icon, i) => /* @__PURE__ */ React.createElement("button", { key: i, className: "panel kpi", onClick: () => go(["users", "analytics", "sessions", "verification"][i]) }, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("span", { className: "tile", style: { color: colors[i] } }, /* @__PURE__ */ React.createElement(Icon, null)), t(captions[i])), /* @__PURE__ */ React.createElement("div", { className: "between" }, /* @__PURE__ */ React.createElement("strong", null, fmt(nums[i])), /* @__PURE__ */ React.createElement(ChevronRight, { className: "muted" }))))), /* @__PURE__ */ React.createElement("div", { className: "split" }, /* @__PURE__ */ React.createElement("section", { className: "panel pad chart" }, /* @__PURE__ */ React.createElement("div", { className: "between wrap" }, /* @__PURE__ */ React.createElement("h2", null, t("Qeydiyyat dinamikas\u0131|Registration growth")), /* @__PURE__ */ React.createElement(ChartNoAxesCombined, null)), /* @__PURE__ */ React.createElement("div", { className: "legend row wrap" }, /* @__PURE__ */ React.createElement("span", { className: "row metricSelect" }, /* @__PURE__ */ React.createElement("i", { className: "dot" }), t("Qeydiyyatlar|Registrations")), /* @__PURE__ */ React.createElement("button", { "aria-pressed": compare, onClick: () => setCompare(!compare) }, /* @__PURE__ */ React.createElement("i", { className: "dash" }), t("\u018Fvv\u0259lki d\xF6vr|Previous period"))), /* @__PURE__ */ React.createElement("div", { className: "plot" }, /* @__PURE__ */ React.createElement(ResponsiveContainer, { width: "100%", height: "100%" }, /* @__PURE__ */ React.createElement(
    ComposedChart,
    {
      data: series,
      margin: { top: 10, left: -15, right: 14, bottom: 0 }
    },
    /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement("linearGradient", { id: "main", x1: "0", y1: "0", x2: "0", y2: "1" }, /* @__PURE__ */ React.createElement("stop", { stopColor: "var(--green)", stopOpacity: ".29" }), /* @__PURE__ */ React.createElement(
      "stop",
      {
        offset: "1",
        stopColor: "var(--green)",
        stopOpacity: ".01"
      }
    ))),
    /* @__PURE__ */ React.createElement(
      CartesianGrid,
      {
        vertical: false,
        stroke: "var(--line)",
        strokeDasharray: "4 4"
      }
    ),
    /* @__PURE__ */ React.createElement(
      XAxis,
      {
        dataKey: "label",
        tickLine: false,
        axisLine: false,
        dy: 10,
        minTickGap: 27,
        tick: { fill: "var(--muted)", fontSize: 11 }
      }
    ),
    /* @__PURE__ */ React.createElement(
      YAxis,
      {
        allowDecimals: false,
        tickCount: 5,
        axisLine: false,
        tickLine: false,
        tick: { fill: "var(--muted)", fontSize: 11 }
      }
    ),
    /* @__PURE__ */ React.createElement(
      Tooltip,
      {
        cursor: {
          stroke: "var(--muted)",
          strokeDasharray: "4 4"
        },
        contentStyle: {
          background: "var(--panel)",
          border: "1px solid var(--line)",
          borderRadius: 9
        }
      }
    ),
    /* @__PURE__ */ React.createElement(
      Area,
      {
        dataKey: "current",
        name: t("Qeydiyyatlar|Registrations"),
        type: "linear",
        stroke: "var(--green)",
        strokeWidth: 2.6,
        fill: "url(#main)",
        dot: series.length === 1,
        isAnimationActive: false
      }
    ),
    compare && /* @__PURE__ */ React.createElement(
      Line,
      {
        dataKey: "previous",
        name: t("\u018Fvv\u0259lki d\xF6vr|Previous period"),
        stroke: "#9780ff",
        strokeWidth: 2,
        strokeDasharray: "5 5",
        type: "linear",
        dot: series.length === 1,
        isAnimationActive: false
      }
    )
  )))), /* @__PURE__ */ React.createElement("section", { className: "panel pad devices" }, /* @__PURE__ */ React.createElement("div", { className: "between" }, /* @__PURE__ */ React.createElement("h2", null, t("Giri\u015F \xFCsullar\u0131|Sign-in methods")), /* @__PURE__ */ React.createElement(KeyRound, null)), /* @__PURE__ */ React.createElement("div", { className: "ring" }, /* @__PURE__ */ React.createElement(PieChart, { width: 184, height: 184 }, /* @__PURE__ */ React.createElement(Pie, { data: shares.map((value) => ({ value })), dataKey: "value", cx: "50%", cy: "50%", innerRadius: 65, outerRadius: 82, startAngle: 90, endAngle: -270, paddingAngle: 3, cornerRadius: 4, stroke: "none", isAnimationActive: false }, shares.map((x, i) => /* @__PURE__ */ React.createElement(Cell, { key: i, fill: colors[i] })))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, nums[0]), /* @__PURE__ */ React.createElement("small", null, t("C\u0259mi|Total")))), shares.map((x, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "between line" }, /* @__PURE__ */ React.createElement("span", { className: "row" }, /* @__PURE__ */ React.createElement("i", { className: "dot", style: { background: colors[i] } }), t(methods[i])), /* @__PURE__ */ React.createElement("strong", null, x))))), /* @__PURE__ */ React.createElement(Members, { compact: true }));
}
function DemoAccess({ user }) {
  const h = React.createElement, {t,en} = useApp()
  const [info,setInfo]=useState({enabled:user.demoEnabled,availableCents:Number(user.demoCents)})
  const [open,setOpen]=useState(false),[value,setValue]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('')
  const attempt=useRef(null)
  const total = (info.availableCents/100).toLocaleString(en?'en-US':'az-AZ',{minimumFractionDigits:2,maximumFractionDigits:2})+' USD'
  async function change(mode){
    if(busy)return
    const cents=mode==='add'?Math.round(Number(value)*100):0
    if(mode==='add'&&(!Number.isSafeInteger(cents)||cents<100||cents>100000000))return
    const key=mode+':'+cents
    if(attempt.current?.key!==key)attempt.current={key,id:crypto.randomUUID()}
    setBusy(true)
    setError('')
    try{
      const response=await postAdmin('adminDemo',{number:String(user.number),mode,cents,requestId:attempt.current.id})
      if(response.status===401)return location.reload()
      if(!response.ok)throw Error()
      setInfo(await response.json())
      attempt.current=null
      setValue('')
      setOpen(false)
    }catch{
      setError(t('Təsdiq alınmadı. Eyni əməliyyatı yenidən sınayın.|No confirmation. Retry the same action.'))
    }finally{setBusy(false)}
  }
  const close=()=>{if(!busy)setOpen(false)}
  return h(React.Fragment,null,
    h("button",{className:"cb-open",type:"button",onClick:()=>setOpen(true),style:{display:"flex",gap:6,color:info.enabled?"#159662":"inherit"}},
      h(Wallet,{size:15}),t("Demo balansı|Demo balance")," · ",total," · ",info.enabled?t("Açıq|Enabled"):t("Bağlı|Disabled")),
    open&&h(Dialog,{title:"Demo balansı|Demo balance",close},
      h("div",null,h("strong",null,"@"+user.username)," · ID "+user.number),
      h("div",{className:"between"},h("strong",{style:{fontSize:23}},total),info.enabled?t("Açıq|Enabled"):t("Bağlı|Disabled")),
      h("p",null,t("Balans əlavə ediləndə virtual əməliyyat icazəsi açılır. Real vəsait dəyişmir.|Adding credit enables practice trading. Real funds are unaffected.")),
      h("form",{className:"stack",onSubmit:e=>{e.preventDefault();change('add')}},
        h("label",null,t("Əlavə ediləcək məbləğ (USD)|Amount to add (USD)"),
          h("input",{"data-focus":true,type:"number",required:true,min:1,max:1000000,step:"0.01",disabled:busy,value,onChange:e=>setValue(e.target.value),placeholder:"100.00",style:{display:"block",width:"100%",marginTop:8,padding:12,fontSize:18,border:"1px solid #83918b",borderRadius:10}})),
        h("button",{type:"submit",className:"outline",disabled:busy||!value},busy?"…":t("Demo balansı əlavə et|Add demo credit"))),
      (info.enabled||info.availableCents>0)&&h("button",{type:"button",className:"outline",disabled:busy,onClick:()=>change(info.enabled?'pause':'resume')},info.enabled?t("Əməliyyat icazəsini dayandır|Pause trading"):t("İcazəni bərpa et|Resume trading")),
      error&&h("p",{role:"alert"},error)))
}
function Members({ pending = false, compact = false }) {
  const { t, db, go, en } = useApp();
  const [q, Q] = useState(new URLSearchParams(location.hash.split("?")[1] || "").get("user") || ""), [page, P] = useState(0), [data, D] = useState(compact ? db : null), [rev, V] = useState(0), [err, E] = useState(false), [busy, B] = useState(false);
  useEffect(() => {
    if (compact) return;
    D(null);
    E(false);
    const abort = new AbortController();
    const tid = setTimeout(async () => {
      try {
        const r = await fetch("/api/auth?" + new URLSearchParams({ action: "admin", page: String(page), pending: pending ? "1" : "0", search: q.trim().replace(/^@/, "") }), { signal: abort.signal, cache: "no-store" });
        if ([401, 403].includes(r.status)) return location.reload();
        if (!r.ok) throw Error();
        D(await r.json());
      } catch {
        if (!abort.signal.aborted) E(true);
      }
    }, 220);
    return () => {
      clearTimeout(tid);
      abort.abort();
    };
  }, [q, page, rev]);
  async function review(number) {
    B(true);
    try {
      if (!(await postAdmin("review", { number: String(number) })).ok) throw Error();
      location.reload();
    } catch {
      B(false);
      E(true);
    }
  }
  return /* @__PURE__ */ React.createElement("section", { className: "panel pad stack" }, /* @__PURE__ */ React.createElement("div", { className: "between wrap" }, /* @__PURE__ */ React.createElement("h2", null, t(compact ? "Son hesablar|Latest accounts" : "Hesablar|Accounts")), /* @__PURE__ */ React.createElement("button", { className: "outline", onClick: () => go(compact || pending ? "users" : "verification") }, t(label(compact || pending ? "users" : "verification")), /* @__PURE__ */ React.createElement(ArrowRight, null))), !compact && /* @__PURE__ */ React.createElement(SearchBox, { q, set: (v) => {
    P(0);
    Q(v.slice(0, 60));
  }, hint: "Ad, istifad\u0259\xE7i ad\u0131 v\u0259 ya ID|Name, username or ID" }), pending && /* @__PURE__ */ React.createElement("p", null, t("Bax\u0131\u015F hesab\u0131 aktivl\u0259\u015Fdirmir.|Review does not activate an account.")), err ? /* @__PURE__ */ React.createElement("button", { className: "outline", onClick: () => V(rev + 1) }, t("Yenid\u0259n c\u0259hd et|Retry")) : !data ? /* @__PURE__ */ React.createElement("p", null, "\u2026") : !data.members.length ? /* @__PURE__ */ React.createElement(Empty, null) : /* @__PURE__ */ React.createElement("div", { style: { overflowX: "auto" } }, /* @__PURE__ */ React.createElement("table", { style: { minWidth: 640, width: "100%" } }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, ["ID", "\u0130stifad\u0259\xE7i|User", "Giri\u015F|Login", "Qeydiyyat|Registration", "M\xFCraci\u0259t|Request"].map((k) => /* @__PURE__ */ React.createElement("th", { key: k }, t(k))))), /* @__PURE__ */ React.createElement("tbody", null, data.members.slice(0, compact ? 5 : 20).map((u) => /* @__PURE__ */ React.createElement("tr", { key: u.number }, /* @__PURE__ */ React.createElement("td", null, u.number), /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("button", { onClick: () => go("profiles?user=" + u.number) }, /* @__PURE__ */ React.createElement(Avatar, { name: u.first || u.username }), [u.first, u.last].join(" ").trim() || u.username), /* @__PURE__ */ React.createElement("small", null, "@", u.username), !compact && React.createElement("button",{className:"cb-open",onClick:()=>go("balances?user="+u.number)},React.createElement(Wallet,null),t("Balansa bax|View balance")), !compact && !pending && React.createElement(DemoAccess,{user:u})), /* @__PURE__ */ React.createElement("td", null, [u.google ? "Google" : "", u.password ? t("E-po\xE7t|Email") : ""].filter(Boolean).join(" + ") || "\u2014"), /* @__PURE__ */ React.createElement("td", null, new Date(u.created).toLocaleDateString(en ? "en-GB" : "az-AZ", { timeZone: "Asia/Baku" })), /* @__PURE__ */ React.createElement("td", null, u.state === "pending" ? /* @__PURE__ */ React.createElement("button", { disabled: busy, className: "outline", onClick: () => review(u.number) }, t("Bax\u0131l\u0131b kimi qeyd et|Mark reviewed")) : u.state === "reviewed" ? t("Bax\u0131l\u0131b|Reviewed") : "\u2014")))))), !compact && /* @__PURE__ */ React.createElement("div", { className: "between" }, /* @__PURE__ */ React.createElement("button", { disabled: !page, onClick: () => P(page - 1) }, /* @__PURE__ */ React.createElement(ChevronLeft, null), t("\u018Fvv\u0259lki|Previous")), page + 1, /* @__PURE__ */ React.createElement("button", { disabled: !data?.more, onClick: () => P(page + 1) }, t("N\xF6vb\u0259ti|Next"), /* @__PURE__ */ React.createElement(ChevronRight, null))));
}
function mount(data) {
  data.users = data.members.map((u) => ({ id: u.number, name: [u.first, u.last].join(" ").trim() || u.username, username: u.username }));
  data.time = (/* @__PURE__ */ new Date()).toLocaleTimeString("az-AZ", { timeZone: "Asia/Baku" });
  ReactDOM.createRoot(document.getElementById("root")).render(/* @__PURE__ */ React.createElement(HashRouter, null, /* @__PURE__ */ React.createElement(Shell, { initial: data })));
}
function publishedMenus(OX) {
  const menus = [
    [OX.t("ui.trading"), "lab-demo-sm", OX.t("ui.discover.the.platform"), "platform", [
      [OX.t("ui.markets"), [OX.t("ui.forex"), "doviz"], [OX.t("ui.crypto"), "kripto"], [OX.t("ui.stocks"), "hisse"], [OX.t("ui.commodities"), "emtia"], [OX.t("ui.watchlist"), "takip"]],
      [OX.t("ui.platform"), [OX.t("ui.demo.terminal"), "terminal", OX.t("ui.10.000.virtual.units")], ["Fixed Time", "sure", OX.t("ui.duration.and.direction")], [OX.t("ui.platform.tour"), "platform"], [OX.t("ui.chart.tools"), "araclar"], [OX.t("ui.ready.made.strategies"), "stratejiler", OX.t("ui.planned.tools")]],
      [OX.t("ui.conditions.and.risk"), [OX.t("ui.trading.experience"), "deneyim"], ["Stop Loss / Take Profit", "seviyeler"], [OX.t("ui.negative.balance"), "bakiye"], [OX.t("ui.fund.insurance"), "sigorta"], [OX.t("ui.payment.methods"), "odemeler"], [OX.t("ui.risk.disclosure"), "risk"]]
    ]],
    [OX.t("ui.markets"), "market", OX.t("ui.explore.markets.289"), "piyasalar", [
      [OX.t("ui.currencies"), [OX.t("ui.forex"), "doviz", OX.t("ui.explore.currency.pairs")], [OX.t("ui.crypto"), "kripto", OX.t("ui.digital.assets")]],
      [OX.t("ui.other.assets"), [OX.t("ui.stocks"), "hisse", OX.t("ui.shares.in.companies")], [OX.t("ui.commodities"), "emtia", OX.t("ui.gold.and.other.goods")]],
      [OX.t("ui.tools"), [OX.t("ui.watchlist"), "takip"], [OX.t("ui.reading.charts"), "mumlar"]]
    ]],
    [OX.t("ui.learn.support"), "reader-sm", OX.t("ui.learn.together"), "egitim", [
      [OX.t("ui.getting.started"), [OX.t("ui.all.lessons"), "egitim"], [OX.t("ui.demo.guide"), "demo", OX.t("ui.explore.your.virtual.balance")], [OX.t("ui.key.concepts"), "kavramlar"], [OX.t("ui.reading.charts"), "mumlar", OX.t("ui.identify.the.body.and.wicks")], [OX.t("ui.chart.example"), "ornek"]],
      [OX.t("ui.practice"), [OX.t("ui.timeframes"), "zaman", OX.t("ui.combine.five.candles.into.one")], [OX.t("ui.practice.journal"), "gunluk"], [OX.t("ui.risk.exercise"), "alistirma"], [OX.t("ui.ready.made.strategies"), "stratejiler", OX.t("ui.planned.302")]],
      [OX.t("ui.help"), [OX.t("ui.frequently.asked.questions"), "sss", OX.t("ui.search.eight.questions")], [OX.t("ui.language.support"), "destek", OX.t("ui.planned.302")], [OX.t("ui.community"), "topluluk", OX.t("ui.planned.302")]]
    ]],
    [OX.t("ui.about"), "mentor-sm", "OXINVO", "hakkinda", [
      ["OXINVO", [OX.t("ui.about.us"), "hakkinda"], [OX.t("ui.community"), "topluluk"]],
      [OX.t("ui.future.plans"), [OX.t("ui.trading.experience"), "deneyim"], [OX.t("ui.payments"), "odemeler"]],
      [OX.t("ui.information"), [OX.t("ui.risk.disclosure"), "risk"], [OX.t("ui.platform.tour"), "platform"]]
    ]]
  ];
  const trade = menus[0][4];
  trade[1].splice(3, 1);
  trade[1].splice(1, 0, [OX.t("ui.platform.tour"), "platform"]);
  trade.unshift(trade.splice(1, 1)[0]);
  menus[1][4][0].splice(1, 0, [OX.t("ui.markets"), "piyasalar"]);
  menus[3][4][1].push(...["cuzdan", "aglar", "kartlar"].map((id) => [OX.titles[id], id]));
  menus.push([OX.t("ui.promotions"), "first-deposit-small", OX.t("ui.first.deposit.bonus"), "kampanyalar", [
    [OX.t("ui.announcements"), [OX.t("ui.all.promotions"), "kampanyalar", OX.t("ui.status.and.eligibility")]],
    [OX.t("ui.preview"), [OX.t("ui.first.deposit.bonus"), "kampanyalar#ilk-yatirim", OX.t("ui.coming.soon.not.yet.started")]],
    [OX.t("ui.information"), [OX.t("ui.risk.disclosure"), "risk"], [OX.t("ui.frequently.asked.questions"), "sss"]]
  ]]);
  return menus;
}
const unavailable = new Set("restrictions reconciliation announcements chat tickets operators replies history logins alerts flags maintenance errors backup".split(" "));
const publicViews = new Set("homepage categories pages lessons faq banners media seo footer languages translations missing import branding campaigns promotions".split(" "));
const categoriesAZ = { fx: "Valyuta|Currencies", crypto: "Kripto|Crypto", metal: "\u018Fmt\u0259\u0259|Commodities", equity: "S\u0259hml\u0259r|Stocks", index: "\u0130ndeksl\u0259r|Indices", otc: "OTC" };
const engineURL = "/engine.js";
let engineLoad;
function engineReady() {
  if (!engineLoad) engineLoad = new Promise((resolve, reject) => {
    const tag = document.createElement("script");
    tag.onload = () => resolve(true);
    tag.onerror = () => {
      engineLoad = null;
      reject(Error("engine"));
    };
    tag.src = engineURL;
    document.head.appendChild(tag);
  });
  return engineLoad;
}
function FetchView({ loader, children, watch = "" }) {
  const { t } = useApp();
  const [value, V] = useState(null), [err, E] = useState(false), [revision, R] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    V(null);
    E(false);
    Promise.resolve().then(() => loader(ctrl.signal)).then((v) => {
      if (!ctrl.signal.aborted) V(v);
    }).catch(() => {
      if (!ctrl.signal.aborted) E(true);
    });
    return () => ctrl.abort();
  }, [revision, watch]);
  if (err) return /* @__PURE__ */ React.createElement("section", { className: "panel empty", role: "alert" }, /* @__PURE__ */ React.createElement(CloudOff, null), /* @__PURE__ */ React.createElement("p", null, t("M\u0259lumat al\u0131nmad\u0131. Ba\u011Flant\u0131n\u0131 yoxlay\u0131n.|Could not load data. Check the connection.")), /* @__PURE__ */ React.createElement("button", { className: "outline", onClick: () => R(revision + 1) }, /* @__PURE__ */ React.createElement(RefreshCw, null), t("Yenid\u0259n s\u0131na|Try again")));
  if (!value) return /* @__PURE__ */ React.createElement("div", { className: "skeleton", role: "status" }, /* @__PURE__ */ React.createElement("div", null), /* @__PURE__ */ React.createElement("div", null), /* @__PURE__ */ React.createElement("div", null));
  return children(value);
}
function InfoTiles({ items }) {
  const { t } = useApp();
  return /* @__PURE__ */ React.createElement("div", { className: "infoTiles" }, items.map(([name, value, Icon]) => /* @__PURE__ */ React.createElement("div", { className: "panel", key: name }, /* @__PURE__ */ React.createElement("span", { className: "row muted" }, /* @__PURE__ */ React.createElement(Icon, null), t(name)), /* @__PURE__ */ React.createElement("strong", null, value))));
}
function Pager({ page, set, more }) {
  const { t } = useApp();
  return /* @__PURE__ */ React.createElement("div", { className: "between" }, /* @__PURE__ */ React.createElement("button", { className: "outline", disabled: !page, onClick: () => set(page - 1) }, /* @__PURE__ */ React.createElement(ChevronLeft, null), t("\u018Fvv\u0259lki|Previous")), /* @__PURE__ */ React.createElement("strong", null, page + 1), /* @__PURE__ */ React.createElement("button", { className: "outline", disabled: !more, onClick: () => set(page + 1) }, t("N\xF6vb\u0259ti|Next"), /* @__PURE__ */ React.createElement(ChevronRight, null)));
}
function Rows({ headers, rows, empty }) {
  const { t } = useApp();
  if (!rows.length) return /* @__PURE__ */ React.createElement("div", { className: "empty" }, /* @__PURE__ */ React.createElement(SearchX, null), empty || t("N\u0259tic\u0259 tap\u0131lmad\u0131|No results"));
  return /* @__PURE__ */ React.createElement("div", { className: "dataScroll" }, /* @__PURE__ */ React.createElement("table", { className: "resourceTable" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, headers.map((x) => /* @__PURE__ */ React.createElement("th", { key: x }, t(x))))), /* @__PURE__ */ React.createElement("tbody", null, rows.map((r, i) => /* @__PURE__ */ React.createElement("tr", { key: i }, r.map((cell, j) => /* @__PURE__ */ React.createElement("td", { key: j, "data-field": t(headers[j]) }, cell)))))));
}
function Explorer({ headers, items, note, empty }) {
  const { t } = useApp();
  const [q, Q] = useState(""), [page, P] = useState(0);
  const results = items.filter((item) => item.join(" ").toLowerCase().includes(q.toLowerCase().trim()));
  return /* @__PURE__ */ React.createElement("section", { className: "panel stack pad" }, /* @__PURE__ */ React.createElement("div", { className: "between wrap" }, /* @__PURE__ */ React.createElement(SearchBox, { q, set: (v) => {
    Q(v);
    P(0);
  } }), /* @__PURE__ */ React.createElement("span", { className: "muted" }, results.length, " / ", items.length)), note && /* @__PURE__ */ React.createElement("p", null, note), /* @__PURE__ */ React.createElement(Rows, { headers, rows: results.slice(page * 15, page * 15 + 15), empty }), results.length > 15 && /* @__PURE__ */ React.createElement(Pager, { page, set: P, more: (page + 1) * 15 < results.length }));
}
function AssetMark({ a }) {
  if (a.category === "fx") return /* @__PURE__ */ React.createElement("span", { className: "resourceFlags" }, a.icon.split(" ").map((x) => /* @__PURE__ */ React.createElement("img", { key: x, src: "/assets/flag-" + x + ".svg", alt: "" })));
  if (a.category === "equity" || a.category === "otc" && a.icon !== "OX") return /* @__PURE__ */ React.createElement("span", { className: "stockMark" }, /* @__PURE__ */ React.createElement("img", { src: "/assets/stock-" + a.icon + ".png", alt: "" }));
  return /* @__PURE__ */ React.createElement("span", { className: "assetMonogram " + a.category }, a.icon === "OX" ? "OX" : a.symbol.slice(0, 2));
}
function Assets() {
  const { t, en } = useApp();
  const [repo] = useState(() => new Instruments()), [feed] = useState(() => new SyntheticFeed(repo));
  const [q, Q] = useState(""), [category, C] = useState("all"), [page, P] = useState(0), [order, O] = useState("catalog"), [detail, D] = useState(null);
  const [now, N] = useState(() => Math.floor(Date.now() / 1e3));
  useEffect(() => {
    const h = setInterval(() => {
      if (!document.hidden) N(Math.floor(Date.now() / 1e3));
    }, 2e3);
    return () => clearInterval(h);
  }, []);
  const groups2 = Object.keys(categoriesAZ);
  const data = repo.list.filter((a) => (category === "all" || a.category === category) && a.keywords.toLowerCase().includes(q.trim().toLowerCase()));
  if (order === "az") data.sort((a, b) => a.symbol.localeCompare(b.symbol));
  if (order === "rate") data.sort((a, b) => demoRate(b.id) - demoRate(a.id));
  const price = (a) => feed.price(a.id, now).toFixed(a.precision);
  return /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement(InfoTiles, { items: [[label("assets"), repo.list.length, LayersIcon], ["Kateqoriya|Categories", groups2.length, PanelsTopLeft], ["\u0130nterval|Intervals", timeframes.length, Clock], ["\u0130ndikator|Indicators", Object.keys(defaults).length, Activity]] }), /* @__PURE__ */ React.createElement("section", { className: "panel pad stack" }, /* @__PURE__ */ React.createElement("div", { className: "between wrap" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, t("Terminal kataloqu|Terminal catalog")), /* @__PURE__ */ React.createElement("small", null, t("Sintetik qiym\u0259tl\u0259r \xB7 2 saniy\u0259d\u0259n bir yenil\u0259nir|Synthetic prices \xB7 Refreshes every 2 seconds"))), /* @__PURE__ */ React.createElement("span", { className: "row green" }, /* @__PURE__ */ React.createElement(Radio, null), new Date(now * 1e3).toLocaleTimeString(en ? "en-GB" : "az-AZ"))), /* @__PURE__ */ React.createElement("div", { className: "categoryList" }, ["all", ...groups2].map((k) => /* @__PURE__ */ React.createElement("button", { key: k, "aria-pressed": category === k, onClick: () => {
    C(k);
    P(0);
  } }, t(categoriesAZ[k] || "Ham\u0131s\u0131|All"), " ", /* @__PURE__ */ React.createElement("span", null, k === "all" ? repo.list.length : repo.list.filter((a) => a.category === k).length)))), /* @__PURE__ */ React.createElement("div", { className: "row wrap" }, /* @__PURE__ */ React.createElement(SearchBox, { q, set: (v) => {
    Q(v);
    P(0);
  }, hint: "Aktiv, simvol v\u0259 ya ad|Asset, symbol or name" }), /* @__PURE__ */ React.createElement("select", { "aria-label": t("S\u0131ralama|Sort"), style: { width: "auto" }, value: order, onChange: (e) => {
    O(e.target.value);
    P(0);
  } }, /* @__PURE__ */ React.createElement("option", { value: "catalog" }, t("Terminal s\u0131ras\u0131|Terminal order")), /* @__PURE__ */ React.createElement("option", { value: "az" }, "A\u2013Z"), /* @__PURE__ */ React.createElement("option", { value: "rate" }, t("Faiz \xFCzr\u0259|By rate")))), /* @__PURE__ */ React.createElement(Rows, { headers: ["Aktiv|Asset", "Kateqoriya|Category", "Qiym\u0259t|Price", "1 d\u0259q.|1 min", "Demo %", "ID"], rows: data.slice(page * 12, page * 12 + 12).map((a) => {
    const change = (feed.price(a.id, now) / feed.price(a.id, now - 60) - 1) * 100;
    return [/* @__PURE__ */ React.createElement("button", { className: "assetOpen", onClick: () => D(a) }, /* @__PURE__ */ React.createElement(AssetMark, { a }), /* @__PURE__ */ React.createElement("strong", null, a.symbol)), t(categoriesAZ[a.category]), /* @__PURE__ */ React.createElement("b", null, price(a)), /* @__PURE__ */ React.createElement("span", { style: { color: change < 0 ? "var(--err)" : "var(--green)" } }, change > 0 ? "+" : "", change.toFixed(3), "%"), demoRate(a.id) + "%", /* @__PURE__ */ React.createElement("button", { onClick: () => D(a) }, a.id, /* @__PURE__ */ React.createElement(ChevronRight, null))];
  }) }), /* @__PURE__ */ React.createElement("div", { className: "between wrap" }, /* @__PURE__ */ React.createElement("small", null, data.length ? t("G\xF6st\u0259rilir|Showing") + " " + (page * 12 + 1) + "\u2013" + Math.min(page * 12 + 12, data.length) + " / " + data.length : "0"), /* @__PURE__ */ React.createElement(Pager, { page, set: P, more: (page + 1) * 12 < data.length }))), detail && /* @__PURE__ */ React.createElement(Dialog, { title: detail.symbol, close: () => D(null) }, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement(AssetMark, { a: detail }), /* @__PURE__ */ React.createElement("strong", null, detail.name)), /* @__PURE__ */ React.createElement("div", { className: "assetPlot" }, /* @__PURE__ */ React.createElement(ResponsiveContainer, { width: "100%", height: "100%" }, /* @__PURE__ */ React.createElement(ComposedChart, { data: Array.from({ length: 61 }, (_, i) => ({ value: feed.price(detail.id, now - 300 + i * 5), time: new Date((now - 300 + i * 5) * 1e3).toLocaleTimeString() })) }, /* @__PURE__ */ React.createElement(XAxis, { dataKey: "time", hide: true }), /* @__PURE__ */ React.createElement(YAxis, { hide: true, domain: ["dataMin", "dataMax"] }), /* @__PURE__ */ React.createElement(Tooltip, { contentStyle: { background: "var(--panel)", border: "1px solid var(--line)" } }), /* @__PURE__ */ React.createElement(Area, { dataKey: "value", name: t("Qiym\u0259t|Price"), stroke: "var(--green)", fill: "var(--green)", fillOpacity: 0.12, isAnimationActive: false })))), /* @__PURE__ */ React.createElement("small", null, t("Son 5 d\u0259qiq\u0259 \xB7 Sintetik qiym\u0259tl\u0259r|Last 5 minutes \xB7 Synthetic prices")), [[t("Qiym\u0259t|Price"), price(detail)], ["ID", detail.id], [t("D\u0259qiqlik|Precision"), detail.precision], [t("M\u0259nb\u0259|Source"), detail.source], [t("Sessiya|Session"), detail.session]].map(([k, v]) => /* @__PURE__ */ React.createElement("div", { key: k, className: "between line" }, /* @__PURE__ */ React.createElement("span", null, k), /* @__PURE__ */ React.createElement("b", null, v)))));
}
const LayersIcon = ChartCandlestick;
function TerminalData() {
  const { id } = useApp();
  return /* @__PURE__ */ React.createElement(FetchView, { loader: engineReady }, () => id === "assets" ? /* @__PURE__ */ React.createElement(Assets, null) : /* @__PURE__ */ React.createElement(TerminalInfo, null));
}
function TerminalInfo() {
  const { t, id, go, en } = useApp();
  const [revision, R] = useState(0);
  useEffect(() => {
    const update = () => R((x) => x + 1);
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, []);
  const read = (k) => {
    try {
      return JSON.parse(localStorage.getItem("oxinvo.terminal.v2." + k));
    } catch {
      return null;
    }
  };
  const prefs = read("preferences") || {}, book = read("ledger"), symbols = new Instruments();
  const description = t("Yaln\u0131z bu brauzerd\u0259 saxlanan demo m\u0259lumatlar\u0131 g\xF6st\u0259rilir. Dig\u0259r cihazlar\u0131n tarix\xE7\u0259si server\u0259 \xF6t\xFCr\xFClm\xFCr.|Only demo records stored in this browser are shown. Other device histories are not sent to the server.");
  const local = book && Array.isArray(book.open) && Array.isArray(book.closed) && [...book.open, ...book.closed].every((p) => p && typeof p.asset === "string" && Number.isFinite(p.started) && Number.isFinite(p.amount) && (!p.ended || Number.isFinite(p.pnl)));
  const rows = local ? [...book.open, ...book.closed] : [];
  if (id === "charts") return /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement(InfoTiles, { items: [[t("Qrafik intervallar\u0131|Chart intervals"), timeframes.length, ChartCandlestick], [t("M\xFCdd\u0259tl\u0259r|Durations"), durations.length, Clock], [t("\u0130ndikatorlar|Indicators"), Object.keys(defaults).length, Activity]] }), /* @__PURE__ */ React.createElement("div", { className: "panel pad stack" }, /* @__PURE__ */ React.createElement("h2", null, t("\u0130ntervallar \xB7 saniy\u0259|Intervals \xB7 seconds")), /* @__PURE__ */ React.createElement("p", null, timeframes.join("  \xB7  ")), /* @__PURE__ */ React.createElement("h2", null, t("M\xFCdd\u0259tl\u0259r \xB7 saniy\u0259|Durations \xB7 seconds")), /* @__PURE__ */ React.createElement("p", null, durations.join("  \xB7  "))), /* @__PURE__ */ React.createElement(Explorer, { headers: ["\u0130ndikator|Indicator", "Standart parametrl\u0259r|Default parameters", "Bu brauzerd\u0259|This browser"], items: Object.entries(defaults).map(([k, v]) => [k, v.params.join(", "), t(prefs.studies?.[k]?.enabled ? "Aktiv|On" : "S\xF6n\xFCl\xFC|Off")]) }));
  if (id === "sources") return /* @__PURE__ */ React.createElement(Explorer, { headers: ["Kateqoriya|Category", "Aktivl\u0259r|Assets", "M\u0259nb\u0259|Source", "Sessiya|Session"], note: t("Qiym\u0259tl\u0259r terminal\u0131n \xF6z alqoritmi il\u0259 hesablan\u0131r.|Prices are calculated by the terminal engine."), items: Object.keys(categoriesAZ).map((k) => {
    const a = symbols.list.filter((x) => x.category === k);
    return [t(categoriesAZ[k]), a.length, a[0]?.source || "\u2014", a[0]?.session || "\u2014"];
  }) });
  if (id === "accounts") return /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement("section", { className: "panel pad stack" }, /* @__PURE__ */ React.createElement("h2", null, t("Bu brauzerin demo hesab\u0131|Demo account in this browser")), /* @__PURE__ */ React.createElement("p", null, description), /* @__PURE__ */ React.createElement("button", { className: "outline", onClick: () => go("activity") }, t(label("activity")), /* @__PURE__ */ React.createElement(ArrowRight, null))), /* @__PURE__ */ React.createElement(InfoTiles, { items: [[t("M\xF6vcud m\u0259bl\u0259\u011F|Available"), local ? "$" + new PracticeEngine(new SyntheticFeed(symbols)).available(book).toFixed(2) : "\u2014", Wallet], ["A\xE7\u0131q|Open", local ? book.open.length : "\u2014", Activity], ["Ba\u011Fl\u0131|Closed", local ? book.closed.length : "\u2014", History]] }));
  return /* @__PURE__ */ React.createElement(Explorer, { headers: ["Aktiv|Asset", "\u0130stiqam\u0259t|Direction", "USD", "Tarix|Date", "N\u0259tic\u0259|Result"], note: description, empty: t("Bu brauzerd\u0259 \u0259m\u0259liyyat yoxdur.|No trades in this browser."), items: rows.map((p) => [String(p.asset), t(p.side === "up" ? "Yuxar\u0131|Up" : "A\u015Fa\u011F\u0131|Down"), Number(p.amount), new Date(p.started * 1e3).toLocaleString(en ? "en-GB" : "az-AZ"), p.ended ? Number(p.pnl) : t("A\xE7\u0131q|Open")]) });
}
function ServerRecords() {
  const { id, t, en, go } = useApp();
  const [q, Q] = useState(""), [page, P] = useState(0), [filter, F] = useState(""), [refresh, R] = useState(0);
  useEffect(() => {
    const h = setTimeout(() => F(q), 250);
    return () => clearTimeout(h);
  }, [q]);
  const scope = id === "notifications" || id === "audit" ? "requests" : id;
  const query = new URLSearchParams({ action: "admin", page: String(page), search: filter.trim().replace(/^@/, ""), scope, pending: id === "notifications" ? "1" : "0" });
  const date = (v) => v ? new Date(v).toLocaleString(en ? "en-GB" : "az-AZ", { timeZone: "Asia/Baku" }) : "\u2014";
  const money = (v) => {
    const s = String(v ?? "").padStart(3, "0");
    return v == null ? "\u2014" : "$" + s.slice(0, -2) + "." + s.slice(-2);
  };
  const load = async (signal) => {
    const res = await fetch("/api/auth?" + query, { signal, cache: "no-store" });
    if (res.status === 401 || res.status === 403) return location.reload();
    if (!res.ok) throw Error();
    return res.json();
  };
  return /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement("div", { className: "between wrap" }, /* @__PURE__ */ React.createElement(SearchBox, { q, set: (v) => {
    Q(v.slice(0, 60));
    P(0);
  }, hint: "Ad, istifad\u0259\xE7i ad\u0131 v\u0259 ya ID|Name, username or ID" }), /* @__PURE__ */ React.createElement("button", { className: "outline", onClick: () => R(refresh + 1) }, /* @__PURE__ */ React.createElement(RefreshCw, null), t("Yenil\u0259|Refresh")), id==="finance" && React.createElement("button",{className:"primary",onClick:()=>go("balances")},t(label("balances")))), /* @__PURE__ */ React.createElement(FetchView, { key: query.toString() + ":" + refresh, loader: load }, ({ members, stats, more }) => {
    const sessions = scope === "sessions", finance = scope === "finance";
    const tiles = sessions ? [["Aktiv sessiyalar|Active sessions", stats.sessions, Monitor], ["Giri\u015F etmi\u015F hesablar|Signed-in accounts", stats.active, Users]] : finance ? [["Cəmi USD balansı|Total USD balance", money(stats.usd_total), Wallet], ["USD balansı olanlar|With USD balances", stats.funded_count, Users]] : [["G\xF6zl\u0259yir|Pending", stats.waiting, Clock], ["Bax\u0131l\u0131b|Reviewed", stats.reviewed, CheckCheck]];
    const head = sessions ? ["Sessiyalar|Sessions", "Son bitm\u0259 vaxt\u0131 \xB7 Bak\u0131|Latest expiry \xB7 Baku"] : finance ? ["Qeydiyyat \xB7 Bak\u0131|Registered \xB7 Baku", "Balans|Balance"] : ["M\xFCraci\u0259t \xB7 Bak\u0131|Requested \xB7 Baku", "Bax\u0131l\u0131b \xB7 Bak\u0131|Reviewed \xB7 Baku"];
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(InfoTiles, { items: tiles }), /* @__PURE__ */ React.createElement("section", { className: "panel stack pad" }, /* @__PURE__ */ React.createElement("h2", null, t(sessions ? "Aktiv sessiyalar, hesab \xFCzr\u0259|Active sessions by account" : finance ? "Hesab qal\u0131qlar\u0131 \xB7 USD|Account balances \xB7 USD" : id === "notifications" ? "G\xF6zl\u0259y\u0259n hesab sor\u011Fular\u0131|Pending account requests" : "Hesab sor\u011Fular\u0131n\u0131n tarix\xE7\u0259si|Account request history")), /* @__PURE__ */ React.createElement(Rows, { headers: ["ID", "\u0130stifad\u0259\xE7i|User", ...head], rows: members.map((u) => [u.number, /* @__PURE__ */ React.createElement("button", { className: "assetOpen", onClick: () => go("profiles?user=" + u.number) }, /* @__PURE__ */ React.createElement(Avatar, { name: u.first || u.username }), "@", u.username), ...sessions ? [u.sessions, date(u.expires)] : finance ? [date(u.created), money(u.balance)] : [date(u.requested_at), u.reviewed_at ? date(u.reviewed_at) : t("G\xF6zl\u0259yir|Pending")]]) }), /* @__PURE__ */ React.createElement(Pager, { page, set: P, more })));
  }));
}
async function published(path, signal) {
  const url = new URL(path, location.origin);
  if (url.origin !== location.origin) throw Error();
  const res = await fetch(url, { signal });
  if (!res.ok) throw Error();
  const body = document.createElement("template");
  body.innerHTML = await res.text();
  return body.content;
}
function PublicData() {
  const { id, t, en } = useApp();
  const [lang, L] = useState(en ? "en" : "az");
  const multi = ["languages", "translations", "missing", "import"].includes(id);
  const load = async (signal) => Promise.all((multi ? ["az", "tr", "en"] : [lang]).map(async (code) => {
    const doc = await published("/" + code + "/", signal);
    const config = JSON.parse(doc.querySelector("#localeData").textContent).config[code];
    const extra = id === "faq" ? "sss" : ["campaigns", "promotions"].includes(id) ? "kampanyalar" : null;
    return { code, config, doc: extra ? await published(config.urls[extra], signal) : doc };
  }));
  return /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement("div", { className: "between wrap" }, /* @__PURE__ */ React.createElement("span", { className: "row muted" }, /* @__PURE__ */ React.createElement(Globe, null), t("Saytda yay\u0131mlanan m\u0259zmun \xB7 yaln\u0131z bax\u0131\u015F|Published content \xB7 read only")), !multi && /* @__PURE__ */ React.createElement("div", { className: "categoryList" }, ["az", "tr", "en"].map((x) => /* @__PURE__ */ React.createElement("button", { key: x, "aria-pressed": x === lang, onClick: () => L(x) }, x.toUpperCase())))), /* @__PURE__ */ React.createElement(FetchView, { loader: load, key: lang }, (data) => {
    const { config: c, doc } = data[0], text = (n) => n?.textContent.replace(/\s+/g, " ").trim() || "", all = (s) => Array.from(doc.querySelectorAll(s));
    const link = (href) => href?.startsWith("/") && !href.startsWith("//") ? /* @__PURE__ */ React.createElement("a", { href, target: "_blank", rel: "noopener" }, href) : href;
    if (multi) {
      const keys = [...new Set(data.flatMap((a) => Object.keys(a.config.words)))];
      const items = keys.map((k) => [k, ...data.map((a) => a.config.words[k] || "\u2014")]);
      const missing = items.filter((row) => row.includes("\u2014"));
      const download = () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([JSON.stringify(Object.fromEntries(data.map((a2) => [a2.code, a2.config.words])), null, 2)], { type: "application/json" }));
        a.download = "oxinvo-locales.json";
        a.click();
        URL.revokeObjectURL(a.href);
      };
      return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(InfoTiles, { items: data.map((a) => [a.config.native, Object.keys(a.config.words).length, Languages]) }), id === "import" && /* @__PURE__ */ React.createElement("div", { className: "panel pad stack" }, /* @__PURE__ */ React.createElement("p", null, t("\u0130xrac \xFC\xE7\xFCn yay\u0131mlanm\u0131\u015F l\xFC\u011F\u0259tl\u0259r m\xF6vcuddur. \u0130dxal qo\u015Fulmay\u0131b.|Published dictionaries can be exported. Import is unavailable.")), /* @__PURE__ */ React.createElement("button", { className: "outline", onClick: download }, /* @__PURE__ */ React.createElement(Download, null), "JSON")), id === "languages" ? /* @__PURE__ */ React.createElement(Explorer, { headers: ["Dil|Language", "Kod|Code", "S\u0259hif\u0259l\u0259r|Pages", "M\u0259tn a\xE7arlar\u0131|Text keys"], items: data.map((a) => [a.config.native, a.code, Object.keys(a.config.urls).length, Object.keys(a.config.words).length]) }) : /* @__PURE__ */ React.createElement(Explorer, { headers: ["A\xE7ar|Key", "AZ", "TR", "EN"], items: id === "missing" ? missing : items, empty: id === "missing" && !missing.length ? t("B\xFCt\xFCn a\xE7arlar \xFC\xE7 dild\u0259 m\xF6vcuddur.|All keys exist in all three languages.") : null }));
    }
    if (id === "faq") return /* @__PURE__ */ React.createElement(Explorer, { headers: ["Sual|Question", "Cavab|Answer"], items: all("details").map((d) => [text(d.querySelector("summary")), text(d).slice(text(d.querySelector("summary")).length).trim()]) });
    if (id === "campaigns" || id === "promotions") return /* @__PURE__ */ React.createElement(Explorer, { headers: ["T\u0259klif|Offer", "Status", "S\u0259hif\u0259|Page"], items: all("article.offer").map((a) => [text(a.querySelector("h2")), a.dataset.state === "upcoming" ? t("Planla\u015Fd\u0131r\u0131l\u0131r|Upcoming") : a.dataset.state, link(c.urls.kampanyalar + "#" + a.id)]) });
    if (id === "categories") {
      const sections = publishedMenus({ t: (key) => c.words[key] || key, titles: c.titles });
      return /* @__PURE__ */ React.createElement(Explorer, { headers: ["Menyu|Menu", "B\xF6lm\u0259|Section", "Ba\u015Fl\u0131q|Title", "URL"], items: sections.flatMap(([name, , , , groups2]) => groups2.flatMap(([section, ...items]) => items.map(([item, key]) => {
        const [code, anchor] = key.split("#");
        return [name, section, item, link(c.urls[code] + (anchor ? "#" + anchor : ""))];
      }))) });
    }
    if (id === "seo") return /* @__PURE__ */ React.createElement(SeoInfo, { config: c });
    if (id === "footer") return /* @__PURE__ */ React.createElement(Explorer, { headers: ["B\xF6lm\u0259|Section", "Ba\u015Fl\u0131q|Title", "URL"], items: all("footer nav").flatMap((n) => [...n.querySelectorAll("a")].map((a) => [text(n.querySelector("b")), text(a), link(a.getAttribute("href"))])) });
    if (id === "homepage" || id === "banners") return /* @__PURE__ */ React.createElement(Explorer, { headers: ["#", "Ba\u015Fl\u0131q|Title"], items: all(id === "homepage" ? "h1,h2" : "article h2,article h3").map(text).filter(Boolean).map((x, i) => [i + 1, x]) });
    if (id === "media" || id === "branding") {
      const files = new Map(all("img[src]").map((a) => [a.getAttribute("src"), a.alt]));
      return /* @__PURE__ */ React.createElement(Explorer, { headers: ["Fayl|File", "Alt", "URL"], items: [...files].filter(([src]) => id === "media" || /wordmark|emblem|logo/.test(src)).map(([src, alt]) => [src.split("/").pop(), alt || "\u2014", link(src)]) });
    }
    return /* @__PURE__ */ React.createElement(Explorer, { headers: ["ID", "Ba\u015Fl\u0131q|Title", "URL"], items: Object.entries(c.urls).filter(([k]) => id !== "lessons" || k in c.titles).map(([k, url]) => [k, c.titles[k] || k, link(url)]) });
  }));
}
function ServiceStatus() {
  const { db, t, id, go } = useApp();
  const configured = (v) => t(v ? "Konfiqurasiya edilib|Configured" : "Qo\u015Fulmay\u0131b|Not connected");
  const entries = {
    api: [["GET /api/auth \xB7 admin", t("Cavab al\u0131nd\u0131|Response received")], ["HTTP", "200"], [t("Son sor\u011Fu \xB7 Bak\u0131|Last request \xB7 Baku"), db.time]],
    database: [["PostgreSQL", t("Sor\u011Fu u\u011Furludur|Query successful")], [t("Hesablar|Accounts"), db.stats.members], [t("Aktiv sessiyalar|Active sessions"), db.stats.sessions]],
    roles: [["admin", t("\u0130dar\u0259 panelin\u0259 giri\u015F v\u0259 sor\u011Fulara bax\u0131\u015F|Dashboard access and request review")], [t("\u0130stifad\u0259\xE7i|Member"), t("\u015E\u0259xsi hesab|Own account")]],
    twofactor: [[t("Admin giri\u015Fi|Admin login"), t("\u0130stifad\u0259\xE7i ad\u0131 v\u0259 \u015Fifr\u0259|Username and password")], [t("\u015Eifr\u0259 b\u0259rpas\u0131|Password recovery"), t("E-po\xE7t kodu|Email code")], ["2FA", configured(false)]],
    integrations: [["Google", configured(db.services?.google)], ["Resend", configured(db.services?.mail)], ["Telegram", configured(false)]],
    mail: [["Resend", configured(db.services?.mail)], [t("\u0130stifad\u0259|Usage"), t("Qeydiyyat v\u0259 \u015Fifr\u0259nin b\u0259rpas\u0131|Registration and password reset")]],
    emails: [["AZ \xB7 TR \xB7 EN", t("Qeydiyyat kodu|Registration code")], ["AZ \xB7 TR \xB7 EN", t("\u015Eifr\u0259 b\u0259rpas\u0131|Password reset")], ["AZ", t("Admin \u015Fifr\u0259si|Admin password")]],
    methods: [["Binance Pay", configured(false)], ["Google Pay", configured(false)]],
    telegram: [["Telegram Bot", configured(false)], [t("G\xF6zl\u0259y\u0259n m\xFCraci\u0259tl\u0259r|Pending requests"), db.stats.waiting]]
  };
  const next = id === "telegram" ? "notifications" : id === "methods" ? "finance" : "dashboard";
  return /* @__PURE__ */ React.createElement("section", { className: "panel pad stack" }, /* @__PURE__ */ React.createElement("h2", null, t(label(id))), entries[id] ? /* @__PURE__ */ React.createElement(Rows, { headers: ["B\xF6lm\u0259|Section", "M\u0259lumat|Details"], rows: entries[id] }) : /* @__PURE__ */ React.createElement("p", null, t("Bu modul planla\u015Fd\u0131r\u0131l\u0131r.|This module is planned.")), /* @__PURE__ */ React.createElement("button", { className: "outline", onClick: () => go(next) }, t(label(next)), /* @__PURE__ */ React.createElement(ArrowRight, null)));
}
function SeoInfo({ config: c }) {
  const { t } = useApp();
  const [key, K] = useState("index");
  return /* @__PURE__ */ React.createElement("div", { className: "panel pad stack" }, /* @__PURE__ */ React.createElement("select", { "aria-label": t("S\u0259hif\u0259|Page"), value: key, onChange: (e) => K(e.target.value) }, Object.entries(c.urls).filter(([id]) => !["404", "500"].includes(id)).map(([id, url]) => /* @__PURE__ */ React.createElement("option", { key: id, value: id }, url))), /* @__PURE__ */ React.createElement(FetchView, { key, loader: (signal) => published(c.urls[key], signal) }, (doc) => {
    const meta = (s) => doc.querySelector('meta[name="' + s + '"]')?.content || "\u2014";
    return /* @__PURE__ */ React.createElement(Rows, { headers: ["Sah\u0259|Field", "D\u0259y\u0259r|Value"], rows: [[t("Ba\u015Fl\u0131q|Title"), doc.querySelector("title")?.textContent || "\u2014"], [t("T\u0259svir|Description"), meta("description")], ["Canonical", doc.querySelector("link[rel=canonical]")?.getAttribute("href") || "\u2014"], ["Robots", meta("robots")], ["H1", doc.querySelector("h1")?.textContent || "\u2014"]] });
  }));
}
export {
  AppContext,
  Avatar,
  Dialog,
  Empty,
  SearchBox,
  groups,
  icons,
  label,
  menu,
  mount,
  overview,
  routes,
  useApp
};
