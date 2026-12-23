import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import {
  Video,
  Plus,
  Copy,
  Check,
  ExternalLink,
  Calendar,
  Clock,
  Trash2,
} from "lucide-react";
import { useToast } from "@chakra-ui/react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import verifyAuth from "../../middleware/verifyAuth";
import { useAuth } from "../../context/Auth";
import { useProject } from "../../context/ProjectContext";
import { copyToClipboard } from "@/utils/helpers";

const makeRoomSlug = (projectId = "team") => {
  const random = Math.random().toString(36).slice(2, 8);
  return `projectnest-${String(projectId).slice(-6)}-${random}`;
};

const MeetRoom = () => {
  const router = useRouter();
  const toast = useToast();
  const [userAuth, , authLoading] = useAuth();
  const [projectContext] = useProject();

  const id = typeof router.query.id === "string" ? router.query.id : "";
  const storageKey = id ? `pn_meetings_${id}` : "";

  const [meetings, setMeetings] = useState([]);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [copiedId, setCopiedId] = useState("");

  useEffect(() => {
    if (authLoading) return;
    const check = async () => {
      const valid = await verifyAuth(userAuth?.user);
      if (!valid) router.push("/Login");
    };
    check();
  }, [authLoading, userAuth?.user?.id]);

  useEffect(() => {
    if (!storageKey) return;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setMeetings(parsed);
      }
    } catch {
      setMeetings([]);
    }
  }, [storageKey]);

  const persistMeetings = (next) => {
    setMeetings(next);
    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(next));
    }
  };

  const handleInstantRoom = () => {
    const slug = makeRoomSlug(id);
    const link = `https://meet.jit.si/${slug}`;
    const newMeeting = {
      id: `${Date.now()}`,
      title: `Quick Sync · ${projectContext?.name || "Team"}`,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toTimeString().slice(0, 5),
      notes: "Instant team sync room generated in ProjectNest.",
      link,
      instant: true,
    };
    persistMeetings([newMeeting, ...meetings]);
    toast({
      title: "Instant room ready",
      description: "Share the meeting link with your teammates.",
      status: "success",
    });
  };

  const handleScheduleMeeting = (e) => {
    e.preventDefault();
    if (!title.trim() || !date || !time) {
      toast({
        description: "Please enter a title, date, and time.",
        status: "warning",
      });
      return;
    }

    const slug = makeRoomSlug(id);
    const newMeeting = {
      id: `${Date.now()}`,
      title: title.trim(),
      date,
      time,
      notes: notes.trim(),
      link: `https://meet.jit.si/${slug}`,
      instant: false,
    };

    persistMeetings([newMeeting, ...meetings]);
    setTitle("");
    setDate("");
    setTime("");
    setNotes("");
    toast({ description: "Meeting scheduled with unique video link", status: "success" });
  };

  const handleDeleteMeeting = (meetingId) => {
    persistMeetings(meetings.filter((m) => m.id !== meetingId));
    toast({ description: "Meeting removed", status: "info" });
  };

  const handleCopy = async (link, meetingId) => {
    const ok = await copyToClipboard(link);
    if (ok) {
      setCopiedId(meetingId);
      toast({ description: "Meeting link copied", status: "success", duration: 1600 });
      setTimeout(() => setCopiedId(""), 1600);
    }
  };

  return (
    <WorkspaceLayout title="Meeting Room" projectId={id}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink-primary">
              Meeting Hub
            </h1>
            <p className="text-sm text-ink-secondary mt-1">
              Spin up instant browser video rooms or schedule recurring team syncs.
            </p>
          </div>
          <button
            type="button"
            onClick={handleInstantRoom}
            className="pn-btn-brand shrink-0"
          >
            <Video className="w-4 h-4" />
            Start instant room
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Schedule form */}
          <form onSubmit={handleScheduleMeeting} className="pn-card p-6 space-y-4 h-fit">
            <h2 className="text-base font-semibold text-ink-primary flex items-center gap-2">
              <Plus className="w-4 h-4 text-brand" />
              Schedule a sync
            </h2>

            <div>
              <label htmlFor="meet-title" className="pn-label">
                Meeting Title
              </label>
              <input
                id="meet-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Sprint Standup"
                className="pn-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="meet-date" className="pn-label">
                  Date
                </label>
                <input
                  id="meet-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="pn-input"
                />
              </div>
              <div>
                <label htmlFor="meet-time" className="pn-label">
                  Time
                </label>
                <input
                  id="meet-time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="pn-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="meet-notes" className="pn-label">
                Agenda (optional)
              </label>
              <textarea
                id="meet-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Key topics to cover…"
                className="pn-input min-h-[80px] resize-y"
              />
            </div>

            <button type="submit" className="pn-btn-primary w-full">
              Create meeting link
            </button>
          </form>

          {/* Scheduled & instant rooms list */}
          <div className="lg:col-span-2 space-y-4">
            {meetings.length === 0 ? (
              <div className="pn-card p-12 text-center">
                <div className="h-12 w-12 rounded-2xl bg-brand-soft text-brand flex items-center justify-center mx-auto mb-3">
                  <Video className="w-6 h-6" />
                </div>
                <h3 className="text-base font-semibold text-ink-primary">
                  No meetings scheduled yet
                </h3>
                <p className="text-sm text-ink-muted mt-1 max-w-sm mx-auto">
                  Start an instant room for a quick huddle or schedule a sync on
                  the left to generate a shareable meeting link.
                </p>
              </div>
            ) : (
              meetings.map((meeting) => (
                <div
                  key={meeting.id}
                  className="pn-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-base text-ink-primary truncate">
                        {meeting.title}
                      </h3>
                      {meeting.instant && (
                        <span className="pn-badge bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px]">
                          Instant Room
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {meeting.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {meeting.time}
                      </span>
                    </div>
                    {meeting.notes && (
                      <p className="text-xs text-ink-secondary pt-0.5">
                        {meeting.notes}
                      </p>
                    )}
                    <p className="text-[11px] font-mono text-ink-faint truncate">
                      {meeting.link}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(meeting.link, meeting.id)}
                      className="pn-btn-secondary px-3 py-2 text-xs"
                    >
                      {copiedId === meeting.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedId === meeting.id ? "Copied" : "Copy"}
                    </button>
                    <a
                      href={meeting.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pn-btn-brand px-3.5 py-2 text-xs"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Join
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteMeeting(meeting.id)}
                      className="p-2 rounded-xl text-ink-muted hover:text-red-600 hover:bg-red-50 transition-colors"
                      aria-label="Delete meeting"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </WorkspaceLayout>
  );
};

export default MeetRoom;
