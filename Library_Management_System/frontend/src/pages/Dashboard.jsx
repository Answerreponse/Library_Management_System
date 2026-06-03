import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";

function Dashboard() {
  const [stats, setStats] = useState({});
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    fetchDashboard();
    fetchRecentBorrowings();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await API.get("/dashboard");
      setStats(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchRecentBorrowings = async () => {
    try {
      const res = await API.get(
        "/dashboard/recent-borrowings"
      );
      setRecent(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <Navbar />

      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">
          Dashboard
        </h1>

        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-white shadow p-6 rounded">
            <h2 className="text-gray-500">
              Total Books
            </h2>

            <p className="text-3xl font-bold">
              {stats.totalBooks || 0}
            </p>
          </div>

          <div className="bg-white shadow p-6 rounded">
            <h2 className="text-gray-500">
              Total Members
            </h2>

            <p className="text-3xl font-bold">
              {stats.totalMembers || 0}
            </p>
          </div>

          <div className="bg-white shadow p-6 rounded">
            <h2 className="text-gray-500">
              Total Borrowings
            </h2>

            <p className="text-3xl font-bold">
              {stats.totalBorrowings || 0}
            </p>
          </div>
        </div>

        <div className="bg-white shadow rounded p-4">
          <h2 className="text-xl font-semibold mb-4">
            Recent Borrowings
          </h2>

          <table className="w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2">Book</th>
                <th className="p-2">Member</th>
                <th className="p-2">Borrow Date</th>
                <th className="p-2">Return Date</th>
              </tr>
            </thead>

            <tbody>
              {recent.map((item, index) => (
                <tr
                  key={index}
                  className="border-b"
                >
                  <td className="p-2">
                    {item.title}
                  </td>

                  <td className="p-2">
                    {item.name}
                  </td>

                  <td className="p-2">
                    {item.borrow_date?.split("T")[0]}
                  </td>

                  <td className="p-2">
                    {item.return_date?.split("T")[0]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default Dashboard;