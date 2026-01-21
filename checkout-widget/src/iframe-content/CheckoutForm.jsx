import React from "react";

export default function CheckoutForm() {
  const success = () => {
    window.parent.postMessage(
      {
        type: "payment_success",
        data: { paymentId: "pay_123456" },
      },
      "*"
    );
  };

  const failure = () => {
    window.parent.postMessage(
      {
        type: "payment_failed",
        data: { reason: "Insufficient funds" },
      },
      "*"
    );
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Checkout</h2>
      <button onClick={success}>Pay Success</button>
      <button onClick={failure} style={{ marginLeft: "10px" }}>
        Pay Fail
      </button>
    </div>
  );
}
