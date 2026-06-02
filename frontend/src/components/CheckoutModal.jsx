import React, { useState } from 'react';
import axios from 'axios';
import { useCart } from '../context/CartContext';

const API_BASE = import.meta.env.VITE_API_URL || '';

const CheckoutModal = ({ isOpen, onClose, onSuccess }) => {
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const [formData, setFormData] = useState({
    guest_name: '',
    guest_email: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.guest_name || !formData.guest_email) {
      alert('Please fill in your name and email.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...formData,
        items: cartItems,
        total_amount: getTotalPrice(),
      };
      await axios.post(`${API_BASE}/api/orders`, payload);
      alert('Order placed successfully! Thank you.');
      clearCart();
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Checkout failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✖</button>
        <h3>Checkout</h3>
        <form onSubmit={handleSubmit}>
          <input type="text" name="guest_name" placeholder="Your full name" value={formData.guest_name} onChange={handleChange} required />
          <input type="email" name="guest_email" placeholder="Your email address" value={formData.guest_email} onChange={handleChange} required />
          <input type="tel" name="phone" placeholder="Phone number (optional)" value={formData.phone} onChange={handleChange} />
          <div className="checkout-summary">
            <strong>Items:</strong> {cartItems.reduce((sum, i) => sum + i.quantity, 0)} items<br />
            <strong>Total:</strong> M{getTotalPrice()}
          </div>
          <button type="submit" disabled={loading}>Place Order</button>
        </form>
      </div>
    </div>
  );
};

export default CheckoutModal;