import { useEffect, useState } from "react";
import "../styles/Dashboard.css";
import axios from "axios"

export default function Dashboard() {
  const [stats, setStats] = useState({
    apiKey: "",
    apiSecret: "",
    totalTransactions: 0,
    totalAmount: 0,
    successRate: 0,
  });

  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await axios.get(`${backendUrl}/dashboard`);
      const data = await res.data;

      setStats({
        apiKey: data.apiKey,
        apiSecret: data.apiSecret,
        totalTransactions: data.totalTransactions,
        totalAmount: data.totalAmount,
        successRate: data.successRate,
      });
    } catch (err) {
      console.error("Failed to load dashboard data", err);
    }
  };
  return (
    <div data-test-id="dashboard" className="dashboard-container">
      <h1>Dashboard</h1>

      {/* API Credentials */}
      <div data-test-id="api-credentials" className="card">
        <div className="row">
          <label>API Key</label>
          <span data-test-id="api-key">{stats.apiKey}</span>
        </div>

        <div className="row">
          <label>API Secret</label>
          <span data-test-id="api-secret">{stats.apiSecret}</span>
        </div>
      </div>

      {/* Stats */}
      <div data-test-id="stats-container" className="stats-container">
        <div className="stat-card">
          <label>Total Transactions</label>
          <div data-test-id="total-transactions">
            {stats.totalTransactions}
          </div>
        </div>

        <div className="stat-card">
          <label>Total Amount</label>
          <div data-test-id="total-amount">
            {stats.totalAmount.toLocaleString("en-IN")}
          </div>
        </div>

        <div className="stat-card">
          <label>Success Rate</label>
          <div data-test-id="success-rate">
            {stats.successRate}%
          </div>
        </div>
      </div>
    </div>
  );
}
