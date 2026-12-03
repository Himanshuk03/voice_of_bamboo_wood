// import { useEffect, useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import Modal from '../../components/Modal';
// import { Navigate } from 'react-router-dom';
// import {
//   fetchApplication,
//   fetchMyProducts,
//   createProduct,
//   updateProduct,
//   updateStock,
//   deleteProduct,
// } from '../../features/seller/sellerThunks';
// import { imageUrl } from '../../utils/imageUrl';

// const emptyForm = {
//   name: '',
//   type: 'Hindustani',
//   description: '',
//   price: '',
//   stock: '',
// };

// function StockEditor({ product }) {
//   const dispatch = useDispatch();
//   const [value, setValue] = useState(String(product.stock));
//   const [note, setNote] = useState('');

//   const save = async () => {
//     setNote('');
//     try {
//       await dispatch(updateStock({ id: product.id, stock: Number(value) })).unwrap();
//       setNote('Saved');
//     } catch (errText) {
//       setNote(errText);
//     }
//   };

//   return (
//     <div className="stock-editor">
//       <input
//         type="number"
//         min="0"
//         value={value}
//         onChange={(e) => setValue(e.target.value)}
//       />
//       <button className="btn btn-primary btn-sm" onClick={save}>
//         Update
//       </button>
//       {note && <small>{note}</small>}
//     </div>
//   );
// }

// function ProductFormModal({ editing, onClose }) {
//   const dispatch = useDispatch();
//   const [form, setForm] = useState(
//     editing
//       ? {
//           name: editing.name,
//           type: editing.type,
//           description: editing.description || '',
//           price: editing.price,
//           stock: editing.stock,
//         }
//       : emptyForm
//   );
//   const [file, setFile] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');

//   const setField = (key) => (e) => setForm({ ...form, [key]: e.target.value });

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError('');

//     const fd = new FormData();
//     Object.entries(form).forEach(([k, v]) => fd.append(k, v));
//     if (file) fd.append('image', file);

//     try {
//       if (editing) {
//         await dispatch(updateProduct({ id: editing.id, formData: fd })).unwrap();
//       } else {
//         await dispatch(createProduct(fd)).unwrap();
//       }
//       onClose();
//     } catch (errText) {
//       setError(errText);
//       setLoading(false);
//     }
//   };

//   return (
//     <Modal title={editing ? 'Edit Flute' : 'Add New Flute'} onClose={onClose}>
//       <form onSubmit={handleSubmit}>
//         <div className="field">
//           <label>Flute Name *</label>
//           <input
//             value={form.name}
//             onChange={setField('name')}
//             minLength={2}
//             maxLength={150}
//             required
//           />
//         </div>
//         <div className="field">
//           <label>Type *</label>
//           <select value={form.type} onChange={setField('type')}>
//             <option>Hindustani</option>
//             <option>Carnatic</option>
//             <option>Other</option>
//           </select>
//         </div>
//         <div className="field">
//           <label>Description</label>
//           <textarea
//             rows={3}
//             value={form.description}
//             onChange={setField('description')}
//             maxLength={2000}
//           />
//         </div>
//         <div className="field">
//           <label>Price (₹) *</label>
//           <input
//             type="number"
//             min="1"
//             step="0.01"
//             value={form.price}
//             onChange={setField('price')}
//             required
//           />
//         </div>
//         <div className="field">
//           <label>Stock (quantity) *</label>
//           <input
//             type="number"
//             min="0"
//             step="1"
//             value={form.stock}
//             onChange={setField('stock')}
//             required
//           />
//         </div>
//         <div className="field">
//           <label>Image (JPG, PNG, WEBP, max 2 MB)</label>
//           {editing?.image_url && !file && (
//             <img className="form-thumb" src={imageUrl(editing.image_url)} alt="Current" />
//           )}
//           <input
//             type="file"
//             accept="image/jpeg,image/png,image/webp"
//             onChange={(e) => setFile(e.target.files[0] || null)}
//           />
//         </div>
//         {error && <p className="msg msg-error">{error}</p>}
//         <button className="btn btn-primary" disabled={loading}>
//           {loading ? 'Saving...' : editing ? 'Save Changes' : 'Add Flute'}
//         </button>
//       </form>
//     </Modal>
//   );
// }

// export default function SellerProducts() {
//   const dispatch = useDispatch();
//   const { products, loading, error, application, applicationLoaded } = useSelector((s) => s.seller);
//   const [formOpen, setFormOpen] = useState(false);
//   const [editing, setEditing] = useState(null);
//   const [actionError, setActionError] = useState('');

//   useEffect(() => {
//     dispatch(fetchApplication());
//     dispatch(fetchMyProducts());
//   }, [dispatch]);

