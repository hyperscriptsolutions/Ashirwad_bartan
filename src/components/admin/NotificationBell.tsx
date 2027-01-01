'use client';
import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api, getAdminToken } from '../../lib/api';

interface NotifRow {
  _id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export const NotificationBell: React.FC = () => {
  const { apiConnected, showToast } = useStore();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotifRow[]>([]);

  const load = async () => {
    if (!apiConnected || !getAdminToken()) return;
    try {
      const data = await api.get<{ notifications: NotifRow[] }>('/admin/notifications');
      setItems(data.notifications || []);
    } catch {
      // ignore if permission denied
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiConnected]);

  const unread = items.filter((n) => !n.isRead).length;

  const markAllRead = async () => {
    try {
      await api.put('/admin/notifications/read-all');
      setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
      showToast('All notifications marked read');
    } catch {
      // ignore
    }
  };

  const markOneRead = async (id: string) => {
    try {
      await api.put(`/admin/notifications/${id}/read`);
      setItems((prev) => prev.map((x) => (x._id === id ? { ...x, isRead: true } : x)));
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((s) => !s);
          if (!open) void load();
        }}
        aria-label="Notifications"
        className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E5DED4] bg-white text-[#333333] hover:bg-[#F6EAEC] hover:text-[#8B1E2D]"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#8B1E2D] px-1 text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-[#E5DED4] bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-[#E5DED4] bg-[#F8F5F0] px-4 py-2.5">
            <span className="font-display text-sm font-bold text-[#333333]">Notifications</span>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => void markAllRead()}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#8B1E2D] hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-[#F0EAE1] text-xs">
            {!apiConnected ? (
              <p className="p-4 text-center text-[#78716A]">Real-time order, payment & low-stock alerts activate when MongoDB backend is connected.</p>
            ) : items.length === 0 ? (
              <p className="p-4 text-center text-[#78716A]">You're all caught up!</p>
            ) : (
              items.map((n) => (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => void markOneRead(n._id)}
                  className={`block w-full cursor-pointer p-3 text-left transition-colors hover:bg-[#F8F5F0] ${n.isRead ? 'opacity-70' : 'bg-[#F6EAEC]/35'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#333333]">{n.title}</span>
                    {!n.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-[#8B1E2D]" />}
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#5C5550]">{n.message}</p>
                  <div className="mt-1 text-[10px] text-[#78716A]">{new Date(n.createdAt).toLocaleString('en-IN')}</div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
