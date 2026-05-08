"use client";

import { useEffect, useMemo, useState } from "react";

type ModuleId =
  | "dashboard"
  | "team"
  | "activities"
  | "volunteer"
  | "resources"
  | "data"
  | "office"
  | "students"
  | "notices";

type ActivityType = "线下活动" | "线上活动" | "媒体亮相";
type ActivityFilter = "all" | ActivityType;
type Status = "已发布" | "待审批" | "草稿" | "已归档" | "通过" | "待发布" | "配置中" | "待招办审批";

interface ModuleItem {
  id: ModuleId;
  title: string;
  crumb: string;
  icon: string;
  count?: string;
}

interface Activity {
  name: string;
  type: ActivityType;
  province: string;
  owner: string;
  status: Status;
}

interface Todo {
  title: string;
  meta: string;
  action: string;
}

const modules: ModuleItem[] = [
  { id: "dashboard", title: "工作台总览", crumb: "招生办管理员 / 全校招生宣传数据", icon: "总", count: "24" },
  { id: "team", title: "招生队伍管理", crumb: "招生人员、招生组、人员绑定、评分和登录历史", icon: "队" },
  { id: "activities", title: "招生活动管理", crumb: "线下活动、线上活动、媒体亮相、宣传动态和咨询群", icon: "活" },
  { id: "volunteer", title: "志愿者回母校活动", crumb: "活动管理、报名审批、材料反馈和活动总结", icon: "志" },
  { id: "resources", title: "协同资源共享", crumb: "宣传资料、培训资料、慕课资源、专家库和知识问答", icon: "资" },
  { id: "data", title: "招生数据汇总", crumb: "录取分数、招生计划、生源中学、新生名单和优秀学生", icon: "数" },
  { id: "office", title: "高效办公", crumb: "费用报销、招生总结、在线考试、考核评分和开票信息", icon: "办", count: "8" },
  { id: "students", title: "潜在生源管理", crumb: "潜在生源、回访信息、招生快讯和数据统计", icon: "生" },
  { id: "notices", title: "通知公告管理", crumb: "通知公告发布、撤销和栏目管理", icon: "告" }
];

const activities: Activity[] = [
  { name: "济南重点中学宣讲", type: "线下活动", province: "山东", owner: "赵明", status: "已发布" },
  { name: "高考志愿填报直播", type: "线上活动", province: "河南", owner: "李青", status: "待审批" },
  { name: "省台招生政策访谈", type: "媒体亮相", province: "河北", owner: "陈雨", status: "已发布" },
  { name: "青岛高校联合咨询会", type: "线下活动", province: "山东", owner: "赵明", status: "草稿" },
  { name: "专业解读云课堂", type: "线上活动", province: "江苏", owner: "孙宁", status: "已发布" }
];

const todos: Todo[] = [
  { title: "线上活动申请待审批", meta: "李青提交 / 河南招生组 / 今天 09:20", action: "审批" },
  { title: "志愿者报名材料待审核", meta: "寒假回母校活动 / 36 组待处理", action: "处理" },
  { title: "费用报销待招办确认", meta: "济南宣讲差旅报销 / 2,860 元", action: "审批" },
  { title: "宣传资料待发布", meta: "2026 报考指南 PDF / 面向全部招生组", action: "发布" }
];

const metrics = [
  { label: "本月招生活动", value: "128", note: "较上月增加 18 场" },
  { label: "待审批事项", value: "24", note: "活动、报名、报销集中处理" },
  { label: "潜在生源", value: "3,826", note: "扫码与手动登记汇总" },
  { label: "共享资源", value: "312", note: "宣传资料、专家库、问答" }
];

const trendRows = [
  { label: "山东", value: 860, width: "86%" },
  { label: "河南", value: 740, width: "74%" },
  { label: "河北", value: 680, width: "68%" },
  { label: "江苏", value: 520, width: "52%" },
  { label: "浙江", value: 440, width: "44%" }
];

