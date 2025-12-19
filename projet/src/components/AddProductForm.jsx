import React, { useState } from 'react';
import { saveData } from '../offlineDB'; // import our DB functions

export default function AddProduct() {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');

  const handleSave = async () => {
    const product = {
      id: Date.now().toString(), // unique ID
      name,
      price: parseFloat(price),
      category,
    };

    // Save product offline
    await saveData('products', product);

    alert('Product saved locally!'); 
    // optionally clear fields
    setName('');
    setPrice('');
    setCategory('');
  };

  return (
    <div>
      <h2>Add Product</h2>
      <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
      <input placeholder="Price" value={price} onChange={e => setPrice(e.target.value)} />
      <input placeholder="Category" value={category} onChange={e => setCategory(e.target.value)} />
      <button onClick={handleSave}>Save Product Offline</button>
    </div>
  );
}
