import React, { useEffect, useState } from "react";
import { getComplaints } from "../api/complaints";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadComplaints();
  }, []);

  async function loadComplaints() {
    try {
      const data = await getComplaints();
      setComplaints(data);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">
        Complaint Dashboard
      </h1>

      <table className="min-w-full border border-gray-300 shadow-lg rounded-lg overflow-hidden">
        <thead className="bg-slate-800 text-white">
          <tr>
            <th className="p-3 text-left">Complaint ID</th>
            <th className="p-3 text-left">Product</th>
            <th className="p-3 text-left">Customer</th>
            <th className="p-3 text-left">Status</th>
            <th className="p-3 text-left">Priority</th>
            <th className="p-3 text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          {complaints.map((c) => (
            <tr
              key={c.id}
              className="border-b hover:bg-gray-50 transition"
            >
              <td className="p-3 font-mono">
                {c.id.slice(0, 8)}...
              </td>

              <td className="p-3">
                {c.product_name || "-"}
              </td>

              <td className="p-3">
                {c.customer_name || "-"}
              </td>

              <td className="p-3">
                <span
                  className={`px-2 py-1 rounded text-sm font-medium ${
                    c.status === "Under Investigation"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {c.status}
                </span>
              </td>

              <td className="p-3">
                {c.priority || "-"}
              </td>

              <td className="p-3 text-center">
                <button
                  onClick={() => navigate(`/complaints/${c.id}`)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Dashboard;