const calendarCounts: Record<number, number> = {
  3: 2,
  6: 1,
  8: 4,
  12: 3,
  16: 1,
  19: 2,
  22: 5,
  27: 1,
  30: 2
};

const actionText: Record<ModuleId, string> = {
  dashboard: "新增活动",
  team: "新增人员",
  activities: "新增活动",
  volunteer: "发布活动",
  resources: "上传资料",
  data: "导入数据",
  office: "提交报销",
  students: "新增学生",
  notices: "新建公告"
};

function statusClass(status: Status) {
  if (status === "已发布" || status === "通过" || status === "已归档") {
    return "bg-emerald-50 text-emerald-700";
  }
  if (status === "待审批" || status === "待发布" || status === "配置中" || status === "待招办审批") {
    return "bg-amber-50 text-amber-700";
  }
  return "bg-slate-100 text-slate-600";
}

export default function AdmissionAdminPage() {
  const [activePage, setActivePage] = useState<ModuleId>("dashboard");
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>("all");
  const [search, setSearch] = useState("");
  const [largeMode, setLargeMode] = useState(false);

  useEffect(() => {
    setLargeMode(localStorage.getItem("admissionLargeMode") === "1");
  }, []);

  useEffect(() => {
    localStorage.setItem("admissionLargeMode", largeMode ? "1" : "0");
  }, [largeMode]);

  const currentModule = modules.find((item) => item.id === activePage) ?? modules[0];

  const visibleActivities = useMemo(() => {
    const keyword = search.trim();
    const filteredByType = activities.filter((activity) => activityFilter === "all" || activity.type === activityFilter);
    if (!keyword) return filteredByType;
    return activities.filter((activity) => Object.values(activity).join("").includes(keyword));
  }, [activityFilter, search]);

  function handleSearch(value: string) {
    setSearch(value);
    if (value.trim()) {
      setActivePage("dashboard");
      setActivityFilter("all");
    }
  }

  return (
    <div className={largeMode ? "large-mode" : ""}>
      <MobileNav activePage={activePage} onChange={setActivePage} />
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[256px_minmax(0,1fr)]">
        <Sidebar activePage={activePage} onChange={setActivePage} />
        <main className="min-w-0 p-4 lg:p-[22px]">
          <Topbar
            module={currentModule}
            search={search}
            onSearch={handleSearch}
            largeMode={largeMode}
            onLargeModeChange={setLargeMode}
            action={actionText[activePage]}
          />
          <MetricGrid />
          {activePage === "dashboard" && (
            <Dashboard
              activities={visibleActivities}
              activityFilter={activityFilter}
              onActivityFilterChange={setActivityFilter}
            />
          )}
          {activePage === "team" && <TeamPage />}
          {activePage === "activities" && <ActivitiesPage />}
          {activePage === "volunteer" && <VolunteerPage />}
          {activePage === "resources" && <ResourcesPage />}
          {activePage === "data" && <DataPage />}
          {activePage === "office" && <OfficePage />}
          {activePage === "students" && <StudentsPage />}
          {activePage === "notices" && <NoticesPage />}
        </main>
      </div>
    </div>
  );
}

function MobileNav({ activePage, onChange }: { activePage: ModuleId; onChange: (id: ModuleId) => void }) {
  return (
    <div className="block bg-brand-700 p-3 lg:hidden">
      <select
        aria-label="切换模块"
        className="min-h-10 w-full rounded-lg border border-white/20 bg-[#1d5f95] px-3 text-white"
        value={activePage}
        onChange={(event) => onChange(event.target.value as ModuleId)}
      >
        {modules.map((item) => (
          <option key={item.id} value={item.id}>
            {item.title}
          </option>
        ))}
      </select>
    </div>
  );
}

