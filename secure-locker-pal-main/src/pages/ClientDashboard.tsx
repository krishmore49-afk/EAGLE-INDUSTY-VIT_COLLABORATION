import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  TrendingUp,
  Award,
  BarChart3,
  Download,
  Mail,
} from "lucide-react";
import {
  LineChartComponent,
  BarChartComponent,
  PieChartComponent,
  ChartWrapper,
} from "@/components/TrainingCharts";
import { exportToPDF, simulateEmailSend } from "@/lib/exportUtils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const ClientDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const handleCardClick = (metric: string) => {
    setSelectedMetric(metric);
    setIsDialogOpen(true);
  };


  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/client/1/dashboard/")
      .then((res) => res.json())
      .then((data) => {
        setDashboardData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch client dashboard data:", err);
        setLoading(false);
      });
  }, []);

  const totalTrainees = dashboardData?.totalTrainees || 0;
  const totalTrainings = dashboardData?.totalTrainings || 0;
  const totalSessions = dashboardData?.totalSessions || 0;
  const certificationCompleted = dashboardData?.certificationCompleted || 0;
  const avgAttendance = dashboardData?.avgAttendance || 0;
  const avgPerformance = dashboardData?.avgPerformance || 0;

  const chartTrainees = dashboardData?.trainees || [];
  const chartTrainings = dashboardData?.trainings || [];

  // Chart data - Trainee Performance Distribution
  const traineePerformanceData = chartTrainees.map((t: any) => ({
    name: t.name.split(" ")[0],
    score: t.score,
    attendance: t.attendance,
    performance: t.performance,
  }));

  // Chart data - Training Status
  const trainingStatusData = dashboardData?.trainingStatusData || [];
  
  const traineesData = dashboardData?.traineePerformanceData || [];

  // Chart data - Top Performers
  const topPerformers = [...traineesData].sort((a: any, b: any) => b.score - a.score).slice(0, 5);
  const topPerformerData = topPerformers.map((t: any) => ({
    name: t.name.split(" ")[0],
    score: t.score,
  }));

  // Chart data - Monthly trend
  const monthlyTrendData = [
    { name: "Jan", traineesEnrolled: 2, completionRate: 85 },
    { name: "Feb", traineesEnrolled: 5, completionRate: 88 },
    { name: "Mar", traineesEnrolled: 8, completionRate: 90 },
  ];

  // Chart data - Department Distribution
  const departmentStats = dashboardData?.departmentStats || [];

  const handleExportAnalytics = () => {
    exportToPDF("client-dashboard-content", `Client_Analytics_Report.pdf`);
  };

  const handleSendAnalyticsEmail = () => {
    simulateEmailSend(
      "client@company.com",
      `Trainee Analytics Report - ${new Date().toLocaleDateString()}`,
      `Please find attached the comprehensive trainee analytics and performance report.`
    );
  };

  const trainingCompletionData = [
    { name: "Completed", value: dashboardData?.completedTrainings || 85 },
    { name: "Target Remaining", value: dashboardData?.targetRemaining || 15 },
  ];
  
  const safetyReadiness = dashboardData?.safetyReadiness || 88;

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading client dashboard...</div>;
  }

  return (
    <div id="client-dashboard-content" className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Training Analytics & Reports
          </h1>
          <p className="text-gray-600 mt-1">
            Comprehensive overview of trainee performance and compliance metrics
          </p>
        </div>
        <Button onClick={handleExportAnalytics} className="flex items-center gap-2">
          <Download className="w-4 h-4" /> Export Report to PDF
        </Button>
      </div>

      {/* Safety Readiness / Campus Compliance Report */}
      <Card className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h3 className="text-xl font-bold text-blue-900">Campus Compliance Report</h3>
            <p className="text-blue-700 mt-1">Overall readiness and safety compliance score across all departments.</p>
          </div>
          <div className="flex items-center justify-center p-4 bg-white rounded-full h-24 w-24 shadow-sm border-4 border-blue-500">
            <span className="text-2xl font-bold text-blue-600">{safetyReadiness}%</span>
          </div>
        </div>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <KPICard
          icon={<Users className="w-6 h-6" />}
          label="Total Trainees"
          value={totalTrainees}
          color="bg-blue-500"
          onClick={() => handleCardClick("Trainees")}
        />
        <KPICard
          icon={<BarChart3 className="w-6 h-6" />}
          label="Total Trainings"
          value={totalTrainings}
          color="bg-purple-500"
          onClick={() => handleCardClick("Trainings")}
        />
        <KPICard
          icon={<Award className="w-6 h-6" />}
          label="Certifications"
          value={certificationCompleted}
          color="bg-green-500"
          onClick={() => handleCardClick("Certifications")}
        />
        <KPICard
          icon={<TrendingUp className="w-6 h-6" />}
          label="Avg Attendance"
          value={`${avgAttendance}%`}
          color="bg-orange-500"
        />
        <KPICard
          icon={<BarChart3 className="w-6 h-6" />}
          label="Avg Performance"
          value={`${avgPerformance}%`}
          color="bg-pink-500"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartWrapper
          title="Training Completion vs Target"
          description="Percentage of training completed vs ongoing target"
        >
          <PieChartComponent data={trainingCompletionData} />
        </ChartWrapper>

        <ChartWrapper
          title="Training Status Distribution"
          description="Current status of all trainings"
        >
          <PieChartComponent data={trainingStatusData} />
        </ChartWrapper>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartWrapper
          title="Top Performing Trainees"
          description="Top 5 trainees by performance score"
        >
          <BarChartComponent
            data={topPerformerData}
            dataKey="score"
            fill="#10b981"
          />
        </ChartWrapper>

        <ChartWrapper
          title="Trainee Distribution by Department"
          description="Trainee enrollment across departments"
        >
          <PieChartComponent data={departmentStats} />
        </ChartWrapper>
      </div>

      {/* Monthly Trend */}
      <ChartWrapper
        title="Monthly Training Trend"
        description="Trainees enrolled and completion rates over months"
      >
        <LineChartComponent
          data={monthlyTrendData}
          dataKey="traineesEnrolled"
          stroke="#ec4899"
          height={250}
        />
      </ChartWrapper>

      {/* Top Performers Table */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Top 10 Performing Trainees
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-2 font-semibold text-gray-700">
                  Name
                </th>
                <th className="text-left py-3 px-2 font-semibold text-gray-700">
                  Department
                </th>
                <th className="text-left py-3 px-2 font-semibold text-gray-700">
                  Score
                </th>
                <th className="text-left py-3 px-2 font-semibold text-gray-700">
                  Attendance
                </th>
                <th className="text-left py-3 px-2 font-semibold text-gray-700">
                  Completed Sessions
                </th>
              </tr>
            </thead>
            <tbody>
              {(dashboardData?.traineePerformanceData || [])
                .slice()
                .sort((a:any, b:any) => b.score - a.score)
                .slice(0, 10)
                .map((trainee:any, idx:number) => (
                  <tr key={trainee.id} className="border-b border-gray-100">
                    <td className="py-3 px-2">
                      <p className="font-medium text-gray-900">
                        {idx + 1}. {trainee.name}
                      </p>
                    </td>
                    <td className="py-3 px-2 text-gray-600">
                      {trainee.department}
                    </td>
                    <td className="py-3 px-2">
                      <span className="font-semibold text-blue-600">
                        {trainee.score}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <span className="font-semibold text-green-600">
                        {trainee.attendance}%
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {trainee.completedSessionsCount}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Overall Compliance Status */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Compliance Overview
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-600 font-medium mb-2">
              Mandatory Trainings Completed
            </p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-blue-600">
                {totalTrainees > 0 ? Math.round((certificationCompleted / totalTrainees) * 100) : 0}%
              </p>
              <p className="text-sm text-gray-600">
                ({certificationCompleted}/{totalTrainees})
              </p>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-600 font-medium mb-2">
              Certification Completion Rate
            </p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-green-600">
                {Math.round((certificationCompleted / totalTrainees) * 100)}%
              </p>
              <p className="text-sm text-gray-600">
                ({certificationCompleted}/{totalTrainees})
              </p>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-600 font-medium mb-2">
              Average Attendance Rate
            </p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-orange-600">
                {avgAttendance}%
              </p>
              <p className="text-sm text-gray-600">Across all trainees</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Export Section */}
      <Card className="p-6 bg-gradient-to-br from-emerald-50 to-teal-50">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Export Analytics Report
        </h3>
        <p className="text-gray-600 mb-4">
          Download comprehensive trainee performance and compliance analytics
        </p>
        <div className="flex gap-3">
          <Button
            onClick={handleExportAnalytics}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700"
          >
            <Download className="w-4 h-4" />
            Export Report
          </Button>
          <Button
            onClick={handleSendAnalyticsEmail}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Mail className="w-4 h-4" />
            Send Email
          </Button>
        </div>
      </Card>
    </div>
  );
};

interface KPICardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
  onClick?: () => void;
}

const KPICard: React.FC<KPICardProps> = ({ icon, label, value, color, onClick }) => {
  return (
    <Card 
      className={`p-4 transition-all ${onClick ? 'cursor-pointer hover:shadow-xl hover:ring-2 hover:ring-blue-100 hover:-translate-y-1 duration-200' : 'hover:shadow-lg'}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-600 font-medium">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-lg text-white ${color} opacity-90`}>
          {icon}
        </div>
      </div>
    </Card>
  );
};

export default ClientDashboard;
