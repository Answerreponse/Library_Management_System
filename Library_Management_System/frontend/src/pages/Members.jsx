import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";

function Members() {
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    const res = await API.get("/members");
    setMembers(res.data);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (editId) {
      await API.put(`/members/${editId}`, form);
    } else {
      await API.post("/members", form);
    }

    setForm({ name: "", email: "", phone: "" });
    setEditId(null);
    fetchMembers();
  };

  const handleEdit = (m) => {
    setForm(m);
    setEditId(m.id);
  };

  const handleDelete = async (id) => {
    await API.delete(`/members/${id}`);
    fetchMembers();
  };

  return (
    <>
      <Navbar />

      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">
          Members Management
        </h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white p-4 shadow rounded mb-6 grid grid-cols-3 gap-3"
        >
          <input
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            className="border p-2"
          />

          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            className="border p-2"
          />

          <input
            name="phone"
            placeholder="Phone"
            value={form.phone}
            onChange={handleChange}
            className="border p-2"
          />

          <button className="bg-blue-600 text-white p-2 col-span-3">
            {editId ? "Update Member" : "Add Member"}
          </button>
        </form>

        <table className="w-full bg-white shadow rounded">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2">Name</th>
              <th className="p-2">Email</th>
              <th className="p-2">Phone</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>

          <tbody>
            {members.map((m) => (
              <tr key={m.id} className="border-b">
                <td className="p-2">{m.name}</td>
                <td className="p-2">{m.email}</td>
                <td className="p-2">{m.phone}</td>
                <td className="p-2 flex gap-2">
                  <button
                    onClick={() => handleEdit(m)}
                    className="bg-yellow-500 text-white px-2"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(m.id)}
                    className="bg-red-600 text-white px-2"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default Members;