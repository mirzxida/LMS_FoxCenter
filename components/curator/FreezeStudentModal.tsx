"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

interface Freeze {
  id: string;
  startDate: string; // ISO YYYY-MM-DD
  endDate: string;
  reason?: string;
  studentId?: string;
}

interface Props {
  studentId: string;
  isOpen: boolean;
  onClose: () => void;
  onFreezeCreated: (freeze: Freeze) => void;
}

export function FreezeStudentModal({
  studentId,
  isOpen,
  onClose,
  onFreezeCreated,
}: Props) {
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [error, setError] = useState<string>("");

  const reset = () => {
    setStartDate("");
    setEndDate("");
    setReason("");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setError("Укажите обе даты");
      return;
    }
    const diff = (new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24);
    if (diff < 3) {
      setError("Минимальная длительность заморозки – 3 дня");
      return;
    }

    try {
      const res = await fetch("/api/freezes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          startDate,
          endDate,
          reason,
        }),
      });
      const data = await res.json();
      if (data.success && data.freeze) {
        onFreezeCreated(data.freeze);
        reset();
        onClose();
      } else {
        setError(data.error || "Не удалось создать заморозку");
      }
    } catch (err) {
      console.error(err);
      setError("Сетевая ошибка при создании заморозки");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        reset();
        onClose();
      }}
      title="Создать заморозку студента"
      description="Выберите период заморозки (минимум 3 дня) и причину. После сохранения срок обучения будет автоматически продлен."
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Дата начала</label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Дата конца</label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border rounded"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Причина (необязательно)</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 border rounded"
          />
        </div>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => { reset(); onClose(); }}>Отмена</Button>
          <Button type="submit" variant="accent">Сохранить</Button>
        </div>
      </form>
    </Modal>
  );
}
