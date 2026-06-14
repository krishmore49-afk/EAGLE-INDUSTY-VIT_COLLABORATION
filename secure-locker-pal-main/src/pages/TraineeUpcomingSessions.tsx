
import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin, Video, ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export default function TraineeUpcomingSessions() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    
    fetch(`http://127.0.0.1:8000/api/trainee/${user.id}/upcoming/`)
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch sessions");
        return res.json();
      })
      .then(setSessions)
      .catch(err => toast.error(err.message))
      .finally(() => setIsLoading(false));
  }, [user?.id]);

  if (isLoading) {
    return <div className="p-8 text-center text-slate-500">Loading upcoming sessions...</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Upcoming Sessions</h1>
          <p className="text-slate-500 mt-1">Review and prepare for your scheduled training sessions.</p>
        </div>
      </div>

      <div className="grid gap-4">
        {sessions.length > 0 ? sessions.map((session, i) => (
          <Card key={i} className="p-0 overflow-hidden shadow-sm border-none ring-1 ring-slate-200 hover:ring-blue-300 hover:shadow-md transition-all group bg-white">
            <div className="flex flex-col md:flex-row">
              <div className="bg-slate-50 md:w-48 p-6 flex flex-col justify-center items-center border-b md:border-b-0 md:border-r border-slate-100 shrink-0">
                <span className="text-sm font-bold text-blue-600 uppercase tracking-wider">
                  {new Date(session.date).toLocaleString('en-US', { month: 'short' })}
                </span>
                <span className="text-3xl font-bold text-slate-800">
                  {new Date(session.date).getDate()}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{session.title}</h3>
                    <span className="bg-blue-50 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-md">Required</span>
                  </div>
                  <p className="text-slate-500 mt-2 text-sm">Instructor: <span className="font-medium text-slate-700">{session.trainer}</span></p>
                </div>
                
                <div className="flex flex-wrap gap-4 mt-6 text-sm font-medium text-slate-600">
                  <div className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-slate-400" /> {session.time}</div>
                  <div className="flex items-center gap-1.5">
                    {session.type === "VIRTUAL" ? <Video className="w-4 h-4 text-slate-400" /> : <MapPin className="w-4 h-4 text-slate-400" />} 
                    {session.location || session.type}
                  </div>
                </div>
              </div>
              <div className="p-6 md:w-48 flex items-center justify-center bg-slate-50 md:bg-white border-t md:border-t-0 md:border-l border-slate-100 shrink-0">
                <Button className="w-full bg-slate-900 hover:bg-blue-700 text-white transition-colors" onClick={() => session.meeting_link && window.open(session.meeting_link, "_blank")}>
                  {session.type === "VIRTUAL" ? "Join Link" : "View Map"} <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </Card>
        )) : <p className="text-center text-slate-500">No upcoming sessions found.</p>}
      </div>
    </div>
  );
}

