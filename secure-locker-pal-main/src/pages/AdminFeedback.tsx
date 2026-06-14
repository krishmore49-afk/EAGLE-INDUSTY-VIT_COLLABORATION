import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Star, Search, MessageSquare, Filter } from "lucide-react";
import { feedbacks } from "@/data/mockTrainingData";

const AdminFeedback: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState<"all" | "Trainer" | "Trainee">(
    "all"
  );
  const [sortBy, setSortBy] = useState<"latest" | "highest" | "lowest">(
    "latest"
  );

  // Filter feedbacks
  const filtered = feedbacks
    .filter((f) => {
      const matchSearch =
        f.toUserName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.fromUserName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.comment.toLowerCase().includes(searchTerm.toLowerCase());

      const matchRole =
        filterRole === "all" || f.fromUserRole === filterRole;

      return matchSearch && matchRole;
    })
    .sort((a, b) => {
      if (sortBy === "latest") {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      } else if (sortBy === "highest") {
        return b.rating - a.rating;
      } else {
        return a.rating - b.rating;
      }
    });

  const avgRating =
    feedbacks.length > 0
      ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
      : "0";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Feedback Management
        </h1>
        <p className="text-gray-600 mt-1">
          View and manage all feedback submissions
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-gray-600 font-medium">Total Feedback</p>
          <p className="text-3xl font-bold text-blue-600 mt-1">
            {feedbacks.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 font-medium">Average Rating</p>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-3xl font-bold text-yellow-600">{avgRating}★</p>
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 font-medium">High Ratings (4+)</p>
          <p className="text-3xl font-bold text-green-600 mt-1">
            {feedbacks.filter((f) => f.rating >= 4).length}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search by name or comment..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <select
            value={filterRole}
            onChange={(e) =>
              setFilterRole(e.target.value as "all" | "Trainer" | "Trainee")
            }
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Roles</option>
            <option value="Trainer">From Trainers</option>
            <option value="Trainee">From Trainees</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "latest" | "highest" | "lowest")
            }
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="latest">Latest First</option>
            <option value="highest">Highest Rating</option>
            <option value="lowest">Lowest Rating</option>
          </select>
        </div>
      </Card>

      {/* Feedback List */}
      <div className="space-y-4">
        {filtered.length > 0 ? (
          filtered.map((feedback) => (
            <Card
              key={feedback.id}
              className={`p-6 border-l-4 ${
                feedback.rating >= 4
                  ? "border-l-green-500 bg-gradient-to-r from-green-50 to-transparent"
                  : feedback.rating === 3
                  ? "border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-transparent"
                  : "border-l-red-500 bg-gradient-to-r from-red-50 to-transparent"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="inline-block px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {feedback.fromUserRole}
                    </span>
                    <p className="font-semibold text-gray-900">
                      {feedback.fromUserName}
                    </p>
                  </div>
                  <p className="text-sm text-gray-600">
                    About: <strong>{feedback.toUserName}</strong>
                  </p>
                  <p className="text-xs text-gray-500">{feedback.date}</p>
                </div>

                <div className="text-right">
                  <div className="flex items-center gap-1 justify-end mb-2">
                    {Array.from({ length: feedback.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-5 h-5 fill-yellow-500 text-yellow-500"
                      />
                    ))}
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {feedback.rating}.0
                  </p>
                </div>
              </div>

              <p className="text-gray-700 mb-4">{feedback.comment}</p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-4 border-t border-gray-200">
                <div className="text-center">
                  <p className="text-xs text-gray-600 font-medium">
                    Content Quality
                  </p>
                  <p className="text-lg font-bold text-blue-600">
                    {feedback.categories.contentQuality}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-600 font-medium">Delivery</p>
                  <p className="text-lg font-bold text-purple-600">
                    {feedback.categories.delivery}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-600 font-medium">Engagement</p>
                  <p className="text-lg font-bold text-green-600">
                    {feedback.categories.engagement}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-600 font-medium">
                    Time Mgmt
                  </p>
                  <p className="text-lg font-bold text-orange-600">
                    {feedback.categories.timeManagement}
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Session: {feedback.sessionTopic}
                </p>
              </div>
            </Card>
          ))
        ) : (
          <Card className="p-12 text-center">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 font-medium">No feedback found</p>
            <p className="text-sm text-gray-500 mt-1">
              Adjust your filters to see feedback
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminFeedback;
