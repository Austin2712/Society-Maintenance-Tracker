"use client";

import React, { useState, useMemo } from "react";
import { ComplaintWithRelations, ComplaintStatus, Priority } from "@/types";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatTimeAgo, calculateDaysOpen } from "@/lib/utils";
import {
  Search,
  Flame,
  ArrowUpDown,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

interface ComplaintsTableProps {
  complaints: ComplaintWithRelations[];
  onSelectComplaint: (complaint: ComplaintWithRelations) => void;
  onRefresh: () => void;
}

export function ComplaintsTable({
  complaints,
  onSelectComplaint,
  onRefresh,
}: ComplaintsTableProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sortField, setSortField] = useState<"createdAt" | "priority" | "status" | "isOverdue">("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);

  const categories = useMemo(() => {
    const set = new Set(complaints.map((c) => c.category));
    return Array.from(set);
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    return complaints
      .filter((c) => {
        if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
        if (categoryFilter !== "ALL" && c.category !== categoryFilter) return false;
        if (priorityFilter !== "ALL" && c.priority !== priorityFilter) return false;
        if (overdueOnly && !c.isOverdue) return false;

        if (search.trim()) {
          const q = search.toLowerCase();
          const matchTitle = c.title.toLowerCase().includes(q);
          const matchDesc = c.description.toLowerCase().includes(q);
          const matchResident = c.resident.name.toLowerCase().includes(q);
          const matchFlat = c.resident.flatNumber?.toLowerCase().includes(q);
          const matchCat = c.category.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchResident && !matchFlat && !matchCat) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const pOrder: Record<Priority, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };

        if (sortField === "isOverdue") {
          return sortOrder === "desc"
            ? (b.isOverdue ? 1 : 0) - (a.isOverdue ? 1 : 0)
            : (a.isOverdue ? 1 : 0) - (b.isOverdue ? 1 : 0);
        }

        if (sortField === "priority") {
          return sortOrder === "desc"
            ? pOrder[b.priority] - pOrder[a.priority]
            : pOrder[a.priority] - pOrder[b.priority];
        }

        if (sortField === "status") {
          return sortOrder === "desc"
            ? b.status.localeCompare(a.status)
            : a.status.localeCompare(b.status);
        }

        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
      });
  }, [complaints, statusFilter, categoryFilter, priorityFilter, overdueOnly, search, sortField, sortOrder]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredComplaints.map((c) => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBulkStatusChange = async (newStatus: ComplaintStatus) => {
    if (selectedIds.length === 0) return;
    setIsBulkUpdating(true);
    try {
      await Promise.all(
        selectedIds.map((id) =>
          fetch(`/api/complaints/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus, note: "Bulk status update via table" }),
          })
        )
      );

      toast.success(`Updated ${selectedIds.length} complaints to ${newStatus}`);
      setSelectedIds([]);
      onRefresh();
    } catch (e) {
      toast.error("Failed to perform bulk update");
    } finally {
      setIsBulkUpdating(false);
    }
  };

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-surface p-4 rounded-3xl border border-[#D5DFD7] dark:border-[#283C2F] shadow-card">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-grey200" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, resident, flat #, or category..."
              className="w-full pl-10 pr-4 py-2 bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army placeholder-paper-grey200 font-medium"
            />
          </div>

          <button
            onClick={() => setOverdueOnly(!overdueOnly)}
            className={`px-3.5 py-2 rounded-full border text-xs font-mono font-bold flex items-center gap-1.5 transition ${
              overdueOnly
                ? "bg-paper-softRed dark:bg-paper-red/20 border-paper-red text-paper-red shadow-sm"
                : "bg-surface border-[#D5DFD7] dark:border-[#283C2F] text-paper-grey200 hover:text-paper-black300 dark:hover:text-white"
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-paper-red" />
            <span>Overdue ({complaints.filter((c) => c.isOverdue).length})</span>
          </button>
        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface dark:bg-[#18231C] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-3.5 py-2 text-xs text-paper-black300 dark:text-white font-semibold focus:outline-none focus:border-brand-army"
          >
            <option value="ALL">Status: All</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-surface dark:bg-[#18231C] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-3.5 py-2 text-xs text-paper-black300 dark:text-white font-semibold focus:outline-none focus:border-brand-army"
          >
            <option value="ALL">Category: All</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-surface dark:bg-[#18231C] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-3.5 py-2 text-xs text-paper-black300 dark:text-white font-semibold focus:outline-none focus:border-brand-army"
          >
            <option value="ALL">Priority: All</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>
        </div>
      </div>

      {/* Bulk Actions Floating Bar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-brand-light dark:bg-[#203026] border border-brand-soft dark:border-[#2D4335] shadow-sm animate-in fade-in">
          <span className="text-xs text-brand-army dark:text-brand-soft font-mono font-bold">
            {selectedIds.length} complaint{selectedIds.length > 1 ? "s" : ""} selected
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBulkStatusChange("IN_PROGRESS")}
              disabled={isBulkUpdating}
              className="px-3 py-1.5 rounded-full bg-surface border border-paper-beige200 text-xs text-paper-beige300 hover:bg-[#FDF7EE] transition font-bold"
            >
              Mark In Progress
            </button>
            <button
              onClick={() => handleBulkStatusChange("RESOLVED")}
              disabled={isBulkUpdating}
              className="px-3 py-1.5 rounded-full bg-brand-army hover:bg-brand-dark text-xs text-white font-bold transition shadow-sm"
            >
              Mark Resolved
            </button>
            <button
              onClick={() => setSelectedIds([])}
              className="text-xs text-paper-grey200 hover:text-paper-black300 dark:hover:text-white px-2 py-1 font-semibold"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Dense Data Table Container */}
      <div className="rounded-3xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9F6] dark:bg-[#121D16] border-b border-[#D5DFD7] dark:border-[#283C2F] text-paper-grey200 font-mono uppercase text-[11px] tracking-wider">
              <tr>
                <th className="p-3.5 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={
                      filteredComplaints.length > 0 &&
                      selectedIds.length === filteredComplaints.length
                    }
                    onChange={handleSelectAll}
                    className="rounded border-[#D5DFD7] text-brand-army focus:ring-0 cursor-pointer"
                  />
                </th>
                <th className="p-3.5">Ref & Title</th>
                <th className="p-3.5">Resident & Flat</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5 cursor-pointer select-none" onClick={() => toggleSort("priority")}>
                  <div className="flex items-center gap-1">
                    Priority
                    <ArrowUpDown className="w-3 h-3 text-paper-grey200" />
                  </div>
                </th>
                <th className="p-3.5 cursor-pointer select-none" onClick={() => toggleSort("status")}>
                  <div className="flex items-center gap-1">
                    Status
                    <ArrowUpDown className="w-3 h-3 text-paper-grey200" />
                  </div>
                </th>
                <th className="p-3.5 cursor-pointer select-none" onClick={() => toggleSort("createdAt")}>
                  <div className="flex items-center gap-1">
                    Created / Open
                    <ArrowUpDown className="w-3 h-3 text-paper-grey200" />
                  </div>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#D5DFD7] dark:divide-[#283C2F] font-sans">
              {filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-paper-grey200">
                    No complaints found matching current filters.
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((c) => {
                  const daysOpen = calculateDaysOpen(c.createdAt, c.resolvedAt);
                  const isSelected = selectedIds.includes(c.id);

                  return (
                    <tr
                      key={c.id}
                      onClick={() => onSelectComplaint(c)}
                      className={`group hover:bg-[#F9F8F5] dark:hover:bg-[#202E24] cursor-pointer transition ${
                        c.isOverdue ? "bg-paper-softRed/30 dark:bg-paper-red/10 hover:bg-paper-softRed/50 dark:hover:bg-paper-red/20" : ""
                      } ${isSelected ? "bg-[#E6EFEA] dark:bg-brand-army/20" : ""}`}
                    >
                      <td className="p-3.5 text-center" onClick={(e) => handleSelectOne(c.id, e)}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="rounded border-[#D5DFD7] text-brand-army focus:ring-0 cursor-pointer"
                        />
                      </td>

                      <td className="p-3.5">
                        <div className="flex items-center gap-2">
                          {c.isOverdue && <Flame className="w-4 h-4 text-paper-red shrink-0 animate-pulse" />}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[10px] text-paper-grey200">#{c.id.slice(0, 8)}</span>
                              {c.photoUrl && (
                                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-canvas dark:bg-[#223328] text-paper-black300 dark:text-white font-mono">
                                  Photo
                                </span>
                              )}
                            </div>
                            <p className="font-bold text-paper-black300 dark:text-white group-hover:text-brand-army dark:group-hover:text-brand-soft transition-colors line-clamp-1">
                              {c.title}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5">
                        <div className="text-paper-black300 dark:text-white font-bold">{c.resident.name}</div>
                        <div className="text-[11px] font-mono text-paper-grey200">
                          {c.resident.flatNumber || "No flat"}
                        </div>
                      </td>

                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-full bg-canvas dark:bg-[#223328] text-paper-black300 dark:text-white border border-[#D5DFD7] dark:border-[#283C2F] font-mono text-[11px] font-medium">
                          {c.category}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <StatusBadge priority={c.priority} size="sm" />
                      </td>

                      <td className="p-3.5">
                        <StatusBadge status={c.status} isOverdue={c.isOverdue} size="sm" />
                      </td>

                      <td className="p-3.5 font-mono text-paper-grey200 text-[11px]">
                        <div className="font-bold text-paper-black300 dark:text-white">{formatTimeAgo(c.createdAt)}</div>
                        <div className="text-paper-grey200 text-[10px]">
                          {c.status === "RESOLVED" ? "Closed" : `Open ${daysOpen}d`}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
