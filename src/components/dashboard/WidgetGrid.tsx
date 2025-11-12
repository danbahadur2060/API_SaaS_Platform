"use client";

import React, { useMemo, useState } from "react";
import { useDashboardLayout, type WidgetId } from "@/store/dashboardLayout";
import { Plus, GripVertical, Settings, X } from "lucide-react";
import { registry } from "./widgets/registry";

export default function WidgetGrid() {
  const { order, hidden, setOrder, showWidget, hideWidget, compact, toggleCompact, reset } =
    useDashboardLayout();
  const [editing, setEditing] = useState(false);
  const visibleWidgets = useMemo(
    () => order.filter((id) => !hidden[id]),
    [order, hidden]
  );

  const onDragStart = (e: React.DragEvent<HTMLDivElement>, id: WidgetId) => {
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>, targetId: WidgetId) => {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData("text/plain") as WidgetId;
    if (!draggedId || draggedId === targetId) return;
    const newOrder = [...visibleWidgets];
    const fromIdx = newOrder.indexOf(draggedId);
    const toIdx = newOrder.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    newOrder.splice(fromIdx, 1);
    newOrder.splice(toIdx, 0, draggedId);

    // Merge with hidden to preserve full list order
    const preserved = order.filter((id) => hidden[id]);
    setOrder([...newOrder, ...preserved]);
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            className={`btn ${editing ? "btn-secondary" : "btn-primary"}`}
            onClick={() => setEditing((v) => !v)}
            title={editing ? "Exit customize" : "Customize dashboard"}
          >
            <Settings className="w-4 h-4 mr-1" /> {editing ? "Done" : "Customize"}
          </button>
          <button className="btn btn-secondary" onClick={toggleCompact}>
            {compact ? "Comfortable" : "Compact"}
          </button>
          <button className="btn btn-secondary" onClick={reset}>
            Reset
          </button>
        </div>
        <AddWidgetMenu editing={editing} />
      </div>

      {/* Grid */}
      <div className={`grid gap-4 ${compact ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
        {visibleWidgets.map((id) => {
          const WidgetComp = registry[id];
          return (
            <div
              key={id}
              className={`card relative ${compact ? "p-4" : "p-6"}`}
              draggable={editing}
              onDragStart={(e) => onDragStart(e, id)}
              onDragOver={onDragOver}
              onDrop={(e) => onDrop(e, id)}
            >
              {editing && (
                <div className="absolute -top-3 -left-3 flex items-center gap-2">
                  <span className="cursor-move p-1.5 rounded bg-gray-100 text-gray-500 shadow"><GripVertical className="w-4 h-4" /></span>
                  <button
                    className="p-1.5 rounded bg-red-50 text-red-600 hover:bg-red-100 shadow"
                    onClick={() => hideWidget(id)}
                    title="Remove widget"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              <WidgetComp compact={compact} />
            </div>
          );
        })}
      </div>

      {/* Hidden widgets list when editing */}
      {editing && (
        <div className="card">
          <h3 className="text-sm font-semibold mb-2">Hidden widgets</h3>
          <div className="flex flex-wrap gap-2">
            {order.filter((id) => hidden[id]).length === 0 && (
              <span className="text-sm text-gray-500">None</span>
            )}
            {order
              .filter((id) => hidden[id])
              .map((id) => (
                <button
                  key={id}
                  className="px-3 py-1.5 rounded bg-gray-100 hover:bg-gray-200 text-sm"
                  onClick={() => showWidget(id)}
                >
                  + {id}
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AddWidgetMenu({ editing }: { editing: boolean }) {
  const { order, hidden, showWidget } = useDashboardLayout();
  const available = order.filter((id) => hidden[id]);

  if (!editing) return null;

  return (
    <div className="flex items-center gap-2">
      <Plus className="w-4 h-4 text-gray-500" />
      <div className="flex flex-wrap gap-2">
        {available.length === 0 ? (
          <span className="text-sm text-gray-500">No more widgets to add</span>
        ) : (
          available.map((id) => (
            <button
              key={id}
              className="btn btn-secondary px-2 py-1 text-xs"
              onClick={() => showWidget(id)}
            >
              Add {id}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
