import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";

function Borrowings() {
  const [borrowings, setBorrowings] = useState([]);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);

  const [form, setForm] = useState({
    book_id: "",
    member_id: "",
    borrow_date: "",
    return_date: ""
  });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    const b = await API.get("/borrowings");
    const bk = await API.get("/dropdowns/books");
    const mb = await API.get("/dropdowns/members");

    setBorrowings(b.data);
    setBooks(bk.data);
    setMembers(mb.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await API.post("/borrowings", form);

    setForm({
      book_id: "",
      member_id: "",
      borrow_date: "",
      return_date: ""
    });

    fetchAll();
  };

  const returnBook = async (id) => {
    await API.delete(`/borrowings/${id}`);
    fetchAll();
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <>
      <Navbar />

      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">
          Borrowing System
        </h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white p-4 shadow rounded grid grid-cols-4 gap-3 mb-6"
        >
          <select
            name="book_id"
            value={form.book_id}
            onChange={handleChange}
            className="border p-2"
          >
            <option>Select Book</option>
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>

          <select
            name="member_id"
            value={form.member_id}
            onChange={handleChange}
            className="border p-2"
          >
            <option>Select Member</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            name="borrow_date"
            value={form.borrow_date}
            onChange={handleChange}
            className="border p-2"
          />

          <input
            type="date"
            name="return_date"
            value={form.return_date}
            onChange={handleChange}
            className="border p-2"
          />

          <button className="bg-blue-600 text-white col-span-4 p-2">
            Borrow Book
          </button>
        </form>

        <table className="w-full bg-white shadow rounded">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2">Book</th>
              <th className="p-2">Member</th>
              <th className="p-2">Borrow</th>
              <th className="p-2">Return</th>
              <th className="p-2">Action</th>
            </tr>
          </thead>

          <tbody>
            {borrowings.map((b) => (
              <tr key={b.id} className="border-b">
                <td className="p-2">{b.title}</td>
                <td className="p-2">{b.name}</td>
                <td className="p-2">{b.borrow_date?.split("T")[0]}</td>
                <td className="p-2">{b.return_date?.split("T")[0]}</td>
                <td className="p-2">
                  <button
                    onClick={() => returnBook(b.id)}
                    className="bg-green-600 text-white px-2"
                  >
                    Return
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

export default Borrowings;