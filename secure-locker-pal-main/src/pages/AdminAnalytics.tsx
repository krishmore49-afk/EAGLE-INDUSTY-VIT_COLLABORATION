import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChartComponent,
  LineChartComponent,
  ChartWrapper,
  PieChartComponent,
} from "@/components/TrainingCharts";
import { Download, Mail } from "lucide-react";
import { trainings, sessions, trainees } from "@/data/mockTrainingData";
import { exportToPDF as generatePDF, simulateEmailSend } from "@/lib/exportUtils";

const AdminAnalytics: React.FC = () => {
  const [selectedReport, setSelectedReport] = useState<"trainee" | "gap" | "compliance">(
    "trainee"
  );

  // Training completion data
  const trainingCompletion = trainings.map((t) => ({
    name: t.topic.substring(0, 15),
    completed: t.completedParticipants,
    total: t.participants,
    percentage: Math.round((t.completedParticipants / t.participants) * 100),
  }));

  // Gap analysis data
  const gapAnalysisData = [
    { name: "Fire Safety", gap: 5 },
    { name: "Data Protection", gap: 2 },
    { name: "GDPR Compliance", gap: 8 },
    { name: "Leadership", gap: 3 },
    { name: "Technical Skills", gap: 6 },
  ];

  // Compliance by department
  const complianceByDept = [
    { name: "Operations", value: 80 },
    { name: "HR", value: 95 },
    { name: "IT", value: 85 },
    { name: "Finance", value: 90 },
    { name: "Sales", value: 75 },
    { name: "Marketing", value: 82 },
  ];

  // Monthly trend
  const monthlyTrend = [
    { name: "Jan", trainings: 5, completions: 45, nonCompliance: 5 },
    { name: "Feb", trainings: 6, completions: 52, nonCompliance: 3 },
    { name: "Mar", trainings: 4, completions: 48, nonCompliance: 2 },
  ];

  const handleExportReport = () => {
    generatePDF(
      "analytics-report-content",
      `${selectedReport}_Report.pdf`
    );
  };

  const handleSendEmail = () => {
    simulateEmailSend(
      "admin@company.com",
      `Analytics Report - ${selectedReport}`,
      "Please find the detailed analytics report attached."
    );
  };

  return (
    <div className="space-y-6" id="analytics-report-content">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Analytics & Reports
        </h1>
        <p className="text-gray-600 mt-1">
          Comprehensive training analytics and compliance reporting
        </p>
      </div>

      {/* Report Selector */}
      <div className="flex gap-2 border-b border-gray-200">
        {(
          [
            { value: "trainee", label: "Trainee Progress" },
            { value: "gap", label: "Gap Analysis" },
            { value: "compliance", label: "Compliance" },
          ] as const
        ).map((report) => (
          <button
            key={report.value}
            onClick={() => setSelectedReport(report.value)}
            className={`px-4 py-3 font-medium border-b-2 transition-colors ${
              selectedReport === report.value
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            {report.label}
          </button>
        ))}
      </div>

      {/* Trainee Progress Report */}
      {selectedReport === "trainee" && (
        <div className="space-y-6">
          <ChartWrapper
            title="Training Completion Rate"
            description="Percentage of trainees who completed each training"
          >
            <BarChartComponent
              data={trainingCompletion}
              dataKey="percentage"
              fill="#3b82f6"
            />
          </ChartWrapper>

          <ChartWrapper
            title="Monthly Trainee Completions"
            description="Training completion trend over months"
          >
            <LineChartComponent
              data={monthlyTrend}
              dataKey="completions"
              stroke="#10b981"
            />
          </ChartWrapper>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Completion Summary
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600 font-medium">
                  Total Trained
                </p>
                <p className="text-2xl font-bold text-blue-600">
                  {trainees.length}
                </p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600 font-medium">Completed</p>
                <p className="text-2xl font-bold text-green-600">
                  {trainees.filter((t) => t.completedSessions.length > 0).length}
                </p>
              </div>
              <div className="p-4 bg-orange-50 rounded-lg">
                <p className="text-sm text-gray-600 font-medium">
                  Completion Rate
                </p>
                <p className="text-2xl font-bold text-orange-600">
                  {Math.round(
                    (trainees.filter((t) => t.completedSessions.length > 0)
                      .length / trainees.length) *
                      100
                  )}
                  %
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Gap Analysis Report */}
      {selectedReport === "gap" && (
        <div className="space-y-6">
          <ChartWrapper
            title="Training Implementation Gap"
            description="Number of trainees pending training per topic"
          >
            <BarChartComponent
              data={gapAnalysisData}
              dataKey="gap"
              fill="#ef4444"
            />
          </ChartWrapper>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Gap Analysis Details
            </h3>
            <div className="space-y-3">
              {gapAnalysisData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      Trainees pending
                    </p>
                  </div>
                  <span className="px-3 py-1 text-sm font-bold rounded-full bg-red-100 text-red-800">
                    {item.gap}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Compliance Report */}
      {selectedReport === "compliance" && (
        <div className="space-y-6">
          <ChartWrapper
            title="Compliance by Department"
            description="Training compliance percentage by department"
          >
            <PieChartComponent data={complianceByDept} />
          </ChartWrapper>

          <ChartWrapper
            title="Monthly Compliance Trend"
            description="Non-compliance cases over time"
          >
            <LineChartComponent
              data={monthlyTrend}
              dataKey="nonCompliance"
              stroke="#ef4444"
            />
          </ChartWrapper>

          <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Compliance Status
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 font-medium mb-2">
                  Compliance Rate
                </p>
                <div className="flex items-baseline gap-2">
                  <p className="text-3xl font-bold text-green-600">92%</p>
                  <p className="text-sm text-gray-600">↑ 3% from last month</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium mb-2">
                  Mandatory Trainings
                </p>
                <p className="text-3xl font-bold text-green-600">98%</p>
                <p className="text-sm text-gray-600">completion rate</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Export Section */}
      <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Export Report
        </h3>
        <p className="text-gray-600 mb-4">
          Download the {selectedReport} report in PDF format or send via email
        </p>
        <div className="flex gap-3">
          <Button
            onClick={handleExportReport}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700"
          >
            <Download className="w-4 h-4" />
            Export PDF
          </Button>
          <Button
            onClick={handleSendEmail}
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

export default AdminAnalytics;
