"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  fetchEvents as apiFetchEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  type TimelineEvent,
} from "@/lib/api";

const emptyForm: Omit<TimelineEvent, "id" | "created_at" | "updated_at"> = {
  date: "",
  title: "",
  description: "",
  image: "",
  type: "past",
};

export default function AdminPage() {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await apiFetchEvents();
      setEvents(data);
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
      // 图片字段为空时转为 null，让 API 清空该字段
      if (!payload.image) payload.image = null;
      if (editingId) {
        await updateEvent(editingId, payload);
      } else {
        await createEvent(payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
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
      loadEvents();
    } catch (err) {
      console.error("Delete error:", err);
      alert("删除失败，请重试");
    }
  };

  const handleNew = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "#1c1c1e", color: "#e0e0e0" }}
    >
      {/* Header */}
      <motion.header
        className="text-center pt-8 pb-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1
          className="text-2xl font-light tracking-widest"
          style={{ color: "#787878" }}
        >
          管理后台
        </h1>
        <p
          className="text-xs mt-1 tracking-wider"
          style={{ color: "#666" }}
        >
          时间线事件管理
        </p>
      </motion.header>

      <motion.div
        className="w-12 h-px mx-auto mb-6"
        style={{ backgroundColor: "#78787844" }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.5 }}
      />

      <div className="flex-1 px-4 md:px-8 max-w-4xl w-full mx-auto pb-8">
        {/* Actions */}
        <div className="flex justify-between items-center mb-6">
          <span className="text-sm" style={{ color: "#999" }}>
            {loading ? "加载中..." : `共 ${events.length} 个事件`}
          </span>
          <motion.button
            onClick={handleNew}
            className="px-4 py-2 text-sm rounded-lg cursor-pointer"
            style={{
              backgroundColor: "#787878",
              color: "#1c1c1e",
            }}
            whileHover={{ opacity: 0.85 }}
            whileTap={{ scale: 0.97 }}
          >
            + 新建事件
          </motion.button>
        </div>

        {/* Form Modal */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCancel}
            >
              <motion.div
                className="rounded-xl p-6 w-full max-w-lg shadow-2xl"
                style={{
                  backgroundColor: "#2c2c2e",
                  border: "1px solid #787878",
                }}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
              >
                <h2
                  className="text-lg font-medium mb-4"
                  style={{ color: "#787878" }}
                >
                  {editingId ? "编辑事件" : "新建事件"}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs mb-1" style={{ color: "#999" }}>
                      日期 *
                    </label>
                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      required
                      className="w-full px-3 py-2 rounded-lg text-sm"
                      style={{
                        backgroundColor: "#3c3c3e",
                        color: "#e0e0e0",
                        border: "1px solid #555",
                        outline: "none",
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs mb-1" style={{ color: "#999" }}>
                      标题 *
                    </label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      required
                      placeholder="输入事件标题"
                      className="w-full px-3 py-2 rounded-lg text-sm"
                      style={{
                        backgroundColor: "#3c3c3e",
                        color: "#e0e0e0",
                        border: "1px solid #555",
                        outline: "none",
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs mb-1" style={{ color: "#999" }}>
                      描述 *
                    </label>
                    <textarea
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      required
                      rows={3}
                      placeholder="输入事件描述"
                      className="w-full px-3 py-2 rounded-lg text-sm resize-none"
                      style={{
                        backgroundColor: "#3c3c3e",
                        color: "#e0e0e0",
                        border: "1px solid #555",
                        outline: "none",
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs mb-1" style={{ color: "#999" }}>
                      图片链接
                    </label>
                    <input
                      type="url"
                      value={form.image || ""}
                      onChange={(e) =>
                        setForm({ ...form, image: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full px-3 py-2 rounded-lg text-sm"
                      style={{
                        backgroundColor: "#3c3c3e",
                        color: "#e0e0e0",
                        border: "1px solid #555",
                        outline: "none",
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs mb-1" style={{ color: "#999" }}>
                      类型
                    </label>
                    <select
                      value={form.type}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          type: e.target.value as "past" | "future",
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg text-sm"
                      style={{
                        backgroundColor: "#3c3c3e",
                        color: "#e0e0e0",
                        border: "1px solid #555",
                        outline: "none",
                      }}
                    >
                      <option value="past">已发生</option>
                      <option value="future">规划中</option>
                    </select>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="flex-1 py-2 rounded-lg text-sm cursor-pointer"
                      style={{
                        backgroundColor: "#3c3c3e",
                        color: "#999",
                        border: "1px solid #555",
                      }}
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 rounded-lg text-sm cursor-pointer"
                      style={{
                        backgroundColor: "#787878",
                        color: "#1c1c1e",
                      }}
                    >
                      {editingId ? "保存修改" : "创建事件"}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Event List */}
        {loading ? (
          <div className="text-center py-20 text-sm" style={{ color: "#666" }}>
            加载中...
          </div>
        ) : (
          <motion.div className="space-y-3">
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                className="rounded-xl p-4 flex items-start gap-4"
                style={{
                  backgroundColor: "#2c2c2e",
                  border: "1px solid #78787822",
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
              >
                {/* Date badge */}
                <div
                  className="flex-shrink-0 w-20 text-center py-1 rounded-lg"
                  style={{
                    backgroundColor: "#3c3c3e",
                    border: "1px solid #78787844",
                  }}
                >
                  <span className="text-xs" style={{ color: "#787878" }}>
                    {event.date}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3
                    className="text-sm font-medium mb-0.5"
                    style={{ color: "#e0e0e0" }}
                  >
                    {event.title}
                  </h3>
                  <p
                    className="text-xs line-clamp-2"
                    style={{ color: "#999" }}
                  >
                    {event.description}
                  </p>
                  <span
                    className="inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded"
                    style={{
                      backgroundColor: event.type === "past" ? "#4CAF5022" : "#2196F322",
                      color: event.type === "past" ? "#4CAF50" : "#2196F3",
                    }}
                  >
                    {event.type === "past" ? "已发生" : "规划中"}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex-shrink-0 flex gap-2">
                  <button
                    onClick={() => handleEdit(event)}
                    className="px-3 py-1.5 text-xs rounded-lg cursor-pointer"
                    style={{
                      backgroundColor: "#3c3c3e",
                      color: "#787878",
                      border: "1px solid #555",
                    }}
                  >
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(event.id)}
                    className="px-3 py-1.5 text-xs rounded-lg cursor-pointer"
                    style={{
                      backgroundColor: "#F4433622",
                      color: "#F44336",
                      border: "1px solid #F4433644",
                    }}
                  >
                    删除
                  </button>
                </div>
              </motion.div>
            ))}

            {events.length === 0 && (
              <div className="text-center py-20 text-sm" style={{ color: "#666" }}>
                暂无事件，点击 "+ 新建事件" 添加
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <motion.footer
        className="text-center py-4 text-xs flex-shrink-0"
        style={{ color: "#78787844" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <a
          href="/"
          className="hover:underline"
          style={{ color: "#78787888" }}
        >
          ← 返回时间线
        </a>
      </motion.footer>
    </div>
  );
}