function Sidebar({ activePage, onChange }: { activePage: ModuleId; onChange: (id: ModuleId) => void }) {
  return (
    <aside className="sticky top-0 hidden h-screen overflow-auto bg-brand-700 px-3.5 py-5 text-[#f4f9ff] lg:block">
      <div className="flex items-center gap-2.5 border-b border-white/15 px-2.5 pb-[18px]">
        <div className="brand-mark" aria-label="招生宣传管理系统 logo">
          <span className="brand-spark" />
        </div>
        <div>
          <strong className="block text-base">招生宣传管理系统</strong>
          <span className="mt-1 block text-xs text-[#d7eafb]">PC 网页端原型</span>
        </div>
      </div>
      <div className="mt-[18px]">
        <div className="px-2.5 py-2 text-xs text-[#c3dcf4]">功能模块</div>
        {modules.map((item) => {
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`my-[3px] grid min-h-[42px] w-full grid-cols-[28px_1fr_auto] items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[#f5faff] ${
                active ? "bg-white/15 shadow-[inset_3px_0_0_#b8e0ff]" : "hover:bg-white/15"
              }`}
              onClick={() => onChange(item.id)}
            >
              <span className="grid h-6 w-6 place-items-center rounded-md bg-white/15 text-[13px]">{item.icon}</span>
              <span>{item.title}</span>
              {item.count ? (
                <span className="rounded-full bg-[#d7ecff] px-2 py-0.5 text-xs font-bold text-[#185f9f]">{item.count}</span>
              ) : (
                <span />
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
}

function Topbar({
  module,
  search,
  onSearch,
  largeMode,
  onLargeModeChange,
  action
}: {
  module: ModuleItem;
  search: string;
  onSearch: (value: string) => void;
  largeMode: boolean;
  onLargeModeChange: (enabled: boolean) => void;
  action: string;
}) {
  return (
    <header className="mb-[18px] flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="m-0 text-2xl font-bold tracking-normal text-slate-950">{module.title}</h1>
        <div className="crumb mt-2 text-[13px] text-muted">{module.crumb}</div>
      </div>
      <div className="flex flex-wrap items-center justify-start gap-2.5 lg:justify-end">
        <input
          className="search h-10 w-full rounded-lg border border-line bg-white px-3 outline-none transition focus:border-brand-600 lg:w-[330px]"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="搜索活动、人员、学生、中学"
        />
        <label className="flex min-h-[38px] cursor-pointer select-none items-center gap-2 whitespace-nowrap rounded-lg border border-line bg-white px-3 text-ink">
          <input
            type="checkbox"
            className="h-4 w-4 accent-brand-600"
            checked={largeMode}
            onChange={(event) => onLargeModeChange(event.target.checked)}
          />
          <span>大字模式</span>
        </label>
        <button className="btn min-h-[38px] whitespace-nowrap rounded-lg border border-line bg-white px-[13px] text-ink">导出</button>
        <button className="btn min-h-[38px] whitespace-nowrap rounded-lg border border-brand-600 bg-brand-600 px-[13px] text-white">
          {action}
        </button>
      </div>
    </header>
  );
}

function MetricGrid() {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <div key={metric.label} className="rounded-lg border border-line bg-white p-4 shadow-panel">
          <span className="metric-label text-[13px] text-muted">{metric.label}</span>
          <strong className="metric-value mt-2 block text-[27px] font-bold text-slate-950">{metric.value}</strong>
          <em className="metric-note mt-2 block text-xs not-italic text-brand-500">{metric.note}</em>
        </div>
      ))}
    </section>
  );
}

function Dashboard({
  activities,
  activityFilter,
  onActivityFilterChange
}: {
  activities: Activity[];
  activityFilter: ActivityFilter;
  onActivityFilterChange: (filter: ActivityFilter) => void;
}) {
  return (
    <>
      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,.8fr)]">
        <Panel
          title="近期招生活动"
          actions={
            <Tabs<ActivityFilter>
              value={activityFilter}
              items={[
                ["all", "全部"],
                ["线下活动", "线下活动"],
                ["线上活动", "线上活动"],
                ["媒体亮相", "媒体亮相"]
              ]}
              onChange={onActivityFilterChange}
            />
          }
        >
          <div className="min-h-[415px] overflow-x-auto">
            <ActivityTable activities={activities} />
          </div>
        </Panel>
        <Panel title="待办事项" actions={<SmallButton>批量审批</SmallButton>}>
          <TodoList />
        </Panel>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,.8fr)]">
        <Panel title="活动日历" actions={<SmallButton>月视图</SmallButton>}>
          <Calendar />
        </Panel>
        <Panel title="数据趋势" actions={<StatusPill status="已发布">实时汇总</StatusPill>}>
          <TrendChart />
        </Panel>
      </div>
    </>
  );
}

