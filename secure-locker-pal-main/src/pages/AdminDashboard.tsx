import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  BookOpen,
  TrendingUp,
  Award,
  Calendar,
  MessageSquare,
  Download,
  Mail,
} from "lucide-react";
import {
  LineChartComponent,
  BarChartComponent,
  ChartWrapper,
} from "@/components/TrainingCharts";
import { exportToPDF, simulateEmailSend } from "@/lib/exportUtils";

interface TrainerData {
  id: string;
  name: string;
  score: number;
  averageRating: number;
  performance: number;
  sessionsCount: number;
  attendance: number;
  expertise: string[];
}

interface TraineeData {
  id: string;
  name: string;
  score: number;
  attendance: number;
}

interface SessionData {
  id: string;
  topic: string;
  date: string;
  status: string;
  attendancePercentage: number;
  trainerId: string;
}

const AdminDashboard: React.FC = () => {
  const [selectedTrainer, setSelectedTrainer] = useState<string | null>(null);
  
  const [trainers, setTrainers] = useState<TrainerData[]>([]);
  const [trainees, setTrainees] = useState<TraineeData[]>([]);
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("http://localhost:8000/api/admin-dashboard/");
        if (response.ok) {
          const data = await response.json();
          setTrainers(data.trainers || []);
          setTrainees(data.trainees || []);
          setSessions(data.sessions || []);
        }
      } catch (error) {
        console.error("Error fetching admin dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading dashboard data...</div>;
  }

  // Calculate KPIs
  const totalTrainers = trainers.length;
  const totalTrainees = trainees.length;
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter(
    (s) => s.status === "Completed"
  ).length;
  const avgAttendance =
    Math.round(
      sessions.reduce((sum, s) => sum + s.attendancePercentage, 0) /
        sessions.length
    ) || 0;

  // Chart data - Trainer Performance
  const trainerPerformanceData = trainers.map((t) => ({
    name: t.name.split(" ")[0],
    score: t.score,
    rating: t.averageRating * 20, // Scale to 100
    performance: t.performance,
  }));

  // Chart data - Session Status
  const sessionStatusData = [
    { name: "Completed", value: sessions.filter((s) => s.status === "Completed").length },
    { name: "Ongoing", value: sessions.filter((s) => s.status === "Ongoing").length },
    { name: "Scheduled", value: sessions.filter((s) => s.status === "Scheduled").length },
  ];

  // Chart data - Trainee Performance
  const traineePerformanceData = trainees.slice(0, 6).map((t) => ({
    name: t.name.split(" ")[0],
    score: t.score,
    attendance: t.attendance,
  }));

  // Selected trainer details
  const selectedTrainerInfo = selectedTrainer
    ? trainers.find((t) => t.id === selectedTrainer)
    : null;
  const trainerSessions = sessions.filter(
    (s) => s.trainerId === selectedTrainer
  );

  const handleExportReport = (reportType: string) => {
    exportToPDF("admin-dashboard-content", `${reportType.replace(/ /g, "_")}_Report.pdf`);
  };

  const handleSendReport = (reportType: string) => {
    simulateEmailSend(
      "admin@company.com",
      `${reportType} Report - ${new Date().toLocaleDateString()}`,
      `Please find attached the ${reportType} for the training system.`
    );
  };

  const gapAnalysisData = [
    { topic: "Fire Safety", score: 65, status: "Critical" },
    { topic: "Chemical Handling", score: 72, status: "Warning" },
    { topic: "Emergency Evacuation", score: 78, status: "Warning" },
    { topic: "First Aid Basics", score: 85, status: "Good" },
  ];

  return (
    <div id="admin-dashboard-content" className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Complete overview of training system and all user activities
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <KPICard
          icon={<Users className="w-6 h-6" />}
          label="Total Trainers"
          value={totalTrainers}
          trend={"+5%"}
          color="bg-blue-500"
        />
        <KPICard
          icon={<Users className="w-6 h-6" />}
          label="Total Trainees"
          value={totalTrainees}
          trend={"+8%"}
          color="bg-purple-500"
        />
        <KPICard
          icon={<BookOpen className="w-6 h-6" />}
          label="Total Sessions"
          value={totalSessions}
          trend={"+3%"}
          color="bg-green-500"
        />
        <KPICard
          icon={<Award className="w-6 h-6" />}
          label="Completed"
          value={completedSessions}
          trend={`${Math.round((completedSessions / totalSessions) * 100)}%`}
          color="bg-orange-500"
        />
        <KPICard
          icon={<TrendingUp className="w-6 h-6" />}
          label="Avg Attendance"
          value={`${avgAttendance}%`}
          trend={"+2%"}
          color="bg-pink-500"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartWrapper
          title="Trainer Performance Index"
          description="Score and ratings of all trainers"
        >
          <BarChartComponent
            data={trainerPerformanceData}
            dataKey="score"
            fill="#8b5cf6"
          />
        </ChartWrapper>

        <ChartWrapper
          title="Trainee Performance Distribution"
          description="Performance scores across trainees"
        >
          <LineChartComponent
            data={traineePerformanceData}
            dataKey="score"
            stroke="#3b82f6"
          />
        </ChartWrapper>
      </div>

      {/* Gap Analysis Section */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Gap Analysis (Low Scoring Topics)
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Topic</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Average Score</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {gapAnalysisData.map((gap, idx) => (
                <tr key={idx}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{gap.topic}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{gap.score}%</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full min-w-[70px] justify-center ${
                      gap.status === "Critical" ? "bg-red-100 text-red-800" :
                      gap.status === "Warning" ? "bg-yellow-100 text-yellow-800" :
                      "bg-green-100 text-green-800"
                    }`}>
                      {gap.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Trainer Selection & Details */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Trainer Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Trainer
            </label>
            <select
              value={selectedTrainer || ""}
              onChange={(e) => setSelectedTrainer(e.target.value || null)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Select a Trainer --</option>
              {trainers.map((trainer) => (
                <option key={trainer.id} value={trainer.id}>
                  {trainer.name} - {trainer.expertise[0]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedTrainerInfo && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 font-medium">Score</p>
                <p className="text-2xl font-bold text-blue-600">
                  {selectedTrainerInfo.score}
                </p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 font-medium">Sessions</p>
                <p className="text-2xl font-bold text-purple-600">
                  {selectedTrainerInfo.sessionsCount}
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 font-medium">Rating</p>
                <p className="text-2xl font-bold text-green-600">
                  {selectedTrainerInfo.averageRating.toFixed(1)}★
                </p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 font-medium">Attendance</p>
                <p className="text-2xl font-bold text-orange-600">
                  {selectedTrainerInfo.attendance}%
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">
                Expertise Areas
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedTrainerInfo.expertise.map((exp) => (
                  <span
                    key={exp}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                  >
                    {exp}
                  </span>
                ))}
              </div>
            </div>

            {trainerSessions.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">
                  Assigned Sessions ({trainerSessions.length})
                </h4>
                <div className="space-y-2">
                  {trainerSessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-gray-900">
                          {session.topic}
                        </p>
                        <p className="text-sm text-gray-500">{session.date}</p>
                      </div>
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          session.status === "Completed"
                            ? "bg-green-100 text-green-800"
                            : session.status === "Ongoing"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {session.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Report Generation Section */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Generate & Export Reports
        </h3>
        <div className="space-y-3">
          {[
            "Training Performance",
            "Compliance Audit",
            "Attendance Audit Trail",
          ].map((reportType) => (
            <div
              key={reportType}
              className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200"
            >
              <span className="font-medium text-gray-900">{reportType}</span>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleExportReport(reportType)}
                  size="sm"
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
                >
                  <Download className="w-4 h-4" />
                  Export PDF
                </Button>
                <Button
                  onClick={() => handleSendReport(reportType)}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  Send Email
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

interface KPICardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  trend: string;
  color: string;
}

const KPICard: React.FC<KPICardProps> = ({
  icon,
  label,
  value,
  trend,
  color,
}) => {
  return (
    <Card className="p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-600 font-medium">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          <p className="text-xs text-green-600 font-semibold mt-2">{trend}</p>
        </div>
        <div
          className={`p-3 rounded-lg text-white ${color} opacity-90`}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
};

export default AdminDashboard;
