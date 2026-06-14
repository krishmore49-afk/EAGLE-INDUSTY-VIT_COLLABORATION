import React, { useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  LineChartComponent,
  BarChartComponent,
  PieChartComponent,
} from "@/components/TrainingCharts";
import { generatePDF, simulateEmailSend } from "@/lib/exportUtils";
import {
  trainees,
  trainings,
  sessions,
  attendances,
  batches,
} from "@/data/mockTrainingData";
import { Download, Mail, Users, Briefcase, Award, TrendingUp } from "lucide-react";
import { toast } from "sonner";

const ClientAnalytics: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<
    "overview" | "compliance" | "topPerformers"
  >("overview");

  // Calculate Key Metrics (Trainee Focus Only)
  const metrics = useMemo(() => {
    const totalTrainees = trainees.length;
    const totalTrainings = trainings.length;
    const certificationsEarned = trainees.filter(
      (t) => t.completedSessions.length >= 3
    ).length;
    const avgAttendance = (
      attendances.reduce((sum, a) => {
        return sum + (a.status === "Present" ? 1 : 0);
      }, 0) / Math.max(attendances.length, 1)
    ).toFixed(1);
    const avgPerformance = (
      trainees.reduce((sum, t) => sum + t.score, 0) / totalTrainees
    ).toFixed(1);

    return {
      totalTrainees,
      totalTrainings,
      certificationsEarned,
      avgAttendance,
      avgPerformance,
    };
  }, []);

  // Trainee Performance Data for BarChart
  const traineePerformanceData = useMemo(() => {
    return trainees.map((t) => ({
      name: t.name.split(" ")[0],
      score: t.score,
      attendance: Math.round(t.attendance),
    }));
  }, []);

  // Training Completion Status
  const trainingCompletionData = useMemo(() => {
    const statusCounts = {
      Completed: trainings.filter((t) => t.status === "Completed").length,
      Ongoing: trainings.filter((t) => t.status === "Ongoing").length,
      Upcoming: trainings.filter((t) => t.status === "Upcoming").length,
      Cancelled: trainings.filter((t) => t.status === "Cancelled").length,
    };
    return Object.entries(statusCounts).map(([name, value]) => ({
      name,
      value,
    }));
  }, []);

  // Top 10 Performers
  const topPerformers = useMemo(() => {
    return trainees.sort((a, b) => b.score - a.score).slice(0, 10);
  }, []);

  // Department Distribution
  const departmentData = useMemo(() => {
    const deptMap: Record<string, number> = {};
    trainees.forEach((t) => {
      deptMap[t.department] = (deptMap[t.department] || 0) + 1;
    });
    return Object.entries(deptMap).map(([name, value]) => ({
      name,
      value,
    }));
  }, []);

  // Monthly Trainee Activity
  const monthlyActivityData = useMemo(() => {
    return [
      { name: "Jan", trainees: 35, completions: 8 },
      { name: "Feb", trainees: 42, completions: 12 },
      { name: "Mar", trainees: 38, completions: 15 },
      { name: "Apr", trainees: 45, completions: 18 },
      { name: "May", trainees: 52, completions: 22 },
      { name: "Jun", trainees: 58, completions: 28 },
    ];
  }, []);

  // Compliance Status
  const complianceStatus = useMemo(() => {
    const mandatoryTrainings = trainings.filter((t) => t.compliance).length;
    const compliant = trainees.filter(
      (t) => t.completedSessions.length >= mandatoryTrainings / 2
    ).length;
    return {
      mandatoryTrainings,
      compliantTrainees: compliant,
      compliance: (
        (compliant / trainees.length) *
        100
      ).toFixed(1),
    };
  }, []);

  const handleExportPDF = (reportType: string) => {
    const content =
      reportType === "performance"
        ? "Trainee Performance Report"
        : reportType === "compliance"
        ? "Compliance Audit Report"
        : "Training Implementation Report";

    generatePDF(content, `${reportType}_report.pdf`, {
      totalTrainees: metrics.totalTrainees,
      avgPerformance: metrics.avgPerformance,
      avgAttendance: metrics.avgAttendance,
      certificationsEarned: metrics.certificationsEarned,
    });

    toast.success(`${reportType} report exported!`);
  };

  const handleEmailReport = async (reportType: string) => {
    await simulateEmailSend(
      user?.email || "client@company.com",
      `${reportType} Report - Enterprise Training System`,
      `Your ${reportType} report has been generated.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analytics & Reports</h1>
        <p className="text-gray-600 mt-1">
          Trainee performance and compliance insights
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Total Trainees</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">
                {metrics.totalTrainees}
              </p>
            </div>
            <Users className="w-8 h-8 text-blue-400" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-purple-50 to-purple-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Trainings</p>
              <p className="text-3xl font-bold text-purple-600 mt-1">
                {metrics.totalTrainings}
              </p>
            </div>
            <Briefcase className="w-8 h-8 text-purple-400" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Certifications</p>
              <p className="text-3xl font-bold text-green-600 mt-1">
                {metrics.certificationsEarned}
              </p>
            </div>
            <Award className="w-8 h-8 text-green-400" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-yellow-50 to-yellow-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Avg Attendance</p>
              <p className="text-3xl font-bold text-yellow-600 mt-1">
                {metrics.avgAttendance}%
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-yellow-400" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-red-50 to-red-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Avg Performance</p>
              <p className="text-3xl font-bold text-red-600 mt-1">
                {metrics.avgPerformance}%
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-red-400" />
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {(["overview", "compliance", "topPerformers"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 font-medium border-b-2 transition-colors ${
              activeTab === tab
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            {tab === "overview"
              ? "Overview"
              : tab === "compliance"
              ? "Compliance"
              : "Top Performers"}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BarChartComponent
              title="Trainee Performance Index"
              description="Score distribution across trainees"
              data={traineePerformanceData}
              dataKey="score"
              fill="#3b82f6"
            />

            <PieChartComponent
              title="Training Status"
              description="Distribution of training completion status"
              data={trainingCompletionData}
            />
          </div>

          {/* Performance Insights */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Monthly Trainee Activity
            </h3>
            <LineChartComponent
              title=""
              description=""
              data={monthlyActivityData}
              dataKey="completions"
              stroke="#8b5cf6"
            />
          </Card>

          {/* Department Distribution */}
          <PieChartComponent
            title="Trainee Distribution by Department"
            description="Breakdown of trainees across departments"
            data={departmentData}
          />

          {/* Export Section */}
          <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Export Reports
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                <div>
                  <p className="font-semibold text-gray-900">
                    Trainee Performance Report
                  </p>
                  <p className="text-sm text-gray-600">
                    PDF export of trainee performance metrics
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleExportPDF("performance")}
                    size="sm"
                    className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700"
                  >
                    <Download className="w-4 h-4" />
                    PDF
                  </Button>
                  <Button
                    onClick={() => handleEmailReport("performance")}
                    size="sm"
                    variant="outline"
                    className="flex items-center gap-1"
                  >
                    <Mail className="w-4 h-4" />
                    Email
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                <div>
                  <p className="font-semibold text-gray-900">
                    Compliance Audit Report
                  </p>
                  <p className="text-sm text-gray-600">
                    PDF export of compliance metrics
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleExportPDF("compliance")}
                    size="sm"
                    className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700"
                  >
                    <Download className="w-4 h-4" />
                    PDF
                  </Button>
                  <Button
                    onClick={() => handleEmailReport("compliance")}
                    size="sm"
                    variant="outline"
                    className="flex items-center gap-1"
                  >
                    <Mail className="w-4 h-4" />
                    Email
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Compliance Tab */}
      {activeTab === "compliance" && (
        <div className="space-y-6">
          {/* Compliance Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100">
              <p className="text-sm text-gray-600 font-medium mb-2">
                Mandatory Trainings
              </p>
              <p className="text-4xl font-bold text-blue-600">
                {complianceStatus.mandatoryTrainings}
              </p>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100">
              <p className="text-sm text-gray-600 font-medium mb-2">
                Compliant Trainees
              </p>
              <p className="text-4xl font-bold text-green-600">
                {complianceStatus.compliantTrainees}
              </p>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100">
              <p className="text-sm text-gray-600 font-medium mb-2">
                Compliance Rate
              </p>
              <p className="text-4xl font-bold text-purple-600">
                {complianceStatus.compliance}%
              </p>
            </Card>
          </div>

          {/* Compliance Details */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Compliance Overview
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700">Mandatory Training Coverage</span>
                <span className="font-bold text-green-600">92%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700">Certification Completion</span>
                <span className="font-bold text-blue-600">
                  {metrics.certificationsEarned}/{metrics.totalTrainees}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700">Average Attendance Rate</span>
                <span className="font-bold text-purple-600">
                  {metrics.avgAttendance}%
                </span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Top Performers Tab */}
      {activeTab === "topPerformers" && (
        <div className="space-y-4">
          {topPerformers.length > 0 ? (
            topPerformers.map((performer, index) => (
              <Card key={performer.id} className="p-4 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {performer.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        {performer.department} • ID: {performer.employeeId}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">
                      {performer.score}%
                    </p>
                    <p className="text-xs text-gray-600">
                      {performer.completedSessions.length} sessions completed
                    </p>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <Card className="p-12 text-center">
              <Award className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 font-medium">No top performers yet</p>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default ClientAnalytics;
