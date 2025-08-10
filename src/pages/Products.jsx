import React, { useEffect, useState } from 'react';
import { fetchProducts } from '../api/products';
import { toast } from 'react-toastify';
import ProductModal from '../components/ProductModal';
import './products.css';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await fetchProducts();
      setProducts(res.data.products || []);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openAdd = () => {
    setEditData(null);
    setModalOpen(true);
  };
  const openEdit = (p) => {
    setEditData(p);
    setModalOpen(true);
  };

  return (
    <div className="products-page">
      <div className="page-header">
        <h2>Products</h2>
        <button onClick={openAdd}>Add Product</button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="products-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Qty</th>
              <th>Import</th>
              <th>Selling</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{p.quantity}</td>
                <td>{p.import_price}</td>
                <td>{p.selling_price}</td>
                <td>{p.status}</td>
                <td>
                  <button onClick={() => openEdit(p)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {modalOpen && (
        <ProductModal
          isOpen={modalOpen}
          onClose={(refresh) => {
            setModalOpen(false);
            if (refresh) loadProducts();
          }}
          initialData={editData}
        />
      )}
    </div>
  );
};

export default Products;
