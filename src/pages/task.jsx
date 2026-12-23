import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import moment from "moment";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Spinner,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import {
  Plus,
  Search,
  Calendar,
  Flag,
  LayoutGrid,
  List,
  ExternalLink,
  MessageSquare,
  CheckCircle2,
  RotateCcw,
  Trash2,
  Send,
  AlertCircle,
  Clock,
  CheckSquare,
} from "lucide-react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import ConfirmModal from "@/components/ConfirmModal";
import Avatar from "@/components/Avatar";
import { useProject } from "../../context/ProjectContext";
import { useAuth } from "../../context/Auth";
import verifyAuth from "../../middleware/verifyAuth";
import {
  getTaskStats,
  getTaskStatus,
  isTaskOverdue,
  safeExternalUrl,
} from "@/utils/helpers";

const STATUS_META = {
  in_progress: {
    label: "In Progress",
    pill: "bg-sky-50 text-sky-700 border border-sky-200",
    dot: "bg-sky-500",
  },
  review: {
    label: "In Review",
    pill: "bg-amber-50 text-amber-700 border border-amber-200",
    dot: "bg-amber-500",
  },
  completed: {
    label: "Completed",
    pill: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    dot: "bg-emerald-500",
  },
};

const PRIORITY_META = {
  high: {
    label: "High",
    className: "bg-red-50 text-red-700 border border-red-200",
  },
  medium: {
    label: "Medium",
    className: "bg-amber-50 text-amber-700 border border-amber-200",
  },
  low: {
    label: "Low",
    className: "bg-slate-100 text-slate-600 border border-slate-200",
  },
};

