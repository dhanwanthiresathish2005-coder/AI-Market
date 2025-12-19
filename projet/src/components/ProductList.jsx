import React, { useEffect, useState } from 'react';
import { getAllData, deleteData } from '../../offlineDB';
import axios from 'axios';

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const loadProducts = async () => {
    const offlineProducts = await getAllData('products');
    setProducts(offlineProducts);
  };

  useEffect(() => {
    loadProducts();

    // Listen for online/offline
    const handleOnline = () => {
      setIsOnline(true);
      syncOfflineProducts();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Sync offline products to backend
  const syncOfflineProducts = async () => {
    const offlineProducts = await getAllData('products');

    for (let product of offlineProducts) {
      try {
        await axios.post('http://localhost:8080/api/products', product); // your backend endpoint
        await deleteData('products', product.id); // remove after sync
      } catch (err) {
        console.error('Sync failed:', err);
      }
    }

    loadProducts();
  };

  return (
    <div>
      <h2>Products {isOnline ? '(Online)' : '(Offline)'}</h2>
      {products.length === 0 ? (
        <p>No products offline</p>
      ) : (
        <ul>
          {products.map((p) => (
            <li key={p.id}>
              <b>{p.name}</b> - ₹{p.price} - {p.category}
            </li>
          ))}
        </ul>
      )}
      {isOnline && products.length > 0 && (
        <button onClick={syncOfflineProducts}>Sync Offline Products</button>
      )}
    </div>
  );
}
