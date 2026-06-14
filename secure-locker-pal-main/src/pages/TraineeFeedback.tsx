
import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, Send } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function TraineeFeedback() {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState("");
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSession, setSelectedSession] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    // Fetch completed sessions so the trainee can select which to give feedback on
    fetch(`http://127.0.0.1:8000/api/trainee/${user.id}/completed/`)
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        setSessions(data || []);
        if (data?.length > 0) setSelectedSession(data[0].id);
      })
      .catch(() => {});
  }, [user?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please provide a rating before submitting.");
      return;
    }
    if (!selectedSession) {
      toast.error("Please select a session.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/feedbacks/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session: selectedSession,
          trainee: user?.id,
          rating: rating,
          comments: feedbackText,
        }),
      });

      if (res.ok) {
        toast.success("Thank you for your feedback!");
        setRating(0);
        setFeedbackText("");
      } else {
        const err = await res.json();
        toast.error(err?.detail || "Failed to submit feedback");
      }
    } catch {
      toast.error("Network error, please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div className="flex flex-col gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Session Feedback</h1>
        <p className="text-slate-500 mt-1">Your response helps us improve the quality of our training sessions.</p>
      </div>

      <Card className="p-8 shadow-sm border-none ring-1 ring-slate-200 bg-white">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Session selector */}
          <div>
            <h3 className="font-bold text-lg text-slate-800 mb-4">Select a session to rate</h3>
            {sessions.length > 0 ? (
              <select
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                className="w-full flex h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                {sessions.map((s: any) => (
                  <option key={s.id} value={s.id}>{s.title} — {s.date}</option>
                ))}
              </select>
            ) : (
              <p className="text-slate-500 text-sm">No completed sessions available for feedback yet.</p>
            )}
          </div>

          <div>
            <h3 className="font-bold text-lg text-slate-800 mb-4">How would you rate this session?</h3>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="p-2 transition-all hover:scale-110"
                >
                  <Star 
                    className={`w-10 h-10 ${
                      (hoveredRating || rating) >= star 
                        ? "fill-amber-400 text-amber-400" 
                        : "fill-slate-100 text-slate-300"
                    } transition-colors duration-200`} 
                  />
                </button>
              ))}
            </div>
            {rating > 0 && <p className="text-amber-600 font-medium mt-2 ml-2">You rated {rating} out of 5 stars.</p>}
          </div>

          <div>
            <h3 className="font-bold text-lg text-slate-800 mb-4">Do you have any comments or suggestions?</h3>
            <textarea
              className="w-full min-h-[160px] p-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-y"
              placeholder="Tell us what you liked or what could be improved..."
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
            />
          </div>

          <Button 
            type="submit" 
            className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 px-12 rounded-xl text-lg"
            disabled={isSubmitting || sessions.length === 0}
          >
            {isSubmitting ? "Submitting..." : "Submit Feedback"} <Send className="w-5 h-5 ml-2" />
          </Button>
        </form>
      </Card>
    </div>
  );
}
