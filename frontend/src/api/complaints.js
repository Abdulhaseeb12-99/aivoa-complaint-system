const API_URL = "http://localhost:8000";

export async function getComplaints() {
    const response = await fetch(`${API_URL}/complaints`);

    if (!response.ok) {
        throw new Error("Unable to fetch complaints");
    }

    return await response.json();
}

export async function getComplaint(id) {
  const response = await fetch(`http://127.0.0.1:8000/complaints/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch complaint");
  }

  return response.json();
}