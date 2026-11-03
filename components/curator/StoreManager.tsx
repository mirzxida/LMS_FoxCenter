"use client";

import { useState, type FormEvent } from "react";
import {
  ShoppingBag,
  Plus,
  Package,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  Search,
  Filter,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { FoxCoin, FoxCoinIcon } from "@/components/ui/FoxCoin";
import { formatDate, formatTime } from "@/lib/utils";
import {
  CuratorStoreItem,
  CuratorStoreOrder,
  OrderStatus,
} from "@/lib/curator-mock-data";

interface StoreManagerProps {
  items: CuratorStoreItem[];
  orders: CuratorStoreOrder[];
  onAddItem: (newItem: CuratorStoreItem) => void;
  onFulfillOrder: (orderId: string) => void;
  onCancelOrder: (orderId: string) => void;
  onRestockItem: (itemId: string, addQuantity: number) => void;
}

export function StoreManager({
  items,
  orders,
  onAddItem,
  onFulfillOrder,
  onCancelOrder,
  onRestockItem,
}: StoreManagerProps) {
  const [subTab, setSubTab] = useState<"orders" | "catalog">("orders");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("pending");
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New item form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priceFoxes, setPriceFoxes] = useState<number>(50);
  const [stockQuantity, setStockQuantity] = useState<number>(10);

  // Order confirmation modal state
  const [confirmOrderAction, setConfirmOrderAction] = useState<{
    order: CuratorStoreOrder;
    action: "fulfill" | "cancel";
  } | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCreateItem = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || priceFoxes <= 0 || stockQuantity < 0) return;

    const newItem: CuratorStoreItem = {
      id: `item-${Date.now().toString().slice(-4)}`,
      title: title.trim(),
      description: description.trim() || "Фирменная атрибутика Fox Center",
      priceFoxes,
      stockQuantity,
      isActive: true,
    };

    onAddItem(newItem);
    setIsAddItemModalOpen(false);
    showToast(`Товар "${newItem.title}" добавлен в каталог!`);

    // Reset
    setTitle("");
    setDescription("");
    setPriceFoxes(50);
    setStockQuantity(10);
  };

  const handleExecuteOrderAction = () => {
    if (!confirmOrderAction) return;
    const { order, action } = confirmOrderAction;

    if (action === "fulfill") {
      onFulfillOrder(order.id);
      showToast(`✓ Заказ #${order.id.slice(-4)} выдан! ${order.priceFoxes} FX окончательно списаны со счета студента.`);
    } else {
      onCancelOrder(order.id);
      showToast(`✕ Заказ #${order.id.slice(-4)} отменен! ${order.priceFoxes} FX возвращены на баланс студента.`);
    }

    setConfirmOrderAction(null);
  };

  // Filter orders
  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter === "all") return true;
    return o.status === orderStatusFilter;
  });

  const pendingOrdersCount = orders.filter((o) => o.status === "pending").length;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-3 duration-200">
          <Sparkles className="w-4 h-4 text-accent" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Sub-Tabs & Add Button */}
      <div className="bg-white p-4 rounded-card border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl text-xs font-semibold w-full sm:w-auto">
          <button
            onClick={() => setSubTab("orders")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              subTab === "orders"
                ? "bg-white text-primary font-bold shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Очередь заказов</span>
            {pendingOrdersCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-accent text-white text-[10px] flex items-center justify-center font-bold">
                {pendingOrdersCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setSubTab("catalog")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              subTab === "catalog"
                ? "bg-white text-primary font-bold shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Каталог товаров ({items.length})</span>
          </button>
        </div>

        {subTab === "catalog" && (
          <Button
            variant="accent"
            size="md"
            onClick={() => setIsAddItemModalOpen(true)}
            className="font-bold gap-2 shrink-0 shadow-md shadow-orange-500/20 text-xs w-full sm:w-auto"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Добавить товар в каталог</span>
          </Button>
        )}
      </div>

      {/* ================= SUB-TAB 1: ORDERS FULFILLMENT QUEUE ================= */}
      {subTab === "orders" && (
        <div className="space-y-4">
          {/* Order status filter */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Фильтр заказов:
              </span>
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  onClick={() => setOrderStatusFilter("pending")}
                  className={`px-3 py-1 rounded-md font-bold transition-all ${
                    orderStatusFilter === "pending"
                      ? "bg-amber-100 text-amber-900 border border-amber-300"
                      : "bg-white text-slate-600 border border-slate-200"
                  }`}
                >
                  Ожидают выдачи ({pendingOrdersCount})
                </button>
                <button
                  onClick={() => setOrderStatusFilter("completed")}
                  className={`px-3 py-1 rounded-md font-bold transition-all ${
                    orderStatusFilter === "completed"
                      ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                      : "bg-white text-slate-600 border border-slate-200"
                  }`}
                >
                  Выданные
                </button>
                <button
                  onClick={() => setOrderStatusFilter("all")}
                  className={`px-3 py-1 rounded-md font-bold transition-all ${
                    orderStatusFilter === "all"
                      ? "bg-slate-200 text-slate-900"
                      : "bg-white text-slate-600 border border-slate-200"
                  }`}
                >
                  Все заказы
                </button>
              </div>
            </div>
            <span className="text-xs text-slate-500">{filteredOrders.length} заказов</span>
          </div>

          {/* Orders Table */}
          <Card className="border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
                    <th className="py-3.5 px-4">Заказ / Время</th>
                    <th className="py-3.5 px-4">Студент</th>
                    <th className="py-3.5 px-4">Товар</th>
                    <th className="py-3.5 px-4 text-center">Стоимость</th>
                    <th className="py-3.5 px-4">Статус</th>
                    <th className="py-3.5 px-4 text-right">Действие куратора</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-slate-400 text-xs">
                        Нет заказов с выбранным статусом.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const isPending = order.status === "pending";

                      return (
                        <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                          {/* Order ID & Time */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-mono font-bold text-slate-900">
                              #{order.id.slice(-6)}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {formatDate(order.createdAt)} в {formatTime(order.createdAt)}
                            </div>
                          </td>

                          {/* Student */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-bold text-slate-900">{order.studentName}</div>
                            <div className="text-xs text-primary font-medium">
                              {order.studentGrade} класс
                            </div>
                          </td>

                          {/* Item */}
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-slate-900">{order.itemTitle}</div>
                          </td>

                          {/* Price */}
                          <td className="py-3.5 px-4 text-center whitespace-nowrap">
                            <FoxCoin amount={order.priceFoxes} size="sm" />
                          </td>

                          {/* Status */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {order.status === "pending" && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                Ожидает выдачи (Hold)
                              </span>
                            )}
                            {order.status === "completed" && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                Выдан студенту
                              </span>
                            )}
                            {order.status === "canceled" && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                <span className="w-2 h-2 rounded-full bg-rose-500" />
                                Отменен (Возврат)
                              </span>
                            )}
                          </td>

                          {/* Action Buttons: Выдать & Отмена */}
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            {isPending ? (
                              <div className="inline-flex items-center gap-2">
                                <Button
                                  variant="accent"
                                  size="sm"
                                  onClick={() =>
                                    setConfirmOrderAction({ order, action: "fulfill" })
                                  }
                                  className="h-8 px-3 text-xs font-bold shadow-xs"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                                  <span>Выдать</span>
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() =>
                                    setConfirmOrderAction({ order, action: "cancel" })
                                  }
                                  className="h-8 px-3 text-xs font-semibold"
                                >
                                  <XCircle className="w-3.5 h-3.5 mr-1" />
                                  <span>Отмена</span>
                                </Button>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400 italic">Обработан</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ================= SUB-TAB 2: CATALOG MANAGEMENT ================= */}
      {subTab === "catalog" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <Card
              key={item.id}
              className="border-slate-200 shadow-sm hover:border-primary/40 transition-all flex flex-col justify-between"
            >
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                    <FoxCoinIcon size={24} />
                  </div>
                  <FoxCoin amount={item.priceFoxes} size="md" />
                </div>

                <div>
                  <h4 className="text-base font-bold text-slate-900 leading-snug">{item.title}</h4>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">{item.description}</p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-400">Остаток на складе: </span>
                    <span
                      className={`font-mono font-bold ${
                        item.stockQuantity <= 3 ? "text-rose-600" : "text-slate-800"
                      }`}
                    >
                      {item.stockQuantity} шт.
                    </span>
                  </div>

                  <button
                    onClick={() => onRestockItem(item.id, 5)}
                    className="text-primary hover:text-primary-hover font-bold text-[11px] underline underline-offset-2"
                  >
                    +5 шт на склад
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* ================= MODAL: ADD PRODUCT TO CATALOG ================= */}
      <Modal
        isOpen={isAddItemModalOpen}
        onClose={() => setIsAddItemModalOpen(false)}
        title="Добавление товара в каталог магазина Foxes"
        description="Укажите название, описание, цену во внутренней валюте и стартовое количество на складе."
      >
        <form onSubmit={handleCreateItem} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Название товара <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Фирменная бейсболка Fox"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Описание товара
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Краткое описание для карточки в каталоге..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Цена в Foxes (FX) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                required
                value={priceFoxes}
                onChange={(e) => setPriceFoxes(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Количество на складе <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                required
                value={stockQuantity}
                onChange={(e) => setStockQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddItemModalOpen(false)}>
              Отмена
            </Button>
            <Button type="submit" variant="accent" size="md" className="font-bold">
              Сохранить товар
            </Button>
          </div>
        </form>
      </Modal>

      {/* ================= MODAL: ORDER CONFIRMATION ================= */}
      <Modal
        isOpen={!!confirmOrderAction}
        onClose={() => setConfirmOrderAction(null)}
        title={
          confirmOrderAction?.action === "fulfill"
            ? "Выдать заказ студенту?"
            : "Отменить заказ студента?"
        }
        description={
          confirmOrderAction?.action === "fulfill"
            ? "Товар будет списан со склада (-1 шт), а замороженная сумма Foxes будет окончательно списана с баланса студента."
            : "Заказ перейдет в статус «Отменен». Замороженные монеты Foxes будут немедленно возвращены на доступный баланс ученика."
        }
      >
        {confirmOrderAction && (
          <div className="space-y-4 pt-2 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Студент:</span>
                <span className="font-bold text-slate-900">
                  {confirmOrderAction.order.studentName} ({confirmOrderAction.order.studentGrade} класс)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Товар:</span>
                <span className="font-bold text-slate-900">{confirmOrderAction.order.itemTitle}</span>
              </div>
              <div className="flex justify-between items-center border-t border-slate-200 pt-2">
                <span className="text-slate-500">Сумма списания/возврата:</span>
                <FoxCoin amount={confirmOrderAction.order.priceFoxes} size="sm" />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setConfirmOrderAction(null)}>
                Назад
              </Button>
              <Button
                variant={confirmOrderAction.action === "fulfill" ? "accent" : "destructive"}
                size="md"
                onClick={handleExecuteOrderAction}
                className="font-bold"
              >
                {confirmOrderAction.action === "fulfill" ? "Подтвердить выдачу" : "Подтвердить отмену"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
