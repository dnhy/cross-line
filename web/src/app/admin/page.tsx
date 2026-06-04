"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  fetchEvents as apiFetchEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  type TimelineEvent,
} from "@/lib/api";
import Calendar from "@/components/Calendar";
import { getCache, setCache, clearCache } from "@/lib/cache";

const emptyForm: Omit<TimelineEvent, "id" | "created_at" | "updated_at"> = {
  date: "",
  title: "",
  description: "",
  image: "",
  type: "past",
};

export default function AdminPage() {
  const [events, setEvents] = useState<TimelineEvent[]>(
    () => getCache<TimelineEvent[]>("adminEvents") ?? [],
  );
  const [loading, setLoading] = useState(
    () => !getCache("adminEvents"),
  );
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [filterDate, setFilterDate] = useState<string | null>(null);

  const eventDates = useMemo(
    () => events.map((e) => e.date),
    [events],
  );

  const filteredEvents = useMemo(
    () =>
      filterDate
        ? events.filter((e) => e.date === filterDate)
        : events,
    [events, filterDate],
  );

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await apiFetchEvents();
      setEvents(data);
      setCache("adminEvents", data);
    } catch (err) {
      console.error("Failed to fetch events:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: Record<string, unknown> = { ...form };
      if (!payload.image) payload.image = null;
      if (editingId) {
        await updateEvent(editingId, payload);
      } else {
        await createEvent(payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      clearCache("adminEvents");
      loadEvents();
    } catch (err) {
      console.error("Submit error:", err);
      alert("操作失败，请重试");
    }
  };

  const handleEdit = (event: TimelineEvent) => {
    setForm({
      date: event.date,
      title: event.title,
      description: event.description,
      image: event.image || "",
      type: event.type,
    });
    setEditingId(event.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("确定要删除这个事件吗？")) return;
    try {
      await deleteEvent(id);
      clearCache("adminEvents");
      loadEvents();
    } catch (err) {
      console.error("Delete error:", err);
      alert("删除失败，请重试");
    }
  };

  const handleNew = () => {
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    const useDate = filterDate || "";
    const autoType =
      useDate && useDate <= todayStr ? "past" as const : "future" as const;
    setForm({ ...emptyForm, date: useDate, type: autoType });
    setEditingId(null);
    setShowForm(true);
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#121214] text-[#e3e3e6] font-sans selection:bg-[#444] selection:text-white">
      {/* Header */}
      <motion.header
        className="text-center pt-16 pb-8"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-2xl font-semibold tracking-widest text-[#e4e4e7]">
          管理后台
        </h1>
        <p className="text-sm mt-2 tracking-wider text-[#71717a]">
          时间线事件管理后台
        </p>
      </motion.header>

      <motion.div
        className="w-12 h-[2px] mx-auto mb-12 bg-[#3f3f46]"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.3 }}
      />

      {/* Main Content Area - Centered Wrapper */}
      <div className="flex-1 px-5 sm:px-6 md:px-8 pb-24">
        <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">

        {/* Left Column: Event List */}
        <div className="flex flex-col items-stretch min-w-0">
        
        {/* Actions Bar */}
        <div className="flex justify-between items-center mb-8 bg-[#1a1a1e] py-4 px-5 sm:px-6 rounded-xl border border-[#27272a] shadow-sm">
          <span className="text-sm font-medium text-[#a1a1aa]">
            {loading
              ? "数据同步中..."
              : filterDate
                ? `筛选结果: ${filteredEvents.length} / ${events.length} 个事件`
                : `共 ${events.length} 个历史事件`}
          </span>
          <motion.button
            onClick={handleNew}
            className="px-5 py-2.5 text-sm font-medium rounded-lg cursor-pointer bg-[#e4e4e7] text-[#18181b] hover:bg-white transition-colors shadow-md"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
          >
            + 新建事件
          </motion.button>
        </div>

        {/* Form Modal */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCancel}
            >
              <motion.div
                className="bg-[#1e1e22] border border-[#2d2d34] rounded-2xl p-7 w-full max-w-lg shadow-2xl overflow-hidden
                m-5"
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-[#f4f4f5]">
                    {editingId ? "编辑历史节点" : "新增历史节点"}
                  </h2>
                  <p className="text-sm text-[#71717a] mt-1">请填写事件的完整时空要素</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-[#a1a1aa]">
                      发生日期 <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      required
                      className="w-full px-4 py-2.5 bg-[#141416] border border-[#2d2d34] rounded-lg text-base text-white focus:border-[#71717a] focus:ring-1 focus:ring-[#71717a] outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-[#a1a1aa]">
                      事件主题 <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      required
                      placeholder="输入清晰的标题"
                      className="w-full px-4 py-2.5 bg-[#141416] border border-[#2d2d34] rounded-lg text-base text-white placeholder-[#52525b] focus:border-[#71717a] focus:ring-1 focus:ring-[#71717a] outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-[#a1a1aa]">
                      详细描述
                    </label>
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      rows={4}
                      placeholder="叙述该时间节点发生的具体内容（选填）..."
                      className="w-full px-4 py-2.5 bg-[#141416] border border-[#2d2d34] rounded-lg text-base text-white placeholder-[#52525b] focus:border-[#71717a] focus:ring-1 focus:ring-[#71717a] outline-none transition-all resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-[#a1a1aa]">
                      媒体映像 (选填)
                    </label>
                    <input
                      type="url"
                      value={form.image || ""}
                      onChange={(e) => setForm({ ...form, image: e.target.value })}
                      placeholder="https:// 图像或外链资源"
                      className="w-full px-4 py-2.5 bg-[#141416] border border-[#2d2d34] rounded-lg text-base text-white placeholder-[#52525b] focus:border-[#71717a] focus:ring-1 focus:ring-[#71717a] outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-[#a1a1aa]">
                      节点属性
                    </label>
                    <select
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value as "past" | "future" })}
                      className="w-full px-4 py-2.5 bg-[#141416] border border-[#2d2d34] rounded-lg text-base text-white focus:border-[#71717a] outline-none transition-all appearance-none"
                    >
                      <option value="past">已发生 (Past)</option>
                      <option value="future">规划中 (Future)</option>
                    </select>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="flex-1 py-2.5 bg-transparent hover:bg-[#27272a] border border-[#2d2d34] text-[#a1a1aa] hover:text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                    >
                      取消返回
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-[#e4e4e7] hover:bg-white text-[#18181b] text-sm font-medium rounded-lg transition-colors cursor-pointer shadow-md"
                    >
                      {editingId ? "确认修改" : "发布节点"}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Event List */}
        {loading ? (
          <div className="text-center py-28 sm:py-36 text-sm tracking-widest text-[#52525b] animate-pulse rounded-xl border border-dashed border-[#232326] bg-[#141416]/30">
            正在读取时间线序列...
          </div>
        ) : (
          <motion.div className="space-y-4 sm:space-y-5">
            {filteredEvents.length > 0
              ? filteredEvents.map((event, index) => (
              <motion.div
                key={event.id}
                className="group bg-[#1a1a1e] hover:bg-[#1e1e22] border border-[#232326] hover:border-[#3f3f46] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6 transition-all duration-200 shadow-sm"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02 }}
              >
                {/* Left: Date Tag */}
                <div className="flex sm:flex-col items-center justify-center flex-shrink-0 w-full sm:w-28 py-2 bg-[#141416] rounded-lg border border-[#27272a] text-center">
                  <span className="text-xs font-mono font-medium tracking-tight text-[#f4f4f5]">
                    {event.date}
                  </span>
                </div>

                {/* Center: Info Content */}
                <div className="flex-1 min-w-0 w-full">
                  <div className="flex items-center gap-3 mb-1.5">
                    <h3 className="text-base font-semibold text-[#f4f4f5] truncate">
                      {event.title}
                    </h3>
                    <span
                      className="text-[10px] px-2 py-0.5 rounded-md font-semibold tracking-wide flex-shrink-0"
                      style={{
                        backgroundColor: event.type === "past" ? "rgba(16, 185, 129, 0.1)" : "rgba(14, 165, 233, 0.1)",
                        color: event.type === "past" ? "#34d399" : "#38bdf8",
                      }}
                    >
                      {event.type === "past" ? "已发生" : "规划中"}
                    </span>
                  </div>
                  <p className="text-sm text-[#a1a1aa] leading-relaxed line-clamp-2 group-hover:text-[#d4d4d8] transition-colors">
                    {event.description}
                  </p>
                </div>

                {/* Right: Operational Buttons */}
                <div className="w-full sm:w-auto flex-shrink-0 flex justify-end gap-2.5 pt-3 sm:pt-0 border-t border-[#27272a]/40 sm:border-0">
                  <button
                    onClick={() => handleEdit(event)}
                    className="px-3.5 py-2 text-xs font-medium rounded-md bg-[#242428] text-[#a1a1aa] hover:text-white hover:bg-[#2d2d32] border border-[#2d2d34] transition-colors cursor-pointer"
                  >
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(event.id)}
                    className="px-3.5 py-2 text-xs font-medium rounded-md bg-red-950/20 text-red-400 hover:text-red-300 hover:bg-red-950/40 border border-red-900/30 transition-colors cursor-pointer"
                  >
                    删除
                  </button>
                </div>
              </motion.div>
              ))
              : events.length === 0
              ? (
              <div className="text-center py-28 text-sm text-[#52525b] tracking-wider border border-dashed border-[#27272a] rounded-xl bg-[#141416]/50 px-6">
                暂无历史事件，点击上方 "新建事件" 开始添加
              </div>
              )
              : (
              <div className="text-center py-28 text-sm text-[#52525b] tracking-wider border border-dashed border-[#27272a] rounded-xl bg-[#141416]/50 px-6">
                该日期暂无事件，请选择其他日期
              </div>
              )}
          </motion.div>
        )}
        </div>{/* end left column */}

        {/* Right Column: Calendar */}
        <div className="lg:sticky lg:top-8 self-start">
          <Calendar
            eventDates={eventDates}
            selectedDate={filterDate}
            onSelectDate={setFilterDate}
          />
        </div>

      </div>{/* end grid */}
      </div>{/* end main wrapper */}

      {/* Footer */}
      <motion.footer
        className="text-center py-8 border-t border-[#1a1a1e] bg-[#141416] text-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <a
          href="/"
          className="text-[#52525b] hover:text-[#a1a1aa] transition-colors inline-flex items-center gap-1.5"
        >
          <span>←</span> 返回主时间线大厅
        </a>
      </motion.footer>
    </div>
  );
}