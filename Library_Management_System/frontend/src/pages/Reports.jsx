import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";

function Reports() {
  const [books, setBooks] = useState([]);
  const [selected, setSelected] = useState("");
  const [report, setReport] = useState([]);
  const [summary, setSummary] = useState([]);

  useEffect(() => {
    fetchBooks();
    fetchSummary();
  }, []);

  const fetchBooks = async () => {
    const res = await API.get("/dropdowns/books");
    setBooks(res.data);
  };

  const fetchSummary = async () => {
    const res = await API.get("/reports/summary");
    setSummary(res.data);
  };

  const fetchReport = async (id) => {
    setSelected(id);
    const res = await API.get(`/reports/book/${id}`);
    setReport(res.data);
  };

  return (
    <>
      <Navbar />

      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">
          Reports
        </h1>

        <div className="mb-6">
          <select
            className="border p-2"
            onChange={(e) => fetchReport(e.target.value)}
          >
            <option>Select Book</option>
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white p-4 shadow mb-6">
          <h2 className="font-bold mb-2">
            Book Borrow Report
          </h2>

          <table className="w-full">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2">Member</th>
                <th className="p-2">Email</th>
                <th className="p-2">Borrow</th>
                <th className="p-2">Return</th>
              </tr>
            </thead>

            <tbody>
              {report.map((r, i) => (
                <tr key={i}>
                  <td className="p-2">{r.name}</td>
                  <td className="p-2">{r.email}</td>
                  <td className="p-2">{r.borrow_date?.split("T")[0]}</td>
                  <td className="p-2">{r.return_date?.split("T")[0]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white p-4 shadow">
          <h2 className="font-bold mb-2">
            Summary (Most Borrowed Books)
          </h2>

          <table className="w-full">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2">Book</th>
                <th className="p-2">Total Borrowings</th>
              </tr>
            </thead>

            <tbody>
              {summary.map((s) => (
                <tr key={s.id}>
                  <td className="p-2">{s.title}</td>
                  <td className="p-2">{s.total_borrowings}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default Reports;