//   if (!applicationLoaded) return <p>Loading...</p>;

//   if (application && !application.profile_completed) return <Navigate to="/seller/profile" replace />;

//   if (application?.approval_status !== 'APPROVED') {
//     const blocked = application?.approval_status === 'BLOCKED';
//     return (
//       <div className="narrow-card">
//         <h2>My Product List</h2>
//         {blocked ? (
//           <p className="msg msg-error">
//             Your seller account is not approved. Please contact support through Get Help.
//           </p>
//         ) : (
//           <p className="msg msg-info">
//             Thank you for registering{application?.shop_name ? ` "${application.shop_name}"` : ''}. Your seller account is waiting for admin approval. You can add flutes as soon as it is approved.
//           </p>
//         )}
//       </div>
//     );
//   }

//   const openAdd = () => {
//     setEditing(null);
//     setFormOpen(true);
//   };

//   const openEdit = (p) => {
//     setEditing(p);
//     setFormOpen(true);
//   };

//   const handleDelete = async (p) => {
//     if (!window.confirm(`Delete "${p.name}"? Buyers will no longer see it.`)) return;
//     setActionError('');
//     try {
//       await dispatch(deleteProduct(p.id)).unwrap();
//     } catch (errText) {
//       setActionError(errText);
//     }
//   };

//   return (
//     <div>
//       <div className="page-head">
//         <h2>My Product List</h2>
//         <button className="btn btn-primary btn-sm" onClick={openAdd}>
//           + Add Flute
//         </button>
//       </div>

//       {error && <p className="msg msg-error">{error}</p>}
//       {actionError && <p className="msg msg-error">{actionError}</p>}
//       {loading && <p>Loading...</p>}
//       {!loading && products.length === 0 && (
//         <p>No products yet. Click "Add Flute" to add your first one.</p>
//       )}

//       <div className="product-grid">
//         {products.map((p) => (
//           <div className="product-card" key={p.id}>
//             {p.image_url ? (
//               <img src={imageUrl(p.image_url)} alt={p.name} />
//             ) : (
//               <div className="no-image">No image</div>
//             )}
//             <div className="product-body">
//               <h4>{p.name}</h4>
//               <small>{p.type}</small>
//               <p className="price">₹{Number(p.price).toLocaleString('en-IN')}</p>
//               {p.stock === 0 ? (
//                 <span className="badge badge-red">Out of stock</span>
//               ) : (
//                 <span className="badge badge-green">In stock: {p.stock}</span>
//               )}
//               <StockEditor key={`${p.id}-${p.stock}`} product={p} />
//               <div className="card-actions">
//                 <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)}>
//                   Edit
//                 </button>
//                 <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p)}>
//                   Delete
//                 </button>
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>

//       {formOpen && (
//         <ProductFormModal
//           key={editing?.id || 'new'}
//           editing={editing}
//           onClose={() => setFormOpen(false)}
//         />
//       )}
//     </div>
//   );
// }




import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Modal from '../../components/Modal';
import PriceTag from '../../components/PriceTag';
import {
  fetchApplication, fetchMyProducts, createProduct, updateProduct, updateStock, deleteProduct,
} from '../../features/seller/sellerThunks';
import { imageUrl } from '../../utils/imageUrl';

const emptyForm = { name: '', type: 'Hindustani', description: '', mrp: '', price: '', stock: '' };

function StockEditor({ product }) {
  const dispatch = useDispatch();
  const [value, setValue] = useState(String(product.stock));
  const [note, setNote] = useState('');

  const save = async () => {
    setNote('');
    try {
      await dispatch(updateStock({ id: product.id, stock: Number(value) })).unwrap();
      setNote('Saved');
    } catch (errText) {
      setNote(errText);
    }
  };

  return (
    <div className="stock-editor">
      <input type="number" min="0" value={value} onChange={(e) => setValue(e.target.value)} />
      <button className="btn btn-primary btn-sm" onClick={save}>Update</button>
      {note && <small>{note}</small>}
    </div>
  );
}

