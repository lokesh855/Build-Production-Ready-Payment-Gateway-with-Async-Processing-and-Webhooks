import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./checkout.css";
import axios from "axios";

export default function Checkout() {
  const { orderId } = useParams();
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const [order, setOrder] = useState(null);
  const [method, setMethod] = useState(null);
  const [paymentId, setPaymentId] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  // ✅ Fetch order details
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await axios.get(
          `${backendUrl}/v1/orders/${orderId}/public`
        );
        setOrder(res.data);
      } catch (err) {
        setError("Order not found");
      }
    };

    fetchOrder();
  }, [orderId, backendUrl]);

  // ✅ Poll payment status
  useEffect(() => {
    if (!paymentId) return;

    const interval = setInterval(async () => {
      try {
        const res = await axios.get(
          `${backendUrl}/v1/payments/${paymentId}/public`
        );

        if (res.data.status === "success" || res.data.status === "failed") {
          setStatus(res.data.status);
          clearInterval(interval);
        }
      } catch (err) {
        console.error("Polling failed", err);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [paymentId, backendUrl]);

  // ✅ Create payment
  const createPayment = async (payload) => {
    try {
      setStatus("processing");

      const res = await axios.post(
        `${backendUrl}/v1/payments/public`,
        payload
      );

      setPaymentId(res.data.id);
    } catch (err) {
      setStatus("failed");
    }
  };

  if (error) return <div>{error}</div>;
  if (!order) return null;

  return (
    <div data-test-id="checkout-container" className="checkout-container">
      {/* Order Summary */}
      <div data-test-id="order-summary" className="order-summary">
        <h2>Complete Payment</h2>
        <div>
          <span>Amount: </span>
          <span data-test-id="order-amount">{order.amount}</span>
        </div>
        <div>
          <span>Order ID: </span>
          <span data-test-id="order-id">{order.id}</span>
        </div>
      </div>

      {/* Payment Methods */}
      <div data-test-id="payment-methods" className="methods">
        <button
          data-test-id="method-upi"
          onClick={() => setMethod("upi")}
        >
          UPI
        </button>

        <button
          data-test-id="method-card"
          onClick={() => setMethod("card")}
        >
          Card
        </button>
      </div>

      {/* UPI Form */}
      {method === "upi" && (
        <form
          data-test-id="upi-form"
          onSubmit={(e) => {
            e.preventDefault();
            createPayment({
              order_id: order.id,
              method: "upi",
              vpa: e.target.vpa.value,
            });
          }}
        >
          <input
            data-test-id="vpa-input"
            name="vpa"
            placeholder="username@bank"
            required
          />
          <button data-test-id="pay-button" type="submit">
            Pay {order.amount}
          </button>
        </form>
      )}

      {/* Card Form */}
      {method === "card" && (
        <form
          data-test-id="card-form"
          onSubmit={(e) => {
            e.preventDefault();
            createPayment({
              order_id: order.id,
              method: "card",
              card: {
                number: e.target.number.value,
                expiry_month: e.target.expiry.value.split("/")[0],
                expiry_year: e.target.expiry.value.split("/")[1],
                cvv: e.target.cvv.value,
                holder_name: e.target.name.value,
              },
            });
          }}
        >
          <input data-test-id="card-number-input" name="number" placeholder="Card Number" required />
          <input data-test-id="expiry-input" name="expiry" placeholder="MM/YY" required />
          <input data-test-id="cvv-input" name="cvv" placeholder="CVV" required />
          <input data-test-id="cardholder-name-input" name="name" placeholder="Name on Card" required />
          <button data-test-id="pay-button" type="submit">
            Pay {order.amount}
          </button>
        </form>
      )}

      {/* Processing */}
      {status === "processing" && (
        <div data-test-id="processing-state">
          <div className="spinner"></div>
          <span data-test-id="processing-message">
            Processing payment...
          </span>
        </div>
      )}

      {/* Success */}
      {status === "success" && (
        <div data-test-id="success-state">
          <h2>Payment Successful!</h2>
          <span data-test-id="payment-id">{paymentId}</span>
          <span data-test-id="success-message">
            Your payment has been processed successfully
          </span>
        </div>
      )}

      {/* Error */}
      {status === "failed" && (
        <div data-test-id="error-state">
          <h2>Payment Failed</h2>
          <span data-test-id="error-message">
            Payment could not be processed
          </span>
          <button
            data-test-id="retry-button"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}

