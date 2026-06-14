
import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Save, GripVertical } from "lucide-react";
import { toast } from "sonner";

interface Question {
  id: string;
  text: string;
  type: "multiple-choice" | "true-false" | "short-text";
  options: string[];
  correctAnswer: string;
}

const TrainerQuizBuilder = () => {
  const [title, setTitle] = useState("Advanced Cybersecurity Assessment");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: "1",
      text: "What is the primary purpose of multi-factor authentication?",
      type: "multiple-choice",
      options: ["To slow down login", "To add layers of defense", "To remember passwords", "None of the above"],
      correctAnswer: "To add layers of defense"
    }
  ]);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: Date.now().toString(),
        text: "",
        type: "multiple-choice",
        options: ["Option 1", "Option 2", "Option 3", "Option 4"],
        correctAnswer: ""
      }
    ]);
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };
  
  const handlePublish = async () => {
    setIsSubmitting(true);
    try {
      const resp = await fetch("http://127.0.0.1:8000/api/quizzes/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
           Authorization: `Bearer ${localStorage.getItem("accessToken")}`
        },
        body: JSON.stringify({
          title,
          is_pre_assessment: false,
          questions: questions
        }),
      });

      if(resp.ok) {
        toast.success("Quiz published successfully!");
      } else {
        toast.error("Failed to publish quiz");
      }
    } catch(err) {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 bg-blue-600 text-white p-6 rounded-2xl shadow-md">
        <div>
          <h1 className="text-3xl font-bold">Quiz Builder</h1>
          <p className="text-blue-100 mt-1">Create and manage assessments for your trainees.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" className="bg-white text-blue-600 hover:bg-slate-100 font-semibold" onClick={() => toast("Draft Saved!")}>
            <Save className="w-4 h-4 mr-2" /> Save Draft
          </Button>
          <Button onClick={handlePublish} disabled={isSubmitting} className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold">
            {isSubmitting ? "Publishing..." : "Publish Quiz"}
          </Button>
        </div>
      </div>

      <Card className="p-6 shadow-sm border-none ring-1 ring-slate-200 bg-white rounded-xl">
        <div className="space-y-4">
          <div>
            <Label htmlFor="quiz-title" className="text-slate-500 font-semibold uppercase text-xs tracking-wider">Assessment Title</Label>
            <Input 
              id="quiz-title" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              className="text-lg font-bold mt-1 py-6 bg-slate-50 border-transparent focus:bg-white transition-all"
            />
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {questions.map((q, idx) => (
          <Card key={q.id} className="p-6 shadow-sm border-none ring-1 ring-slate-200 group transition-all relative overflow-hidden bg-white">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500"></div>
            <div className="flex items-start gap-4">
              <div className="cursor-move self-start mt-2 text-slate-300 hover:text-slate-500 active:text-blue-500">
                <GripVertical className="w-5 h-5" />
              </div>
              <div className="flex-1 space-y-4">
                <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                  <div className="flex-1 w-full">
                    <Label className="text-sm text-slate-500 font-medium mb-1 inline-block">Question {idx + 1}</Label>
                    <Input 
                      value={q.text} 
                      placeholder="Type your question here..."
                      className="font-medium bg-slate-50"
                      onChange={(e) => {
                        const newQ = [...questions];
                        newQ[idx].text = e.target.value;
                        setQuestions(newQ);
                      }}
                    />
                  </div>
                  <div className="w-full md:w-48">
                    <Label className="text-sm text-slate-500 font-medium mb-1 inline-block">Question Type</Label>
                    <select 
                      className="w-full flex h-10 items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white disabled:cursor-not-allowed disabled:opacity-50"
                      value={q.type}
                      onChange={(e) => {
                        const newQ = [...questions];
                        newQ[idx].type = e.target.value as any;
                        setQuestions(newQ);
                      }}
                    >
                      <option value="multiple-choice">Multiple Choice</option>
                      <option value="true-false">True / False</option>
                      <option value="short-text">Short Answer</option>
                    </select>
                  </div>
                </div>

                {q.type === "multiple-choice" && (
                  <div className="space-y-2 mt-4 ml-2 border-l-2 border-slate-100 pl-4">
                    {q.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-3">
                        <div onClick={() => {
                            const newQ = [...questions];
                            newQ[idx].correctAnswer = opt;
                            setQuestions(newQ);
                        }} className={`w-4 h-4 rounded-full border flex-shrink-0 flex items-center justify-center cursor-pointer transition-colors ${q.correctAnswer === opt ? "border-blue-600 bg-blue-600" : "border-slate-300"}`}>
                          {q.correctAnswer === opt && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                        <Input 
                          value={opt} 
                          className={`h-9 flex-1 transition-colors ${q.correctAnswer === opt ? "border-blue-200 bg-blue-50 text-blue-700 font-medium" : ""}`}
                          onChange={(e) => {
                            const newQ = [...questions];
                            newQ[idx].options[optIdx] = e.target.value;
                            setQuestions(newQ);
                          }}
                        />
                      </div>
                    ))}
                    <Button variant="ghost" size="sm" className="text-blue-600 hover:bg-blue-50 mt-2" onClick={() => {
                        const newQ = [...questions];
                        newQ[idx].options.push("New Option");
                        setQuestions(newQ);
                    }}>+ Add Option</Button>
                  </div>
                )}
              </div>
              <Button 
                variant="ghost" 
                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                onClick={() => removeQuestion(q.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Button 
        onClick={addQuestion} 
        className="w-full py-8 border-2 border-dashed border-slate-200 bg-white text-slate-500 hover:text-blue-600 hover:border-blue-600 hover:bg-blue-50 shadow-none group transition-all text-lg font-medium"
      >
        <span className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-blue-100 flex items-center justify-center mr-3 transition-colors">
          <Plus className="w-5 h-5" />
        </span>
        Add New Question
      </Button>

    </div>
  );
};

export default TrainerQuizBuilder;

