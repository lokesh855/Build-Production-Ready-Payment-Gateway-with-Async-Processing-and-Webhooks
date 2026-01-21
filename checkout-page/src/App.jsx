import { Routes, Route, useNavigate } from 'react-router-dom';
import Checkout from "./checkout/checkout"

function App() {
  return (
    <Routes>
      <Route path="/checkout/:orderId" element={<Checkout />} />
      <Route path="/" element={<Checkout />} />
    </Routes>
  );
}

export default App;



