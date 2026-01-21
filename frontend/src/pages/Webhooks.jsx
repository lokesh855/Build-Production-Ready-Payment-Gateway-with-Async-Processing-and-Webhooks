import { useEffect, useState } from "react";
import axios from "axios";
import '../styles/webhooks.css'

const API_BASE = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000/api";

export default function Webhooks() {
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const headers = {
    "X-Api-Key": "key_test_abc123",
    "X-Api-Secret": "secret_test_xyz789",
  };

  /* ---------------- Fetch Webhook Config ---------------- */
  const fetchConfig = async () => {
    const res = await axios.get(`${API_BASE}/v1/webhooks/config`, {
      headers,
    });
    setWebhookUrl(res.data.webhook_url || "");
    setWebhookSecret(res.data.webhook_secret);
  };

  /* ---------------- Fetch Webhook Logs ---------------- */
  const fetchLogs = async () => {
    const res = await axios.get(
      `${API_BASE}/v1/webhooks?limit=10&offset=0`,
      { headers }
    );
    setLogs(res.data.data);
  };

  useEffect(() => {
    fetchConfig();
    fetchLogs();
  }, []);

  /* ---------------- Save Config ---------------- */
  const saveConfig = async (e) => {
    e.preventDefault();
    setLoading(true);

    await axios.post(
      `${API_BASE}/v1/webhooks/config`,
      { webhook_url: webhookUrl },
      { headers }
    );

    setLoading(false);
    alert("Webhook configuration saved");
  };

  /* ---------------- Regenerate Secret ---------------- */
  const regenerateSecret = async () => {
    const res = await axios.post(
      `${API_BASE}/v1/webhooks/regenerate-secret`,
      {},
      { headers }
    );
    setWebhookSecret(res.data.webhook_secret);
  };

  /* ---------------- Send Test Webhook ---------------- */
  const sendTestWebhook = async () => {
    await axios.post(
      `${API_BASE}/v1/webhooks/test`,
      {},
      { headers }
    );
    alert("Test webhook sent");
    fetchLogs();
  };

  /* ---------------- Retry Webhook ---------------- */
  const retryWebhook = async (id) => {
    await axios.post(
      `${API_BASE}/v1/webhooks/${id}/retry`,
      {},
      { headers }
    );
    alert("Retry scheduled");
    fetchLogs();
  };

  return (
    <div data-test-id="webhook-config">
      <h2>Webhook Configuration</h2>

      <form
        data-test-id="webhook-config-form"
        onSubmit={saveConfig}
      >
        <div>
          <label>Webhook URL</label>
          <input
            data-test-id="webhook-url-input"
            type="url"
            placeholder="https://yoursite.com/webhook"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Webhook Secret</label>
          <span data-test-id="webhook-secret">
            {webhookSecret}
          </span>
          <button
            type="button"
            data-test-id="regenerate-secret-button"
            onClick={regenerateSecret}
          >
            Regenerate
          </button>
        </div>

        <button
          data-test-id="save-webhook-button"
          type="submit"
          disabled={loading}
        >
          Save Configuration
        </button>

        <button
          data-test-id="test-webhook-button"
          type="button"
          onClick={sendTestWebhook}
        >
          Send Test Webhook
        </button>
      </form>

      <h3>Webhook Logs</h3>

      <table data-test-id="webhook-logs-table">
        <thead>
          <tr>
            <th>Event</th>
            <th>Status</th>
            <th>Attempts</th>
            <th>Last Attempt</th>
            <th>Response Code</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {logs.map((log) => (
            <tr
              key={log.id}
              data-test-id="webhook-log-item"
              data-webhook-id={log.id}
            >
              <td data-test-id="webhook-event">{log.event}</td>
              <td data-test-id="webhook-status">{log.status}</td>
              <td data-test-id="webhook-attempts">{log.attempts}</td>
              <td data-test-id="webhook-last-attempt">
                {log.last_attempt_at || "-"}
              </td>
              <td data-test-id="webhook-response-code">
                {log.response_code || "-"}
              </td>
              <td>
                <button
                  data-test-id="retry-webhook-button"
                  data-webhook-id={log.id}
                  onClick={() => retryWebhook(log.id)}
                >
                  Retry
                </button>
              </td>
            </tr>
          ))}

          {logs.length === 0 && (
            <tr>
              <td colSpan="6">No webhook logs found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
