import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import { deleteTemplate } from "../services/templateService";

export default function Templates() {
  const navigate = useNavigate();
  const templates = useLiveQuery(() => db.templates.orderBy("createdAt").toArray());
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string) {
    await deleteTemplate(id);
    setDeletingId(null);
  }

  return (
    <div className="min-h-screen bg-[#F8F7FF] pb-20">
      {/* Header */}
      <div className="px-5 pt-12 pb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#1E1B4B]">Templates</h1>
        <button
          onClick={() => navigate("/templates/new")}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-[#7C3AED] text-white"
          aria-label="New template"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>

      {templates === undefined && (
        <p className="text-center text-[#6B7280] py-12">Loading…</p>
      )}

      {templates?.length === 0 && (
        <div className="mx-5 p-6 bg-white rounded-2xl border border-[#E5E7EB] text-center">
          <p className="text-2xl mb-2">📋</p>
          <p className="font-semibold text-[#1E1B4B]">No templates yet</p>
          <p className="text-sm text-[#6B7280] mt-1 mb-4">Create your first workout plan</p>
          <button
            onClick={() => navigate("/templates/new")}
            className="px-5 py-2.5 bg-[#7C3AED] text-white rounded-xl font-semibold text-sm"
          >
            Create Template
          </button>
        </div>
      )}

      <div className="mx-5 flex flex-col gap-3">
        {templates?.map((template) => (
          <div key={template.id} className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden">
            <button
              onClick={() => navigate(`/templates/${template.id}`)}
              className="w-full flex items-center justify-between px-4 py-4 text-left active:opacity-80"
            >
              <div>
                <p className="font-semibold text-[#1E1B4B] text-base">{template.name}</p>
                <p className="text-sm text-[#6B7280] mt-0.5">{template.exercises.length} exercises</p>
              </div>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>

            {/* Delete trigger */}
            <div className="px-4 pb-3 flex justify-end">
              <button
                onClick={() => setDeletingId(template.id)}
                className="text-xs text-red-400 font-medium py-1 px-2"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Delete confirm modal */}
      {deletingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-40 px-5">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-[#1E1B4B] mb-2">Delete template?</h3>
            <p className="text-sm text-[#6B7280] mb-5">This cannot be undone. Past workouts using this template are not affected.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="flex-1 min-h-[48px] rounded-xl border-2 border-[#E5E7EB] text-[#6B7280] font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
                className="flex-1 min-h-[48px] rounded-xl bg-red-500 text-white font-bold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