function ProductFormModal({ editing, onClose }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState(
    editing
      ? {
          name: editing.name,
          type: editing.type,
          description: editing.description || '',
          mrp: editing.mrp || '',
          price: editing.price,
          stock: editing.stock,
        }
      : emptyForm
  );
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const setField = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append('image', file);

    try {
      if (editing) await dispatch(updateProduct({ id: editing.id, formData: fd })).unwrap();
      else await dispatch(createProduct(fd)).unwrap();
      onClose();
    } catch (errText) {
      setError(errText);
      setLoading(false);
    }
  };

  return (
    <Modal title={editing ? 'Edit Flute' : 'Add New Flute'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Flute Name *</label>
          <input value={form.name} onChange={setField('name')} minLength={2} maxLength={150} required />
        </div>
        <div className="field">
          <label>Type *</label>
          <select value={form.type} onChange={setField('type')}>
            <option>Hindustani</option>
            <option>Carnatic</option>
            <option>Other</option>
          </select>
        </div>
        <div className="field">
          <label>Description</label>
          <textarea rows={3} value={form.description} onChange={setField('description')} maxLength={2000} />
        </div>
        <div className="field">
          <label>MRP (₹) (optional, the original price)</label>
          <input type="number" min="1" step="0.01" value={form.mrp} onChange={setField('mrp')} />
        </div>
        <div className="field">
          <label>Buy-At Price (₹) * (the price the candidate pays)</label>
          <input type="number" min="1" step="0.01" value={form.price} onChange={setField('price')} required />
        </div>
        <div className="field">
          <label>Stock (quantity) *</label>
          <input type="number" min="0" step="1" value={form.stock} onChange={setField('stock')} required />
        </div>
        <div className="field">
          <label>Image (JPG, PNG, WEBP, max 2 MB)</label>
          {editing?.image_url && !file && (
            <img className="form-thumb" src={imageUrl(editing.image_url)} alt="Current" />
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files[0] || null)} />
        </div>
        {error && <p className="msg msg-error">{error}</p>}
        <button className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : editing ? 'Save Changes' : 'Add Flute'}
        </button>
      </form>
    </Modal>
  );
}

export default function SellerProducts() {
  const dispatch = useDispatch();
  const { products, loading, error, application, applicationLoaded } = useSelector((s) => s.seller);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState('');

  const status = application?.approval_status;
  const approved = status === 'APPROVED';

  useEffect(() => {
    dispatch(fetchApplication());
  }, [dispatch]);

  // While waiting for the admin, re-check every 10 seconds so the button turns on by itself
  useEffect(() => {
    if (!applicationLoaded || approved) return undefined;
    const timer = setInterval(() => dispatch(fetchApplication()), 10000);
    return () => clearInterval(timer);
  }, [applicationLoaded, approved, dispatch]);

  // Load products only once approved (the server refuses them before that)
  useEffect(() => {
    if (approved) dispatch(fetchMyProducts());
  }, [approved, dispatch]);

  if (!applicationLoaded) return <p>Loading...</p>;
  if (application && !application.profile_completed) return <Navigate to="/seller/profile" replace />;

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (p) => {
    setEditing(p);
    setFormOpen(true);
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? Buyers will no longer see it.`)) return;
    setActionError('');
    try {
      await dispatch(deleteProduct(p.id)).unwrap();
    } catch (errText) {
      setActionError(errText);
    }
  };

  return (
    <div>
      <div className="page-head">
        <h2>My Product List</h2>
        <button
          className="btn btn-primary btn-sm"
          disabled={!approved}
          title={approved ? '' : 'Available after admin approval'}
          onClick={openAdd}
        >
          Add your Product now
        </button>
      </div>

      {!approved && status === 'BLOCKED' && (
        <p className="msg msg-error">
          Your seller account is on HOLD. Please contact support through Get Help.
        </p>
      )}
      {!approved && status !== 'BLOCKED' && (
        <p className="msg msg-info">
          Thank you for registering{application?.shop_name ? ` "${application.shop_name}"` : ''}. Your seller account is
          waiting for admin approval. The "Add your Product now" button turns on as soon as you are approved.
        </p>
      )}

      {approved && (
        <>
          {error && <p className="msg msg-error">{error}</p>}
          {actionError && <p className="msg msg-error">{actionError}</p>}
          {loading && <p>Loading...</p>}
          {!loading && products.length === 0 && <p>No products yet. Click "Add your Product now" to add your first one.</p>}

          <div className="product-grid">
            {products.map((p) => (
              <div className="product-card" key={p.id}>
                {p.image_url ? (
                  <img src={imageUrl(p.image_url)} alt={p.name} />
                ) : (
                  <div className="no-image">No image</div>
                )}
                <div className="product-body">
                  <h4>{p.name}</h4>
                  <small>{p.type}</small>
                  <PriceTag price={p.price} mrp={p.mrp} />
                  {p.stock === 0 ? (
                    <span className="badge badge-red">Out of stock</span>
                  ) : (
                    <span className="badge badge-green">In stock: {p.stock}</span>
                  )}
                  <StockEditor key={`${p.id}-${p.stock}`} product={p} />
                  <div className="card-actions">
                    <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {formOpen && (
        <ProductFormModal
          key={editing?.id || 'new'}
          editing={editing}
          onClose={() => setFormOpen(false)}
        />
      )}
    </div>
  );
}