import React, { useState, useEffect } from "react";

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  rating: number;
  storeName: string;
  storeLatitude?: number | null;
  storeLongitude?: number | null;
}

interface Store {
  id: number;
  name: string;
  products: Product[];
}

const Stores: React.FC = () => {
  const [stores, setStores] = useState<Store[]>([]);

  useEffect(() => {
    fetch("http://localhost:8080/api/stores")
      .then((res) => res.json())
      .then((data: Store[]) => setStores(data))
      .catch((err) => console.error("Error fetching stores:", err));
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Stores & Products</h1>
      {stores.map((store) => (
        <div key={store.id} style={{ marginBottom: "30px" }}>
          <h2>{store.name}</h2>
          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
            {store.products.map((product) => (
              <div
                key={product.id}
                style={{
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  padding: "10px",
                  width: "200px",
                }}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  style={{ width: "100%", borderRadius: "4px" }}
                />
                <h3>{product.name}</h3>
                <p>Price: ₹{product.price}</p>
                {product.originalPrice && (
                  <p style={{ textDecoration: "line-through" }}>
                    ₹{product.originalPrice}
                  </p>
                )}
                <p>Rating: {product.rating}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Stores;
