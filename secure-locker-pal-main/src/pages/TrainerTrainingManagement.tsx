import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Calendar, Clock, MapPin, Users, CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const TrainerTrainingManagement: React.FC = () => {
  const { user } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"trainees" | "sessions">("sessions");
  
  const [trainees, setTrainees] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"create" | "manage" | "profile">("create");
  const [selectedData, setSelectedData] = useState<any>(null);
  const [profileData, setProfileData] = useState<any>(null);
  
  // Form State
  const [formData, setFormData] = useState({
     title: "",
     course: "",
     session_type: "VIRTUAL",
     start_time: "",
     end_time: "",
     location: "",
     meeting_link: "",
     is_completed: false
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, sessionsRes, coursesRes] = await Promise.all([
        fetch('http://127.0.0.1:8000/api/users/?role=TRAINEE'),
        fetch('http://127.0.0.1:8000/api/sessions/'),
        fetch('http://127.0.0.1:8000/api/courses/')
      ]);
      
      const usersData = await usersRes.json();
      const sessionsData = await sessionsRes.json();
      const coursesData = await coursesRes.json();
      
      setTrainees(usersData.filter((u: any) => u.role === 'TRAINEE'));
      setSessions(sessionsData);
      setCourses(coursesData);
    } catch (err) {
      console.error("Failed to load data from backend:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveSession = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
          const url = modalType === 'manage' ? `http://127.0.0.1:8000/api/sessions/${selectedData.id}/` : `http://127.0.0.1:8000/api/sessions/`;
          const method = modalType === 'manage' ? 'PUT' : 'POST';
          
          const payload = {
              ...formData,
              trainer: user?.id,
          };
          
          const res = await fetch(url, {
              method,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload)
          });
          
          if(res.ok) {
              setIsModalOpen(false);
              fetchData();
          } else {
              console.error("Failed to save session", await res.text());
          }
      } catch (err) {
          console.error("Error saving session", err);
      }
  };

  const openCreateModal = () => {
      setFormData({
         title: "", course: courses[0]?.id || "", session_type: "VIRTUAL", start_time: "", end_time: "", location: "", meeting_link: "", is_completed: false
      });
      setModalType("create");
      setIsModalOpen(true);
  };

  const openManageModal = (session: any) => {
      setSelectedData(session);
      setFormData({
         title: session.title || "",
         course: session.course || "",
         session_type: session.session_type || "VIRTUAL",
         start_time: session.start_time ? session.start_time.slice(0, 16) : "",
         end_time: session.end_time ? session.end_time.slice(0, 16) : "",
         location: session.location || "",
         meeting_link: session.meeting_link || "",
         is_completed: session.is_completed || false
      });
      setModalType("manage");
      setIsModalOpen(true);
  };

  const openProfileModal = async (trainee: any) => {
      setSelectedData(trainee);
      setModalType("profile");
      setIsModalOpen(true);
      setProfileData(null);
      try {
         const res = await fetch(`http://127.0.0.1:8000/api/trainee/${trainee.id}/report-card/`);
         if(res.ok) {
            setProfileData(await res.json());
         }
      } catch (e) {
          console.error("Failed to load profile", e);
      }
  };

  const filteredTrainees = useMemo(() => {
    return trainees.filter(
      (t) =>
        t.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.username.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [trainees, searchTerm]);

  const filteredSessions = useMemo(() => {
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.session_type.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [sessions, searchTerm]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header aligned with clean brand styling */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            Training Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your assigned trainees and sessions
          </p>
        </div>
        <Button onClick={openCreateModal} className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium">
          + Create New Session
        </Button>
      </div>

      {/* Surface Tabs */}
      <div className="flex gap-2 border-b border-border bg-muted/30 p-1 rounded-t-lg">
        {(["sessions", "trainees"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setSearchTerm("");
            }}
            className={`px-5 py-2.5 font-medium text-sm rounded-md transition-all ${
              activeTab === tab
                ? "bg-white text-primary shadow-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            {tab === "trainees" ? "Trainee Directory" : "My Schedule"}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 w-5 h-5 text-muted-foreground" />
        <Input
          type="text"
          placeholder={`Search ${activeTab}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 bg-white border-border"
        />
      </div>

      {loading ? (
        <div className="p-12 text-center text-muted-foreground animate-pulse">Loading data from backend...</div>
      ) : (
        <>
          {/* Content - Sessions */}
          {activeTab === "sessions" && (
            <div className="space-y-4">
              {filteredSessions.length > 0 ? (
                filteredSessions.map((session) => (
                  <Card
                    key={session.id}
                    className="p-5 hover:shadow-md transition-shadow border-l-4"
                    style={{ borderLeftColor: session.is_completed ? '#10b981' : '#0056B2' }}
                  >
                    <div className="flex flex-col md:flex-row items-start justify-between mb-4 gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                            session.is_completed
                              ? "bg-green-100 text-green-700"
                              : "bg-blue-50 text-primary"
                          }`}>
                            {session.is_completed ? "Completed" : "Active"}
                          </span>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {session.session_type}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-foreground font-display">{session.title}</h3>
                      </div>
                      
                      {!session.is_completed && (
                        <Button variant="outline" size="sm" onClick={() => openManageModal(session)} className="text-primary border-primary/20 hover:bg-primary/5">
                          Manage Session
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-muted/50 p-4 rounded-xl">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">Date</p>
                          <p className="text-sm font-semibold text-foreground">
                            {new Date(session.start_time).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">Time</p>
                          <p className="text-sm font-semibold text-foreground">
                            {new Date(session.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">Location/Link</p>
                          <p className="text-sm font-semibold text-primary truncate max-w-[120px]">
                            {session.location || session.meeting_link || 'TBD'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">Enrolled</p>
                          <p className="text-sm font-semibold text-foreground">
                            {session.trainees?.length || 0} Students
                          </p>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <Card className="p-12 text-center bg-white border-dashed">
                  <p className="text-muted-foreground font-medium">
                    No sessions match your search.
                  </p>
                </Card>
              )}
            </div>
          )}

          {/* Content - Trainees */}
          {activeTab === "trainees" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredTrainees.length > 0 ? (
                filteredTrainees.map((trainee) => (
                  <Card
                    key={trainee.id}
                    className="p-5 hover:shadow-lg transition-all border-border bg-white group"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {trainee.first_name?.[0]}{trainee.last_name?.[0] || trainee.username[0].toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">
                            {trainee.first_name} {trainee.last_name}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            @{trainee.username}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Status</span>
                        <span className="font-medium text-green-600 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      </div>
                      <div className="pt-4 border-t border-border mt-4">
                        <Button variant="ghost" onClick={() => openProfileModal(trainee)} className="w-full text-primary hover:text-primary hover:bg-primary/5">
                          View Profile
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <Card className="p-12 text-center col-span-full border-dashed bg-white">
                  <p className="text-muted-foreground font-medium">No trainees found.</p>
                </Card>
              )}
            </div>
          )}
        </>
      )}

      {/* Modal Implementation */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="max-w-lg w-full p-6 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
               <h2 className="text-xl font-bold">
                 {modalType === 'create' ? 'Create New Session' : modalType === 'manage' ? 'Manage Session' : 'Trainee Profile'}
               </h2>
               <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                 <X className="w-5 h-5"/>
               </button>
            </div>
            
            {(modalType === 'create' || modalType === 'manage') && (
              <form onSubmit={handleSaveSession} className="space-y-4">
                 <div>
                   <label className="text-sm font-medium block mb-1">Title</label>
                   <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
                 </div>
                 <div>
                   <label className="text-sm font-medium block mb-1">Course</label>
                   <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                           value={formData.course} 
                           onChange={e => setFormData({...formData, course: e.target.value})} 
                           required>
                      {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                   </select>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium block mb-1">Start Time</label>
                      <Input type="datetime-local" value={formData.start_time} onChange={e => setFormData({...formData, start_time: e.target.value})} required />
                    </div>
                    <div>
                      <label className="text-sm font-medium block mb-1">End Time</label>
                      <Input type="datetime-local" value={formData.end_time} onChange={e => setFormData({...formData, end_time: e.target.value})} required />
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium block mb-1">Location</label>
                      <Input value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                    </div>
                    <div>
                      <label className="text-sm font-medium block mb-1">Session Type</label>
                      <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                           value={formData.session_type} 
                           onChange={e => setFormData({...formData, session_type: e.target.value})} 
                           required>
                           <option value="VIRTUAL">Virtual</option>
                           <option value="CLASSROOM">Classroom</option>
                           <option value="SELF_PACED">Self-Paced</option>
                      </select>
                    </div>
                 </div>
                 {modalType === 'manage' && (
                    <div className="flex items-center gap-2 mt-2">
                       <input type="checkbox" id="completed" checked={formData.is_completed} onChange={e => setFormData({...formData, is_completed: e.target.checked})} className="w-4 h-4 text-primary" />
                       <label htmlFor="completed" className="text-sm font-medium cursor-pointer">Mark as Completed</label>
                    </div>
                 )}
                 <div className="flex justify-end pt-4">
                    <Button type="button" variant="outline" className="mr-2" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                    <Button type="submit">Save Session</Button>
                 </div>
              </form>
            )}

            {modalType === 'profile' && profileData && (
                <div className="space-y-4">
                   <div className="flex items-center gap-4 border-b pb-4">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                        {selectedData?.first_name?.[0]}{selectedData?.last_name?.[0] || selectedData?.username?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{selectedData?.first_name} {selectedData?.last_name}</h3>
                        <p className="text-sm text-muted-foreground">@{selectedData?.username}</p>
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-4 rounded-xl text-center">
                         <p className="text-xs text-slate-500 font-semibold mb-1">Attendance Rate</p>
                         <p className="text-2xl font-bold text-primary">{profileData?.attendance?.rate}%</p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-xl text-center">
                         <p className="text-xs text-slate-500 font-semibold mb-1">Overall Score</p>
                         <p className="text-2xl font-bold text-primary">{profileData?.score_analysis?.overall_percentage}%</p>
                      </div>
                   </div>
                   <div className="pt-2 bg-muted/30 p-4 rounded-xl border border-muted mt-2">
                      <p className="text-sm text-slate-700"><strong>Performance Level: </strong> <span className={profileData?.score_analysis?.overall_percentage >= 75 ? 'text-green-600 font-medium' : 'text-amber-600 font-medium'}>{profileData?.score_analysis?.performance_level}</span></p>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed"><strong>Recommendation: </strong> {profileData?.score_analysis?.general_recommendation}</p>
                   </div>
                </div>
            )}
            {modalType === 'profile' && !profileData && (
                <div className="py-12 flex flex-col items-center justify-center text-slate-500 animate-pulse">
                   <div className="w-8 h-8 rounded-full border-4 border-primary/20 border-t-primary animate-spin mb-4"></div>
                   Loading profile data...
                </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

export default TrainerTrainingManagement;