function Panel({ title, actions, children }: { title: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-lg border border-line bg-white shadow-panel">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-[15px]">
        <h2 className="panel-title m-0 text-[17px] font-bold text-slate-950">{title}</h2>
        {actions}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

function Tabs<T extends string>({
  value,
  items,
  onChange
}: {
  value: T;
  items: [T, string][];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex gap-1.5 overflow-x-auto rounded-lg border border-line bg-slate-50 p-1">
      {items.map(([itemValue, label]) => (
        <button
          key={itemValue}
          type="button"
          className={`tab-btn min-h-8 whitespace-nowrap rounded-md px-3 text-muted ${
            value === itemValue ? "bg-white text-brand-600 shadow-sm" : ""
          }`}
          onClick={() => onChange(itemValue)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function ActivityTable({ activities }: { activities: Activity[] }) {
  return (
    <table className="w-full border-collapse text-[13px] max-md:min-w-[680px]">
      <thead>
        <tr>
          {["活动名称", "类型", "省份", "负责人", "状态", "操作"].map((head) => (
            <th key={head} className="border-b border-line bg-slate-50 px-2.5 py-3 text-left font-bold text-muted">
              {head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {activities.map((activity) => (
          <tr key={`${activity.name}-${activity.owner}`} className="hover:bg-slate-50">
            <td className="border-b border-line px-2.5 py-3">{activity.name}</td>
            <td className="border-b border-line px-2.5 py-3">{activity.type}</td>
            <td className="border-b border-line px-2.5 py-3">{activity.province}</td>
            <td className="border-b border-line px-2.5 py-3">{activity.owner}</td>
            <td className="border-b border-line px-2.5 py-3">
              <StatusPill status={activity.status}>{activity.status}</StatusPill>
            </td>
            <td className="border-b border-line px-2.5 py-3">
              <SmallButton>查看</SmallButton>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TodoList() {
  return (
    <div className="grid gap-3">
      {todos.map((todo) => (
        <div key={todo.title} className="grid grid-cols-[10px_1fr_auto] items-start gap-2.5 border-b border-line pb-3">
          <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-brand-500" />
          <p className="task-title m-0 text-[13px] leading-snug">
            {todo.title}
            <span className="task-meta mt-1 block text-xs text-muted">{todo.meta}</span>
          </p>
          <SmallButton>{todo.action}</SmallButton>
        </div>
      ))}
    </div>
  );
}

function Calendar() {
  return (
    <div className="grid w-full grid-cols-7 gap-1.5 max-md:min-w-[520px]">
      {Array.from({ length: 35 }, (_, index) => {
        const day = index + 1;
        const count = calendarCounts[day];
        return (
          <div
            key={day}
            className={`calendar-day relative h-[58px] rounded-lg border p-2 text-xs ${
              count ? "border-[#97c7ff] bg-brand-50 font-bold text-brand-600" : "border-line bg-white text-slate-700"
            }`}
          >
            {day <= 31 ? day : ""}
            {count ? (
              <span className="absolute bottom-1.5 right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-600 px-1 text-[11px] text-white">
                {count}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function TrendChart() {
  return (
    <div className="grid gap-3">
      {trendRows.map((row) => (
        <div key={row.label} className="trend-row grid grid-cols-[82px_1fr_44px] items-center gap-2.5 text-[13px]">
          <span>{row.label}</span>
          <div className="trend-track h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-brand-500" style={{ width: row.width }} />
          </div>
          <b>{row.value}</b>
        </div>
      ))}
    </div>
  );
}

function TeamPage() {
  return (
    <Panel
      title="招生队伍管理"
      actions={<StaticTabs labels={["招生人员", "招生组", "调用申请", "登录历史"]} />}
    >
      <FormGrid
        fields={[
          ["姓名", "例如：王老师"],
          ["手机号", "用于网页端登录"],
          ["招生组", "山东招生组"],
          ["组内角色", "招生老师"],
          ["主部门", "招生办公室"],
          ["工号", "A2026001"]
        ]}
      />
      <SimpleTable
        className="mt-4"
        heads={["姓名", "手机号", "部门", "招生组", "角色", "账号", "二维码"]}
        rows={[
          ["赵明", "138****0921", "招生办公室", "山东招生组", "组长", <StatusPill key="s1" status="已发布">启用</StatusPill>, <SmallButton key="b1">查看</SmallButton>],
          ["李青", "136****8817", "信息学院", "河南招生组", "招生老师", <StatusPill key="s2" status="已发布">启用</StatusPill>, <SmallButton key="b2">查看</SmallButton>],
          ["陈雨", "139****4472", "材料学院", "河北招生组", "招生老师", <StatusPill key="s3" status="草稿">禁用</StatusPill>, <SmallButton key="b3">生成</SmallButton>]
        ]}
      />
    </Panel>
  );
}

function ActivitiesPage() {
  return (
    <Panel
      title="招生活动管理"
      actions={<StaticTabs labels={["线下活动", "线上活动", "媒体亮相", "宣传动态", "咨询群", "活动认领"]} />}
    >
      <div className="grid gap-3 md:grid-cols-3">
        <InputBlock label="活动名称" value="重点中学招生宣讲会" />
        <InputBlock label="活动地点" value="济南市实验中学" />
        <InputBlock label="活动类型" value="线下活动" />
        <InputBlock label="所属省份" value="山东" />
        <InputBlock label="负责人" value="赵明" />
        <InputBlock label="审批流程" value="组长审批 - 招办审批" />
        <div className="md:col-span-3">
          <label className="mb-1.5 block text-xs font-bold text-muted">活动成果</label>
          <textarea
            className="min-h-[76px] w-full resize-y rounded-lg border border-line bg-white px-2.5 py-2"
            placeholder="可记录到场人数、咨询热点、照片材料、快递信息等"
          />
        </div>
      </div>
    </Panel>
  );
}

function VolunteerPage() {
  return (
    <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,.8fr)]">
      <Panel title="志愿者回母校活动" actions={<PrimarySmallButton>发布活动</PrimarySmallButton>}>
        <SimpleTable
          heads={["活动名称", "报名时间", "应用配置", "报名", "状态"]}
          rows={[
            ["寒假回母校宣传活动", "2026-01-05 至 2026-01-20", "报名、动态、总结、退出", "486 组", <StatusPill key="v1" status="已发布">已发布</StatusPill>],
            ["优秀学子返校分享", "2026-03-01 至 2026-03-15", "报名、材料反馈、通知公告", "128 组", <StatusPill key="v2" status="配置中">配置中</StatusPill>]
          ]}
        />
      </Panel>
      <Panel title="应用开关" actions={<StatusPill status="草稿">网页模拟</StatusPill>}>
        <MiniCardGrid
          items={[
            ["活动报名", "报名资料、组员信息、生源省份与毕业高中校验。"],
            ["宣传动态", "学生提交图文动态，老师和管理员审核查看。"],
            ["活动总结", "总结报告、附件材料、导出文件包。"],
            ["通知公告", "按栏目发布活动通知和重要提醒。"]
          ]}
        />
      </Panel>
    </div>
  );
}

function ResourcesPage() {
  return (
    <Panel title="协同资源共享" actions={<PrimarySmallButton>上传资料</PrimarySmallButton>}>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {[
          ["宣传资料", "报考指南、招生宣传片、PPT、PDF 在线浏览与发布撤销。"],
          ["培训资料", "招生政策、咨询话术、业务培训视频，支持老师共建。"],
          ["慕课资源", "按学院、专业、课程分类展示，辅助招生宣传。"],
          ["招生组联系方式", "面向招生人员统一维护省份、组别和咨询电话。"],
          ["专家库", "专家照片、研究方向、可咨询专业和联系方式。"],
          ["知识问答", "招生人员提问、回答和沉淀高频问题。"]
        ].map(([title, desc]) => (
          <div key={title} className="min-h-28 rounded-lg border border-line bg-white p-3.5">
            <b className="mb-2 block">{title}</b>
            <p className="m-0 text-xs leading-relaxed text-muted">{desc}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function DataPage() {
  return (
    <Panel
      title="招生数据汇总"
      actions={<StaticTabs labels={["录取分数", "专业分数", "招生计划", "生源中学", "新生名单"]} />}
    >
      <SimpleTable
        heads={["年份", "省份", "科类", "专业", "最低分", "计划数", "录取数"]}
        rows={[
          ["2025", "山东", "综合改革", "计算机类", "628", "42", "42"],
          ["2025", "河南", "理工", "电子信息类", "612", "36", "36"],
          ["2025", "河北", "物理类", "材料类", "598", "28", "28"]
        ]}
      />
    </Panel>
  );
}

function OfficePage() {
  return (
    <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,.8fr)]">
      <Panel title="高效办公" actions={<PrimarySmallButton>提交报销</PrimarySmallButton>}>
        <SimpleTable
          heads={["事项", "提交人", "金额/结果", "流程状态", "操作"]}
          rows={[
            ["济南宣讲差旅报销", "赵明", "2,860 元", <StatusPill key="o1" status="待招办审批">待招办审批</StatusPill>, <SmallButton key="ob1">审批</SmallButton>],
            ["2026 招生总结", "河南招生组", "已上传附件", <StatusPill key="o2" status="已归档">已归档</StatusPill>, <SmallButton key="ob2">查看</SmallButton>],
            ["招生业务考试", "李青", "92 分", <StatusPill key="o3" status="通过">通过</StatusPill>, <SmallButton key="ob3">答卷</SmallButton>]
          ]}
        />
      </Panel>
      <Panel title="开票信息" actions={<SmallButton>编辑</SmallButton>}>
        <MiniCardGrid
          oneColumn
          items={[
            ["学校名称", "某某大学"],
            ["纳税人识别号", "911100000000000000"],
            ["开户行及账号", "中国银行某某支行 1000 0000 0000"]
          ]}
        />
      </Panel>
    </div>
  );
}

function StudentsPage() {
  return (
    <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,.8fr)]">
      <Panel title="潜在生源管理" actions={<PrimarySmallButton>新增学生</PrimarySmallButton>}>
        <SimpleTable
          heads={["姓名", "省份", "中学", "意向专业", "来源", "最近回访"]}
          rows={[
            ["刘同学", "山东", "济南市实验中学", "计算机类", "扫码登记", "2026-05-06"],
            ["王同学", "河南", "郑州外国语学校", "电子信息类", "活动录入", "2026-05-03"],
            ["张同学", "河北", "衡水中学", "材料类", "后台新增", "2026-04-28"]
          ]}
        />
      </Panel>
      <Panel title="回访记录" actions={<SmallButton>新增回访</SmallButton>}>
        <div className="grid gap-3">
          {[
            ["刘同学家长咨询转专业政策", "赵明 / 电话回访 / 20 分钟"],
            ["王同学关注住宿和奖学金", "李青 / 微信回访 / 已发送资料"]
          ].map(([title, meta]) => (
            <div key={title} className="grid grid-cols-[10px_1fr_auto] items-start gap-2.5 border-b border-line pb-3">
              <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-brand-500" />
              <p className="task-title m-0 text-[13px] leading-snug">
                {title}
                <span className="task-meta mt-1 block text-xs text-muted">{meta}</span>
              </p>
              <SmallButton>详情</SmallButton>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function NoticesPage() {
  return (
    <Panel title="通知公告管理" actions={<PrimarySmallButton>新建公告</PrimarySmallButton>}>
      <SimpleTable
        heads={["标题", "栏目", "发布范围", "发布时间", "状态"]}
        rows={[
          ["关于开展 2026 年招生宣传培训的通知", "培训通知", "全部招生人员", "2026-05-08", <StatusPill key="n1" status="已发布">已发布</StatusPill>],
          ["优秀招生组评选材料提交提醒", "评优评奖", "招生组组长", "2026-05-02", <StatusPill key="n2" status="待发布">待发布</StatusPill>]
        ]}
      />
    </Panel>
  );
}

function StaticTabs({ labels }: { labels: string[] }) {
  return (
    <div className="flex gap-1.5 overflow-x-auto rounded-lg border border-line bg-slate-50 p-1">
      {labels.map((label, index) => (
        <button
          key={label}
          type="button"
          className={`tab-btn min-h-8 whitespace-nowrap rounded-md px-3 ${index === 0 ? "bg-white text-brand-600 shadow-sm" : "text-muted"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function FormGrid({ fields }: { fields: [string, string][] }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {fields.map(([label, placeholder]) => (
        <InputBlock key={label} label={label} value={placeholder} />
      ))}
    </div>
  );
}

function InputBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold text-muted">{label}</label>
      <input className="min-h-[38px] w-full rounded-lg border border-line bg-white px-2.5 py-2" defaultValue={value} />
    </div>
  );
}

function MiniCardGrid({ items, oneColumn = false }: { items: [string, string][]; oneColumn?: boolean }) {
  return (
    <div className={`grid gap-3 ${oneColumn ? "grid-cols-1" : "md:grid-cols-2"}`}>
      {items.map(([title, desc]) => (
        <div key={title} className="rounded-lg border border-line bg-white p-3">
          <strong className="block text-[15px]">{title}</strong>
          <span className="mt-1.5 block text-xs leading-relaxed text-muted">{desc}</span>
        </div>
      ))}
    </div>
  );
}

function SimpleTable({
  heads,
  rows,
  className = ""
}: {
  heads: string[];
  rows: React.ReactNode[][];
  className?: string;
}) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full border-collapse text-[13px] max-md:min-w-[720px]">
        <thead>
          <tr>
            {heads.map((head) => (
              <th key={head} className="border-b border-line bg-slate-50 px-2.5 py-3 text-left font-bold text-muted">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="hover:bg-slate-50">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="border-b border-line px-2.5 py-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusPill({ status, children }: { status: Status; children: React.ReactNode }) {
  return (
    <span className={`status-pill inline-flex min-h-6 items-center rounded-full px-2 text-xs font-bold ${statusClass(status)}`}>
      {children}
    </span>
  );
}

function SmallButton({ children }: { children: React.ReactNode }) {
  return (
    <button className="btn btn-small min-h-[30px] whitespace-nowrap rounded-lg border border-line bg-white px-2.5 text-xs text-ink">
      {children}
    </button>
  );
}

function PrimarySmallButton({ children }: { children: React.ReactNode }) {
  return (
    <button className="btn btn-small min-h-[30px] whitespace-nowrap rounded-lg border border-brand-600 bg-brand-600 px-2.5 text-xs text-white">
      {children}
    </button>
  );
}
