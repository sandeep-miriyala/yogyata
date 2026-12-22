import { listApplications, listFeedback } from "@/lib/db";
import DeleteApplicationButton from "./DeleteApplicationButton";

// Mirrors the legacy admin pages (DeleteRecord.aspx, UpdateRecord.aspx,
// Feedbackdetails.aspx) combined into one view. No auth here yet — see
// README.md "Known limitations".
export default function AdminPage() {
  const applications = listApplications();
  const feedback = listFeedback();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 space-y-12">
      <section>
        <h1 className="text-2xl font-semibold mb-4">Applications</h1>
        <div className="overflow-x-auto rounded-md border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-left">
              <tr>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Role</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Submitted</th>
                <th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {applications.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-slate-400">
                    No applications yet.
                  </td>
                </tr>
              )}
              {applications.map((a) => (
                <tr key={a.id}>
                  <td className="px-3 py-2">
                    {a.first_name} {a.last_name}
                  </td>
                  <td className="px-3 py-2">{a.email}</td>
                  <td className="px-3 py-2">{a.role_name}</td>
                  <td className="px-3 py-2">{a.status_name}</td>
                  <td className="px-3 py-2 text-slate-500">
                    {new Date(a.created_at + "Z").toLocaleString()}
                  </td>
                  <td className="px-3 py-2">
                    <DeleteApplicationButton id={a.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h1 className="text-2xl font-semibold mb-4">Feedback</h1>
        <div className="overflow-x-auto rounded-md border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-left">
              <tr>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Comments</th>
                <th className="px-3 py-2">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {feedback.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-center text-slate-400">
                    No feedback yet.
                  </td>
                </tr>
              )}
              {feedback.map((f) => (
                <tr key={f.id}>
                  <td className="px-3 py-2">{f.first_name}</td>
                  <td className="px-3 py-2">{f.email}</td>
                  <td className="px-3 py-2">{f.comments}</td>
                  <td className="px-3 py-2 text-slate-500">
                    {new Date(f.created_at + "Z").toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
