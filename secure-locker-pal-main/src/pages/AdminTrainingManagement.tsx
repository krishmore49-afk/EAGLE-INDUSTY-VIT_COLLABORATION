import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Edit,
  Trash2,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { useEffect } from "react";
// Dynamic data replacing mockTrainingData
interface Trainer { id: string; name: string; department: string; status: string; email: string; }
interface Trainee { id: string; name: string; email: string; status: string; }
interface Session { id: string; topic: string; trainerName: string; date: string; status: string; attendees?: number; }

const AdminTrainingManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"trainers" | "trainees" | "sessions">("trainers");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const itemsPerPage = 10;

  const [realTrainers, setRealTrainers] = useState<Trainer[]>([]);
  const [realTrainees, setRealTrainees] = useState<Trainee[]>([]);
  const [realSessions, setRealSessions] = useState<Session[]>([]);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/users/')
      .then(r => r.json())
      .then((users: any[]) => {
        setRealTrainers(users.filter(u => u.role === 'TRAINER').map(u => ({
          id: u.id.toString(),
          name: u.first_name ? `${u.first_name} ${u.last_name}` : u.username,
          email: u.email || `${u.username}@example.com`,
          department: "General",
          status: "Active"
        })));
        setRealTrainees(users.filter(u => u.role === 'TRAINEE').map(u => ({
          id: u.id.toString(),
          name: u.first_name ? `${u.first_name} ${u.last_name}` : u.username,
          email: u.email || `${u.username}@trainee.com`,
          status: "Active"
        })));
      });

    fetch('http://127.0.0.1:8000/api/sessions/')
      .then(r => r.json())
      .then((sessions: any[]) => {
        setRealSessions(sessions.map(s => ({
           id: s.id.toString(),
           topic: s.title,
           trainerName: s.trainer ? `${s.trainer.first_name} ${s.trainer.last_name}` : "General",
           date: s.start_time ? s.start_time.split('T')[0] : "TBD",
           status: s.is_completed ? "Completed" : "Scheduled"
        })));
      });
  }, []);


  // Filter data based on search
  const filteredTrainers = realTrainers.filter(
    (t) =>
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredTrainees = realTrainees.filter(
    (t) =>
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSessions = realSessions.filter(
    (s) =>
      s.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.trainerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination
  const getData = () => {
    switch (activeTab) {
      case "trainers":
        return filteredTrainers;
      case "trainees":
        return filteredTrainees;
      case "sessions":
        return filteredSessions;
    }
  };

  const data = getData();
  const totalPages = Math.ceil(data.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedData = data.slice(startIdx, startIdx + itemsPerPage);

  const handleDelete = (id: string) => {
    toast.error(`Delete operation would remove item ${id}`);
  };

  const handleEdit = (id: string) => {
    setEditingId(editingId === id ? null : id);
    if (editingId !== id) toast.info(`Editing item ${id}`);
  };

  const handleAddNew = () => {
    toast.success(`Opening form to add new ${activeTab.slice(0, -1)}...`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Training Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage trainers, trainees, and training sessions
          </p>
        </div>
        <Button onClick={handleAddNew} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4" />
          Add New
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {(["trainers", "trainees", "sessions"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setCurrentPage(1);
            }}
            className={`px-4 py-3 font-medium border-b-2 transition-colors ${
              activeTab === tab
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
        <Input
          type="text"
          placeholder={`Search ${activeTab}...`}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="pl-10"
        />
      </div>

      {/* Content */}
      <Card className="overflow-hidden">
        {activeTab === "trainers" && (
          <TrainersTable data={paginatedData as any} onEdit={handleEdit} onDelete={handleDelete} />
        )}
        {activeTab === "trainees" && (
          <TraineesTable data={paginatedData as any} onEdit={handleEdit} onDelete={handleDelete} />
        )}
        {activeTab === "sessions" && (
          <SessionsTable data={paginatedData as any} onEdit={handleEdit} onDelete={handleDelete} />
        )}
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Showing {startIdx + 1} to {Math.min(startIdx + itemsPerPage, data.length)} of{" "}
          {data.length}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="px-3 py-2 text-sm font-medium">
            {currentPage} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

interface TrainersTableProps {
  data: Trainer[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const TrainersTable: React.FC<TrainersTableProps> = ({ data, onEdit, onDelete }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Department</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
            <th className="text-center py-3 px-4 font-semibold text-gray-700">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((trainer) => (
            <tr key={trainer.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-3 px-4 font-medium text-gray-900">{trainer.name}</td>
              <td className="py-3 px-4 text-gray-600">{trainer.email}</td>
              <td className="py-3 px-4 text-gray-600">
                <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                  {trainer.department}
                </span>
              </td>
              <td className="py-3 px-4">
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">{trainer.status}</span>
              </td>
              <td className="py-3 px-4 text-center flex gap-2 justify-center">
                <Button variant="outline" size="sm" onClick={() => onEdit(trainer.id)} className="text-xs"><Edit className="w-3 h-3" /></Button>
                <Button variant="outline" size="sm" onClick={() => onDelete(trainer.id)} className="text-xs text-red-600"><Trash2 className="w-3 h-3" /></Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

interface TraineesTableProps {
  data: Trainee[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const TraineesTable: React.FC<TraineesTableProps> = ({ data, onEdit, onDelete }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
            <th className="text-center py-3 px-4 font-semibold text-gray-700">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((trainee) => (
            <tr key={trainee.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-3 px-4 font-medium text-gray-900">{trainee.name}</td>
              <td className="py-3 px-4 text-gray-600">{trainee.email}</td>
              <td className="py-3 px-4">
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">{trainee.status}</span>
              </td>
              <td className="py-3 px-4 text-center flex gap-2 justify-center">
                <Button variant="outline" size="sm" onClick={() => onEdit(trainee.id)} className="text-xs"><Edit className="w-3 h-3" /></Button>
                <Button variant="outline" size="sm" onClick={() => onDelete(trainee.id)} className="text-xs text-red-600"><Trash2 className="w-3 h-3" /></Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

interface SessionsTableProps {
  data: Session[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const SessionsTable: React.FC<SessionsTableProps> = ({ data, onEdit, onDelete }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Topic</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Trainer</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
            <th className="text-center py-3 px-4 font-semibold text-gray-700">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((session) => (
            <tr key={session.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-3 px-4 font-medium text-gray-900">{session.topic}</td>
              <td className="py-3 px-4 text-gray-600">{session.trainerName}</td>
              <td className="py-3 px-4 text-gray-600">{session.date}</td>
              <td className="py-3 px-4">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${session.status === "Completed" ? "bg-green-100 text-green-800" : session.status === "Ongoing" ? "bg-blue-100 text-blue-800" : "bg-yellow-100 text-yellow-800"}`}>{session.status}</span>
              </td>
              <td className="py-3 px-4 text-center flex gap-2 justify-center">
                <Button variant="outline" size="sm" onClick={() => onEdit(session.id)} className="text-xs"><Edit className="w-3 h-3" /></Button>
                <Button variant="outline" size="sm" onClick={() => onDelete(session.id)} className="text-xs text-red-600"><Trash2 className="w-3 h-3" /></Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminTrainingManagement;
