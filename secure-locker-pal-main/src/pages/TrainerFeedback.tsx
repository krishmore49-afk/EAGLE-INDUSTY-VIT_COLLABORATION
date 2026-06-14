import React, { useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, Edit, Send } from "lucide-react";
import { feedbacks, sessions, trainees } from "@/data/mockTrainingData";
import { toast } from "sonner";

const TrainerFeedback: React.FC = () => {
  const { user } = useAuth();
  const trainerId = user?.trainerId || "T001";
  const [activeTab, setActiveTab] = useState<"received" | "submit">("received");
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");

  // Get feedback received by this trainer
  const receivedFeedback = useMemo(() => {
    return feedbacks.filter((f) => f.toUserId === trainerId);
  }, [trainerId]);

  // Get trainer's sessions
  const trainerSessions = useMemo(() => {
    return sessions.filter((s) => s.trainerId === trainerId);
  }, [trainerId]);

  // Calculate metrics
  const avgRating =
    receivedFeedback.length > 0
      ? (
          receivedFeedback.reduce((sum, f) => sum + f.rating, 0) /
          receivedFeedback.length
        ).toFixed(1)
      : "0";

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedSessionId || !comment.trim()) {
      toast.error("Please fill all fields");
      return;
    }

    toast.success("Feedback submitted successfully!");
    setComment("");
    setRating(5);
    setSelectedSessionId("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Feedback Management
        </h1>
        <p className="text-gray-600 mt-1">
          Receive feedback from trainees and submit session feedback
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {(["received", "submit"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 font-medium border-b-2 transition-colors ${
              activeTab === tab
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            {tab === "received" ? "Feedback Received" : "Submit Feedback"}
          </button>
        ))}
      </div>

      {/* Received Feedback */}
      {activeTab === "received" && (
        <div className="space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100">
              <p className="text-sm text-gray-600 font-medium">Total Feedback</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">
                {receivedFeedback.length}
              </p>
            </Card>
            <Card className="p-4 bg-gradient-to-br from-yellow-50 to-yellow-100">
              <p className="text-sm text-gray-600 font-medium">Average Rating</p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-3xl font-bold text-yellow-600">{avgRating}</p>
                <Star className="w-6 h-6 fill-yellow-500 text-yellow-500" />
              </div>
            </Card>
            <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100">
              <p className="text-sm text-gray-600 font-medium">High Ratings</p>
              <p className="text-3xl font-bold text-green-600 mt-1">
                {receivedFeedback.filter((f) => f.rating >= 4).length}
              </p>
            </Card>
          </div>

          {/* Feedback List */}
          {receivedFeedback.length > 0 ? (
            <div className="space-y-4">
              {receivedFeedback.map((feedback) => (
                <Card
                  key={feedback.id}
                  className={`p-6 border-l-4 ${
                    feedback.rating >= 4
                      ? "border-l-green-500"
                      : feedback.rating === 3
                      ? "border-l-yellow-500"
                      : "border-l-red-500"
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-gray-900">
                        {feedback.fromUserName}
                      </p>
                      <p className="text-sm text-gray-600">
                        {feedback.sessionTopic}
                      </p>
                      <p className="text-xs text-gray-500">{feedback.date}</p>
                    </div>

                    <div className="text-right">
                      <div className="flex items-center gap-1 justify-end mb-2">
                        {Array.from({ length: feedback.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4 fill-yellow-500 text-yellow-500"
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-700 mb-4">{feedback.comment}</p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-4 border-t border-gray-200 text-center">
                    <div>
                      <p className="text-xs text-gray-600 font-medium">
                        Content
                      </p>
                      <p className="font-bold text-blue-600">
                        {feedback.categories.contentQuality}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 font-medium">
                        Delivery
                      </p>
                      <p className="font-bold text-purple-600">
                        {feedback.categories.delivery}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 font-medium">
                        Engagement
                      </p>
                      <p className="font-bold text-green-600">
                        {feedback.categories.engagement}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 font-medium">Time</p>
                      <p className="font-bold text-orange-600">
                        {feedback.categories.timeManagement}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <Star className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 font-medium">No feedback received</p>
              <p className="text-sm text-gray-500 mt-1">
                Complete your sessions to receive feedback from trainees
              </p>
            </Card>
          )}
        </div>
      )}

      {/* Submit Feedback */}
      {activeTab === "submit" && (
        <Card className="p-6">
          <form onSubmit={handleSubmitFeedback} className="space-y-6">
            {/* Session Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Select Session *
              </label>
              <select
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">-- Select a session --</option>
                {trainerSessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.topic} - {session.date}
                  </option>
                ))}
              </select>
            </div>

            {/* Rating */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Session Rating *
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    onMouseEnter={() => setHoveredRating(value)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        value <= (hoveredRating || rating)
                          ? "fill-yellow-500 text-yellow-500"
                          : "text-gray-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Your Feedback *
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your session feedback for management..."
                rows={5}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2"
            >
              <Send className="w-4 h-4" />
              Submit Feedback
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
};

export default TrainerFeedback;
