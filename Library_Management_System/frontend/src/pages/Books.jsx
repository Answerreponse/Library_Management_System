import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";

function Books() {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "",
    available_copies: 0
  });

  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    const res = await API.get("/books");
    setBooks(res.data);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (editId) {
      await API.put(`/books/${editId}`, form);
    } else {
      await API.post("/books", form);
    }

    setForm({
      title: "",
      author: "",
      category: "",
      available_copies: 0
    });

    setEditId(null);
    fetchBooks();
  };

  const handleEdit = (book) => {
    setForm(book);
    setEditId(book.id);
  };

  const handleDelete = async (id) => {
    await API.delete(`/books/${id}`);
    fetchBooks();
  };

  return (
    <>
      <Navbar />

      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">
          Books Management
        </h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white p-4 shadow rounded mb-6 grid grid-cols-4 gap-3"
        >
          <input
            name="title"
            placeholder="Title"
            value={form.title}
            onChange={handleChange}
            className="border p-2"
          />

          <input
            name="author"
            placeholder="Author"
            value={form.author}
            onChange={handleChange}
            className="border p-2"
          />

          <input
            name="category"
            placeholder="Category"
            value={form.category}
            onChange={handleChange}
            className="border p-2"
          />

          <input
            name="available_copies"
            type="number"
            placeholder="Copies"
            value={form.available_copies}
            onChange={handleChange}
            className="border p-2"
          />

          <button className="bg-blue-600 text-white p-2 col-span-4">
            {editId ? "Update Book" : "Add Book"}
          </button>
        </form>

        <table className="w-full bg-white shadow rounded">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2">Title</th>
              <th className="p-2">Author</th>
              <th className="p-2">Category</th>
              <th className="p-2">Copies</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>

          <tbody>
            {books.map((b) => (
              <tr key={b.id} className="border-b">
                <td className="p-2">{b.title}</td>
                <td className="p-2">{b.author}</td>
                <td className="p-2">{b.category}</td>
                <td className="p-2">{b.available_copies}</td>
                <td className="p-2 flex gap-2">
                  <button
                    onClick={() => handleEdit(b)}
                    className="bg-yellow-500 text-white px-2"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(b.id)}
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

export default Books;