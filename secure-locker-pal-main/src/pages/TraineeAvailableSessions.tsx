import React, { useEffect, useState } from "react";
import { BookOpen, MapPin, Video, User, CheckCircle, PlusCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export default function TraineeAvailableSessions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState<string | null>(null);

  const fetchAvailableSessions = () => {
    if (!user?.id) return;
    setIsLoading(true);
    fetch(`http://127.0.0.1:8000/api/trainee/${user.id}/available-sessions/`)
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch available sessions");
        return res.json();
      })
      .then(setSessions)
      .catch(err => toast.error(err.message))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchAvailableSessions();
  }, [user?.id]);

  const handleEnroll = (sessionId: string) => {
    if (!user?.id) return;
    setIsEnrolling(sessionId);
    fetch(`http://127.0.0.1:8000/api/trainee/${user.id}/enroll/${sessionId}/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(res => {
        if (!res.ok) throw new Error("Failed to enroll");
        return res.json();
      })
      .then((data) => {
        toast.success(data.message || "Successfully enrolled in the session!");
        setSessions(prev => prev.filter(s => s.id !== sessionId)); // Remove from list
      })
      .catch(err => toast.error(err.message))
      .finally(() => setIsEnrolling(null));
  };

  if (isLoading) {
    return <div className="p-8 text-center text-slate-500">Loading available sessions...</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-800">Available Courses & Sessions</h1>
        <p className="text-slate-500 mt-2 text-lg">Browse and enroll in new training sessions</p>
      </div>

      {sessions.length === 0 ? (
        <Card className="p-12 text-center border-none shadow-sm ring-1 ring-slate-200">
          <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-slate-700">No New Sessions Available</h3>
          <p className="text-slate-500 mt-2">You are enrolled in all currently offered sessions or no new ones are scheduled.</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {sessions.map((session, idx) => (
             <Card key={idx} className="p-6 border-none shadow-sm ring-1 ring-slate-200 hover:shadow-md transition-all group overflow-hidden relative bg-white">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500"></div>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pl-4">
                <div className="space-y-3 flex-1">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        {session.title}
                        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                            {session.type}
                        </span>
                    </h3>
                    <p className="text-blue-600 font-medium">{session.course}</p>
                  </div>
                  
                  <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <User className="w-4 h-4 text-slate-400" />
                      Trainer: {session.trainer}
                    </div>
                    {session.location && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        {session.location}
                      </div>
                    )}
                    {session.meeting_link && (
                      <div className="flex items-center gap-1.5">
                         <Video className="w-4 h-4 text-slate-400" />
                         Virtual Meeting
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col md:items-end gap-3 min-w-[200px] border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                    <div className="text-left md:text-right">
                      <p className="text-lg font-bold text-slate-800">{session.time}</p>
                      <p className="text-sm font-medium text-slate-500">{session.date}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{session.duration}</p>
                    </div>
                    <Button 
                      className="w-full md:w-auto bg-blue-600 hover:bg-blue-700" 
                      onClick={() => handleEnroll(session.id)}
                      disabled={isEnrolling === session.id}
                    >
                      {isEnrolling === session.id ? "Enrolling..." : (
                        <>
                          <PlusCircle className="w-4 h-4 mr-2"/>
                          Enroll Now
                        </>
                      )}
                    </Button>
                </div>
              </div>
             </Card>
          ))}
        </div>
      )}
    </div>
  );
}