"use client";

type TaskRow = {
  id: string;
  title: string;
  dueDate: Date | string | null;
  completed: boolean;
  notes: string | null;
  prospectId: string | null;
  prospect: { businessName: string } | null;
};

export function TasksClient({ tasks }: { tasks: TaskRow[] }) {
  async function toggle(task: TaskRow) {
    await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !task.completed })
    });
    window.location.reload();
  }

  return (
    <div className="panel overflow-hidden">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="border-b border-line text-xs uppercase text-muted">
          <tr>
            <th className="px-4 py-3">Done</th>
            <th className="px-4 py-3">Task</th>
            <th className="px-4 py-3">Prospect</th>
            <th className="px-4 py-3">Due</th>
            <th className="px-4 py-3">Notes</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className="border-b border-line last:border-0">
              <td className="px-4 py-3"><input type="checkbox" checked={task.completed} onChange={() => toggle(task)} /></td>
              <td className={`px-4 py-3 font-medium ${task.completed ? "text-muted line-through" : ""}`}>{task.title}</td>
              <td className="px-4 py-3 text-muted">{task.prospect?.businessName ?? "General"}</td>
              <td className="px-4 py-3 text-muted">{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No date"}</td>
              <td className="px-4 py-3 text-muted">{task.notes ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