const Task = () => {
  const router = useRouter();
  const toast = useToast();
  const [projectContext, setProjectContext] = useProject();
  const [userAuth, , authLoading] = useAuth();

  const id = typeof router.query.id === "string" ? router.query.id : "";
  const isLeader = Boolean(userAuth?.user?.leader);

  const createModal = useDisclosure();
  const detailModal = useDisclosure();
  const deleteModal = useDisclosure();

  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);

  // Filters & view state
  const [viewMode, setViewMode] = useState("board"); // board | list
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Create form state
  const [taskName, setTaskName] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskLink, setTaskLink] = useState("");
  const [priority, setPriority] = useState("medium");
  const [deadLine, setDeadLine] = useState("");
  const [assignedMemberId, setAssignedMemberId] = useState("");

  // Selected task for detail/delete
  const [selectedTask, setSelectedTask] = useState(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [taskToDelete, setTaskToDelete] = useState(null);

  useEffect(() => {
    if (authLoading) return;
    const check = async () => {
      const valid = await verifyAuth(userAuth?.user);
      if (!valid) router.push("/Login");
    };
    check();
  }, [authLoading, userAuth?.user?.id]);

  const fetchTasks = async (projectId) => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/task/fetchTask?id=${projectId}`);
      if (data.success) {
        const fetched = Array.isArray(data.tasks) ? data.tasks : [];
        setTasks(fetched);
        setProjectContext((prev) => ({ ...(prev || {}), task: fetched }));
      }
    } catch (error) {
      console.error(error);
      toast({ title: "Could not load tasks", status: "error" });
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async (projectId) => {
    try {
      const { data } = await axios.get(`/api/member/getMember?id=${projectId}`);
      if (data.success && Array.isArray(data.members)) {
        setMembers(data.members);
        setProjectContext((prev) => ({ ...(prev || {}), member: data.members }));
      }
    } catch (error) {
      console.error("Failed to fetch members:", error);
    }
  };

  useEffect(() => {
    if (!router.isReady || !id) return;
    fetchTasks(id);
    fetchMembers(id);
  }, [router.isReady, id]);

  const replaceTask = (updatedTask) => {
    if (!updatedTask?._id) return;
    setTasks((prev) =>
      prev.map((item) => (item._id === updatedTask._id ? updatedTask : item))
    );
    setProjectContext((prev) => ({
      ...(prev || {}),
      task: (prev?.task || []).map((item) =>
        item._id === updatedTask._id ? updatedTask : item
      ),
    }));
    if (selectedTask?._id === updatedTask._id) {
      setSelectedTask(updatedTask);
    }
  };

  const visibleTasks = useMemo(() => {
    const base = isLeader
      ? tasks
      : tasks.filter(
          (t) =>
            t.assignedMember &&
            String(t.assignedMember._id || t.assignedMember) ===
              String(userAuth?.user?.id)
        );

    return base.filter((t) => {
      if (statusFilter !== "all" && getTaskStatus(t) !== statusFilter) {
        return false;
      }
      if (priorityFilter !== "all" && t.priority !== priorityFilter) {
        return false;
      }
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const hitName = t.name?.toLowerCase().includes(q);
        const hitDesc = t.description?.toLowerCase().includes(q);
        const hitMember = t.assignedMember?.name?.toLowerCase().includes(q);
        if (!hitName && !hitDesc && !hitMember) return false;
      }
      return true;
    });
  }, [tasks, isLeader, userAuth?.user?.id, statusFilter, priorityFilter, searchQuery]);

  const stats = useMemo(() => {
    const scoped = isLeader
      ? tasks
      : tasks.filter(
          (t) =>
            t.assignedMember &&
            String(t.assignedMember._id || t.assignedMember) ===
              String(userAuth?.user?.id)
        );
    return getTaskStats(scoped);
  }, [tasks, isLeader, userAuth?.user?.id]);

  const groupedBoard = useMemo(() => {
    return {
      in_progress: visibleTasks.filter((t) => getTaskStatus(t) === "in_progress"),
      review: visibleTasks.filter((t) => getTaskStatus(t) === "review"),
      completed: visibleTasks.filter((t) => getTaskStatus(t) === "completed"),
    };
  }, [visibleTasks]);

  const openTaskDetail = (task) => {
    setSelectedTask(task);
    setCommentDraft(task?.comment || "");
    detailModal.onOpen();
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskName.trim() || !taskDescription.trim() || !deadLine || !assignedMemberId) {
      toast({
        title: "Missing fields",
        description: "Please fill name, description, deadline, and assignee.",
        status: "warning",
      });
      return;
    }

    setActionBusy(true);
    try {
      const { data } = await axios.post("/api/task/addTask", {
        taskName: taskName.trim(),
        taskDescription: taskDescription.trim(),
        taskLink: taskLink.trim(),
        assignedMembers: assignedMemberId,
        deadLine,
        priority,
        projectId: id,
      });

      if (data.success) {
        toast({ title: "Task created", status: "success" });
        if (data.task) {
          setTasks((prev) => [data.task, ...prev]);
        } else {
          await fetchTasks(id);
        }
        setTaskName("");
        setTaskDescription("");
        setTaskLink("");
        setPriority("medium");
        setDeadLine("");
        setAssignedMemberId("");
        createModal.onClose();
      } else {
        toast({
          description: data.message || "Could not create task",
          status: "error",
        });
      }
    } catch (error) {
      console.error(error);
      toast({ description: "Failed to create task", status: "error" });
    } finally {
      setActionBusy(false);
    }
  };

  const handleSubmitForReview = async (taskId) => {
    setActionBusy(true);
    try {
      const today = moment().format("MMMM D, YYYY");
      const { data } = await axios.post("/api/task/updateTaskCompleted", {
        taskId,
        finishedDate: today,
      });
      if (data.success) {
        toast({
          title: "Submitted for review",
          description: "Your leader has been notified.",
          status: "success",
        });
        if (data.task) replaceTask(data.task);
        else await fetchTasks(id);
      } else {
        toast({ description: data.message || "Update failed", status: "error" });
      }
    } catch (error) {
      console.error(error);
      toast({ description: "Could not submit task", status: "error" });
    } finally {
      setActionBusy(false);
    }
  };

  const handleApproveTask = async (taskId) => {
    setActionBusy(true);
    try {
      const today = moment().format("MMMM D, YYYY");
      const { data } = await axios.post("/api/task/updateTaskCompleted", {
        taskId,
        completion_Date: today,
        finishedDate: today,
      });
      if (data.success) {
        toast({ title: "Task approved & completed", status: "success" });
        if (data.task) replaceTask(data.task);
        else await fetchTasks(id);
      } else {
        toast({ description: data.message || "Update failed", status: "error" });
      }
    } catch (error) {
      console.error(error);
      toast({ description: "Failed to approve task", status: "error" });
    } finally {
      setActionBusy(false);
    }
  };

  const handleRequestRevision = async (taskId) => {
    setActionBusy(true);
    try {
      const { data } = await axios.post("/api/task/updateTaskCompleted", {
        taskId,
        finishedDate: "",
        removeSubmitRequest: true,
      });
      if (data.success) {
        toast({
          title: "Revision requested",
          description: "Task moved back to In Progress.",
          status: "info",
        });
        if (data.task) replaceTask(data.task);
        else await fetchTasks(id);
      }
    } catch (error) {
      console.error(error);
      toast({ description: "Failed to request revision", status: "error" });
    } finally {
      setActionBusy(false);
    }
  };

  const handleSaveComment = async (e) => {
    e.preventDefault();
    if (!selectedTask?._id || !commentDraft.trim()) {
      toast({ description: "Please enter a comment first", status: "warning" });
      return;
    }

    setActionBusy(true);
    try {
      const { data } = await axios.post("/api/task/addComment", {
        taskId: selectedTask._id,
        taskComment: commentDraft.trim(),
      });
      if (data.success) {
        toast({ description: "Comment saved", status: "success" });
        if (data.task) replaceTask(data.task);
      } else {
        toast({ description: data.message || "Could not save comment", status: "error" });
      }
    } catch (error) {
      console.error(error);
      toast({ description: "Error saving comment", status: "error" });
    } finally {
      setActionBusy(false);
    }
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    setActionBusy(true);
    try {
      const { data } = await axios.delete(
        `/api/task/deleteTask?taskId=${taskToDelete._id}`
      );
      if (data.success) {
        setTasks((prev) => prev.filter((item) => item._id !== taskToDelete._id));
        setProjectContext((prev) => ({
          ...(prev || {}),
          task: (prev?.task || []).filter((item) => item._id !== taskToDelete._id),
        }));
        if (selectedTask?._id === taskToDelete._id) {
          detailModal.onClose();
          setSelectedTask(null);
        }
        deleteModal.onClose();
        setTaskToDelete(null);
        toast({ description: "Task deleted", status: "success" });
      } else {
        toast({ description: data.message || "Could not delete task", status: "error" });
      }
    } catch (error) {
      console.error(error);
      toast({ description: "Error deleting task", status: "error" });
    } finally {
      setActionBusy(false);
    }
  };

  const renderTaskCard = (task) => {
    const status = getTaskStatus(task);
    const priorityBadge = PRIORITY_META[task.priority] || PRIORITY_META.low;
    const overdue = isTaskOverdue(task);

    return (
      <div
        key={task._id}
        onClick={() => openTaskDetail(task)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openTaskDetail(task);
          }
        }}
        className="bg-white border border-surface-border hover:border-surface-borderStrong hover:shadow-card-hover rounded-xl p-4 space-y-3 cursor-pointer transition-all duration-150 text-left"
      >
        <div className="flex items-start justify-between gap-2">
          <span className={`pn-badge text-[11px] ${priorityBadge.className}`}>
            <Flag className="w-3 h-3" />
            {priorityBadge.label}
          </span>
          {task.comment && (
            <span
              className="inline-flex items-center gap-1 text-[11px] text-ink-muted"
              title="Has leader feedback"
            >
              <MessageSquare className="w-3.5 h-3.5 text-brand" />
            </span>
          )}
        </div>

        <div>
          <h3 className="font-semibold text-sm text-ink-primary line-clamp-2">
            {task.name}
          </h3>
          <p className="text-xs text-ink-muted line-clamp-2 mt-1 leading-relaxed">
            {task.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-surface-border">
          <div className="flex items-center gap-2 min-w-0">
            {task.assignedMember?.name ? (
              <>
                <Avatar
                  name={task.assignedMember.name}
                  email={task.assignedMember.email}
                  src={task.assignedMember.pic}
                  size="xs"
                />
                <span className="text-xs text-ink-secondary truncate">
                  {task.assignedMember.name}
                </span>
              </>
            ) : (
              <span className="text-xs text-ink-faint">Unassigned</span>
            )}
          </div>

          {task.deadLine && (
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-medium shrink-0 ${
                overdue ? "text-red-600" : "text-ink-muted"
              }`}
            >
              {overdue ? (
                <AlertCircle className="w-3 h-3" />
              ) : (
                <Calendar className="w-3 h-3" />
              )}
              {task.deadLine}
            </span>
          )}
        </div>

        {status === "review" && isLeader && (
          <div className="pt-1 flex items-center gap-1.5 text-[11px] font-medium text-amber-700">
            <Clock className="w-3 h-3" />
            Ready for your review
          </div>
        )}
      </div>
    );
  };

  return (
    <WorkspaceLayout title="Tasks" projectId={id}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink-primary">
              {isLeader ? "Task Board" : "My Tasks"}
            </h1>
            <p className="text-sm text-ink-secondary mt-1">
              {isLeader
                ? "Assign deliverables, review submissions, and track progress across your team."
                : "Track your assigned deliverables and submit completed work for review."}
            </p>
          </div>

          {isLeader && (
            <button
              type="button"
              onClick={createModal.onOpen}
              className="pn-btn-primary shrink-0"
            >
              <Plus className="w-4 h-4" />
              Create task
            </button>
          )}
        </div>

        {/* Summary chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="pn-card p-4">
            <p className="text-xs text-ink-muted font-medium">Total</p>
            <p className="text-xl font-bold font-display text-ink-primary mt-0.5">
              {stats.total}
            </p>
          </div>
          <div className="pn-card p-4">
            <p className="text-xs text-sky-600 font-medium">In Progress</p>
            <p className="text-xl font-bold font-display text-ink-primary mt-0.5">
              {stats.inProgress}
            </p>
          </div>
          <div className="pn-card p-4">
            <p className="text-xs text-amber-600 font-medium">In Review</p>
            <p className="text-xl font-bold font-display text-ink-primary mt-0.5">
              {stats.review}
            </p>
          </div>
          <div className="pn-card p-4">
            <p className="text-xs text-emerald-600 font-medium">Completed</p>
            <p className="text-xl font-bold font-display text-ink-primary mt-0.5">
              {stats.completed}
            </p>
          </div>
        </div>

        {/* Controls toolbar */}
        <div className="pn-card p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: "All" },
              { id: "in_progress", label: "In Progress" },
              { id: "review", label: "In Review" },
              { id: "completed", label: "Completed" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === tab.id
                    ? "bg-ink-primary text-white"
                    : "text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks…"
                className="pn-input pl-9 py-1.5 text-xs"
              />
            </div>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
              className="pn-input w-auto py-1.5 text-xs"
            >
              <option value="all">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <div className="inline-flex rounded-lg bg-surface-subtle p-0.5 border border-surface-border">
              <button
                type="button"
                onClick={() => setViewMode("board")}
                aria-label="Board view"
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === "board"
                    ? "bg-white text-ink-primary shadow-xs"
                    : "text-ink-muted hover:text-ink-primary"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="List view"
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === "list"
                    ? "bg-white text-ink-primary shadow-xs"
                    : "text-ink-muted hover:text-ink-primary"
                }`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="min-h-[300px] flex items-center justify-center">
            <Spinner size="lg" thickness="3px" color="blue.600" emptyColor="gray.200" />
          </div>
        ) : visibleTasks.length === 0 ? (
          <div className="pn-card p-12 text-center">
            <CheckSquare className="w-8 h-8 text-ink-faint mx-auto mb-3" />
            <h3 className="text-base font-semibold text-ink-primary">
              No tasks found
            </h3>
            <p className="text-sm text-ink-muted mt-1 max-w-md mx-auto">
              {tasks.length === 0
                ? isLeader
                  ? "Create your first task and assign it to a teammate to start tracking progress."
                  : "You don't have any tasks assigned yet in this project."
                : "No tasks match your current filters. Try resetting your search or status filter."}
            </p>
            {isLeader && tasks.length === 0 && (
              <button
                type="button"
                onClick={createModal.onOpen}
                className="pn-btn-primary mt-5"
              >
                <Plus className="w-4 h-4" />
                Create task
              </button>
            )}
          </div>
        ) : viewMode === "board" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
            {["in_progress", "review", "completed"].map((colKey) => {
              const meta = STATUS_META[colKey];
              const colTasks = groupedBoard[colKey];
              return (
                <div
                  key={colKey}
                  className="bg-surface-subtle/70 border border-surface-border rounded-2xl p-3.5 space-y-3 min-h-[200px]"
                >
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                      <h2 className="text-sm font-semibold text-ink-primary">
                        {meta.label}
                      </h2>
                    </div>
                    <span className="text-xs font-semibold text-ink-muted bg-white border border-surface-border px-2 py-0.5 rounded-full">
                      {colTasks.length}
                    </span>
                  </div>

                  {colTasks.length === 0 ? (
                    <div className="text-center py-10 px-4 rounded-xl border border-dashed border-surface-borderStrong text-xs text-ink-faint">
                      No tasks in {meta.label.toLowerCase()}
                    </div>
                  ) : (
                    <div className="space-y-3">{colTasks.map(renderTaskCard)}</div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="pn-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-surface-border bg-surface-canvas text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th className="py-3 px-4">Task</th>
                    <th className="py-3 px-4">Assignee</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Deadline</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  {visibleTasks.map((task) => {
                    const status = getTaskStatus(task);
                    const statusBadge = STATUS_META[status];
                    const prioBadge = PRIORITY_META[task.priority] || PRIORITY_META.low;
                    const overdue = isTaskOverdue(task);
                    return (
                      <tr
                        key={task._id}
                        onClick={() => openTaskDetail(task)}
                        className="hover:bg-surface-canvas/70 cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 px-4 max-w-[260px]">
                          <p className="text-sm font-semibold text-ink-primary truncate">
                            {task.name}
                          </p>
                          <p className="text-xs text-ink-muted truncate mt-0.5">
                            {task.description}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          {task.assignedMember?.name ? (
                            <div className="flex items-center gap-2">
                              <Avatar
                                name={task.assignedMember.name}
                                email={task.assignedMember.email}
                                src={task.assignedMember.pic}
                                size="xs"
                              />
                              <span className="text-xs text-ink-secondary whitespace-nowrap">
                                {task.assignedMember.name}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-ink-faint">Unassigned</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`pn-badge ${prioBadge.className}`}>
                            {prioBadge.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`pn-badge ${statusBadge.pill}`}>
                            {statusBadge.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          <span className={overdue ? "text-red-600 font-medium" : "text-ink-muted"}>
                            {task.deadLine || "Not set"}
                          </span>
                        </td>
                        <td
                          className="py-3.5 px-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openTaskDetail(task)}
                              className="pn-btn-ghost text-xs px-2.5 py-1.5"
                            >
                              Open
                            </button>
                            {isLeader && (
                              <button
                                type="button"
                                onClick={() => {
                                  setTaskToDelete(task);
                                  deleteModal.onOpen();
                                }}
                                className="p-1.5 rounded-lg text-ink-muted hover:text-red-600 hover:bg-red-50 transition-colors"
                                aria-label="Delete task"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Create Task Modal */}
      <Modal isOpen={createModal.isOpen} onClose={createModal.onClose} isCentered size="lg">
        <ModalOverlay bg="blackAlpha.400" backdropFilter="blur(2px)" />
        <ModalContent mx={4}>
          <ModalHeader className="text-lg font-semibold text-ink-primary pb-2">
            Create new task
          </ModalHeader>
          <ModalCloseButton />
          <form onSubmit={handleAddTask}>
            <ModalBody className="space-y-4 py-3">
              <div>
                <label htmlFor="task-name" className="pn-label">
                  Task Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="task-name"
                  type="text"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="e.g. Build authentication API"
                  className="pn-input"
                />
              </div>

              <div>
                <label htmlFor="task-desc" className="pn-label">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="task-desc"
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  placeholder="Describe expected output, acceptance criteria, or notes…"
                  className="pn-input min-h-[95px] resize-y"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="task-assignee" className="pn-label">
                    Assign To <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="task-assignee"
                    value={assignedMemberId}
                    onChange={(e) => setAssignedMemberId(e.target.value)}
                    className="pn-input"
                  >
                    <option value="">Select team member…</option>
                    {members.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.name} ({member.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="task-priority" className="pn-label">
                    Priority
                  </label>
                  <select
                    id="task-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="pn-input"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="task-deadline" className="pn-label">
                    Deadline <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="task-deadline"
                    type="date"
                    value={deadLine}
                    onChange={(e) => setDeadLine(e.target.value)}
                    className="pn-input"
                  />
                </div>
                <div>
                  <label htmlFor="task-link" className="pn-label">
                    Reference Link (optional)
                  </label>
                  <input
                    id="task-link"
                    type="text"
                    value={taskLink}
                    onChange={(e) => setTaskLink(e.target.value)}
                    placeholder="https://docs.example.com/spec"
                    className="pn-input"
                  />
                </div>
              </div>
            </ModalBody>
            <ModalFooter className="border-t border-surface-border pt-3 gap-2">
              <button
                type="button"
                onClick={createModal.onClose}
                className="pn-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionBusy}
                className="pn-btn-primary"
              >
                {actionBusy ? <Spinner size="xs" /> : "Create task"}
              </button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>

      {/* Task Detail Modal */}
      <Modal
        isOpen={detailModal.isOpen}
        onClose={() => {
          detailModal.onClose();
          setSelectedTask(null);
        }}
        isCentered
        size="xl"
      >
        <ModalOverlay bg="blackAlpha.400" backdropFilter="blur(2px)" />
        <ModalContent mx={4}>
          {selectedTask && (
            <>
              <ModalHeader className="pb-3 border-b border-surface-border pr-12">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={`pn-badge ${STATUS_META[getTaskStatus(selectedTask)].pill}`}>
                    {STATUS_META[getTaskStatus(selectedTask)].label}
                  </span>
                  <span
                    className={`pn-badge ${
                      (PRIORITY_META[selectedTask.priority] || PRIORITY_META.low).className
                    }`}
                  >
                    {(PRIORITY_META[selectedTask.priority] || PRIORITY_META.low).label} priority
                  </span>
                </div>
                <h2 className="text-xl font-bold text-ink-primary">
                  {selectedTask.name}
                </h2>
              </ModalHeader>
              <ModalCloseButton />
              <ModalBody className="py-5 space-y-5">
                <p className="text-sm text-ink-secondary leading-relaxed whitespace-pre-line">
                  {selectedTask.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-surface-canvas border border-surface-border text-sm">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint mb-1">
                      Assigned To
                    </p>
                    {selectedTask.assignedMember?.name ? (
                      <div className="flex items-center gap-2">
                        <Avatar
                          name={selectedTask.assignedMember.name}
                          email={selectedTask.assignedMember.email}
                          src={selectedTask.assignedMember.pic}
                          size="xs"
                        />
                        <span className="font-medium text-ink-primary">
                          {selectedTask.assignedMember.name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-ink-muted">Unassigned</span>
                    )}
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint mb-1">
                      Deadline
                    </p>
                    <p
                      className={`font-medium ${
                        isTaskOverdue(selectedTask) ? "text-red-600" : "text-ink-primary"
                      }`}
                    >
                      {selectedTask.deadLine || "Not set"}
                      {isTaskOverdue(selectedTask) && " (Overdue)"}
                    </p>
                  </div>

                  {selectedTask.finishedDate?.trim() && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint mb-1">
                        Submitted On
                      </p>
                      <p className="font-medium text-ink-primary">
                        {selectedTask.finishedDate}
                      </p>
                    </div>
                  )}

                  {selectedTask.complete?.trim() && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint mb-1">
                        Approved On
                      </p>
                      <p className="font-medium text-emerald-700">
                        {selectedTask.complete}
                      </p>
                    </div>
                  )}
                </div>

                {safeExternalUrl(selectedTask.link) && (
                  <a
                    href={safeExternalUrl(selectedTask.link)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open reference link
                  </a>
                )}

                {/* Feedback / Comments */}
                <div className="pt-4 border-t border-surface-border space-y-3">
                  <h3 className="text-sm font-semibold text-ink-primary flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-ink-muted" />
                    Leader Feedback
                  </h3>

                  {isLeader ? (
                    <form onSubmit={handleSaveComment} className="space-y-2.5">
                      <textarea
                        value={commentDraft}
                        onChange={(e) => setCommentDraft(e.target.value)}
                        placeholder="Leave feedback, review notes, or revision instructions…"
                        className="pn-input min-h-[80px] resize-y text-sm"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={actionBusy || !commentDraft.trim()}
                          className="pn-btn-secondary text-xs py-1.5"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Save feedback
                        </button>
                      </div>
                    </form>
                  ) : selectedTask.comment ? (
                    <div className="p-3.5 rounded-xl bg-brand-soft/60 border border-brand-border text-sm text-ink-primary">
                      {selectedTask.comment}
                    </div>
                  ) : (
                    <p className="text-xs text-ink-faint">
                      No feedback posted yet.
                    </p>
                  )}
                </div>
              </ModalBody>

              <ModalFooter className="border-t border-surface-border pt-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  {isLeader && (
                    <button
                      type="button"
                      onClick={() => {
                        setTaskToDelete(selectedTask);
                        deleteModal.onOpen();
                      }}
                      className="pn-btn-ghost text-red-600 hover:bg-red-50 hover:text-red-700 text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isLeader && getTaskStatus(selectedTask) === "in_progress" && (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => handleSubmitForReview(selectedTask._id)}
                      className="pn-btn-brand text-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Submit for review
                    </button>
                  )}

                  {isLeader && getTaskStatus(selectedTask) === "review" && (
                    <>
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => handleRequestRevision(selectedTask._id)}
                        className="pn-btn-secondary text-xs"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Request revision
                      </button>
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => handleApproveTask(selectedTask._id)}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs px-4 py-2.5 transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve &amp; complete
                      </button>
                    </>
                  )}

                  {isLeader && getTaskStatus(selectedTask) === "completed" && (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => handleRequestRevision(selectedTask._id)}
                      className="pn-btn-secondary text-xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reopen task
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      detailModal.onClose();
                      setSelectedTask(null);
                    }}
                    className="pn-btn-secondary text-xs"
                  >
                    Close
                  </button>
                </div>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Delete task confirmation */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => {
          deleteModal.onClose();
          setTaskToDelete(null);
        }}
        onConfirm={confirmDeleteTask}
        loading={actionBusy}
        title="Delete task?"
        description={`Are you sure you want to delete "${taskToDelete?.name || "this task"}"? This cannot be undone.`}
        confirmLabel="Delete task"
      />
    </WorkspaceLayout>
  );
};

export default Task;
