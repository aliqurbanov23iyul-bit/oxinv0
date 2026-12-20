import { b as React, a9 as Activity, a7 as ArrowRight, ax as Bell, a4 as CalendarDays, C as ChartCandlestick, A as ChartNoAxesCombined, K as ChevronDown, _ as ChevronLeft, Z as ChevronRight, aX as ChevronsUpDown, aS as CloudOff, Q as Download, F as Files, H as Headset, ay as KeyRound, y as Languages, L as LayoutDashboard, M as Megaphone, aU as Menu, aV as Moon, aT as PanelLeft, x as PanelsTopLeft, aa as Radio, az as RefreshCw, J as SearchX, I as Search, z as Settings2, S as ShieldCheck, aW as Sun, a8 as UserPlus, U as Users, W as Wallet, X, af as Globe2 } from "./vendor-6f7zx9Bj.js";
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
    "methods:\xD6d\u0259ni\u015F \xFCsullar\u0131|Payment methods",
    "deposits:Depozit sor\u011Fular\u0131|Deposit requests",
    "withdrawals:\xC7\u0131xar\u0131\u015F sor\u011Fular\u0131|Withdrawal requests",
    "transactions:\u018Fm\u0259liyyat tarix\xE7\u0259si|Transaction history",
    "reconciliation:\xDCzl\u0259\u015Fdirm\u0259|Reconciliation"
  ],
  [
    "Terminal",
    "assets:Demo aktivl\u0259r|Demo assets",
    "charts:Qrafik ayarlar\u0131|Chart settings",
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
    "translations:T\u0259rc\xFCm\u0259l\u0259r|Translation manager",
    "missing:\xC7at\u0131\u015Fmayan t\u0259rc\xFCm\u0259l\u0259r|Missing translations",
    "import:\u0130dxal v\u0259 ixrac|Import and export"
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
    "audit:Audit jurnal\u0131|Audit logs",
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
        onClick: () => go(dest)
      },
      Icon && /* @__PURE__ */ React.createElement(Icon, null),
      /* @__PURE__ */ React.createElement("span", null, t(label(dest)))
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
      (r) => can("read", r.group) && (r.id !== "telegram" || roleID === "1")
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
  if (id === "api" || id === "database") return /* @__PURE__ */ React.createElement("section", { className: "panel stack pad" }, /* @__PURE__ */ React.createElement("h2", null, t("Hesab m\u0259lumatlar\u0131|Account data")), /* @__PURE__ */ React.createElement("p", null, t("Son u\u011Furlu sor\u011Fu|Last successful read"), " \xB7 ", db.time), /* @__PURE__ */ React.createElement("button", { className: "outline", onClick: () => location.reload() }, t("Yenil\u0259|Refresh")));
  if (!["dashboard", "analytics", "reports", "sessions"].includes(id)) return /* @__PURE__ */ React.createElement("section", { className: "panel empty" }, /* @__PURE__ */ React.createElement(CloudOff, null), /* @__PURE__ */ React.createElement("h2", null, t(label(id))), /* @__PURE__ */ React.createElement("p", null, t("Bu b\xF6lm\u0259 \xFC\xE7\xFCn server ba\u011Flant\u0131s\u0131 h\u0259l\u0259 qurulmay\u0131b.|This section has no server integration yet.")), /* @__PURE__ */ React.createElement("button", { className: "outline", onClick: () => go("dashboard") }, t(label("dashboard"))));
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
  }, hint: "Ad, istifad\u0259\xE7i ad\u0131 v\u0259 ya ID|Name, username or ID" }), pending && /* @__PURE__ */ React.createElement("p", null, t("Bax\u0131\u015F hesab\u0131 aktivl\u0259\u015Fdirmir.|Review does not activate an account.")), err ? /* @__PURE__ */ React.createElement("button", { className: "outline", onClick: () => V(rev + 1) }, t("Yenid\u0259n c\u0259hd et|Retry")) : !data ? /* @__PURE__ */ React.createElement("p", null, "\u2026") : !data.members.length ? /* @__PURE__ */ React.createElement(Empty, null) : /* @__PURE__ */ React.createElement("div", { style: { overflowX: "auto" } }, /* @__PURE__ */ React.createElement("table", { style: { minWidth: 640, width: "100%" } }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, ["ID", "\u0130stifad\u0259\xE7i|User", "Giri\u015F|Login", "Qeydiyyat|Registration", "M\xFCraci\u0259t|Request"].map((k) => /* @__PURE__ */ React.createElement("th", { key: k }, t(k))))), /* @__PURE__ */ React.createElement("tbody", null, data.members.slice(0, compact ? 5 : 20).map((u) => /* @__PURE__ */ React.createElement("tr", { key: u.number }, /* @__PURE__ */ React.createElement("td", null, u.number), /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("button", { onClick: () => go("profiles?user=" + u.number) }, /* @__PURE__ */ React.createElement(Avatar, { name: u.first || u.username }), [u.first, u.last].join(" ").trim() || u.username), /* @__PURE__ */ React.createElement("small", null, "@", u.username)), /* @__PURE__ */ React.createElement("td", null, [u.google ? "Google" : "", u.password ? t("E-po\xE7t|Email") : ""].filter(Boolean).join(" + ") || "\u2014"), /* @__PURE__ */ React.createElement("td", null, new Date(u.created).toLocaleDateString(en ? "en-GB" : "az-AZ", { timeZone: "Asia/Baku" })), /* @__PURE__ */ React.createElement("td", null, u.state === "pending" ? /* @__PURE__ */ React.createElement("button", { disabled: busy, className: "outline", onClick: () => review(u.number) }, t("Bax\u0131l\u0131b kimi qeyd et|Mark reviewed")) : u.state === "reviewed" ? t("Bax\u0131l\u0131b|Reviewed") : "\u2014")))))), !compact && /* @__PURE__ */ React.createElement("div", { className: "between" }, /* @__PURE__ */ React.createElement("button", { disabled: !page, onClick: () => P(page - 1) }, /* @__PURE__ */ React.createElement(ChevronLeft, null), t("\u018Fvv\u0259lki|Previous")), page + 1, /* @__PURE__ */ React.createElement("button", { disabled: !data?.more, onClick: () => P(page + 1) }, t("N\xF6vb\u0259ti|Next"), /* @__PURE__ */ React.createElement(ChevronRight, null))));
}
function mount(data) {
  data.users = data.members.map((u) => ({ id: u.number, name: [u.first, u.last].join(" ").trim() || u.username, username: u.username }));
  data.time = (/* @__PURE__ */ new Date()).toLocaleTimeString("az-AZ", { timeZone: "Asia/Baku" });
  ReactDOM.createRoot(document.getElementById("root")).render(/* @__PURE__ */ React.createElement(HashRouter, null, /* @__PURE__ */ React.createElement(Shell, { initial: data })));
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
