import { useEffect, useState } from "react";
import "../styles/transactions.css";
import axios from "axios"

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(`${backendUrl}/payments`);

      const data = await res.data;
      setTransactions(data);
    } catch (error) {
      console.error("Failed to fetch transactions", error);
    }
  };

  return (
    <div className="transactions-container">
      <h1>Transactions</h1>

      <table data-test-id="transactions-table" className="transactions-table">
        <thead>
          <tr>
            <th>Payment ID</th>
            <th>Order ID</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Status</th>
            <th>Created</th>
          </tr>
        </thead>

        <tbody>
          {transactions.map((tx) => (
            <tr
              key={tx.id}
              data-test-id="transaction-row"
              data-payment-id={tx.id}
            >
              <td data-test-id="payment-id">{tx.id}</td>
              <td data-test-id="order-id">{tx.order_id}</td>
              <td data-test-id="amount">{tx.amount}</td>
              <td data-test-id="method">{tx.method}</td>
              <td data-test-id="status">{tx.status}</td>
              <td data-test-id="created-at">
                {new Date(tx.created_at).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
