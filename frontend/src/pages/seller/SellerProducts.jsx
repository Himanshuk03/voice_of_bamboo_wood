import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Modal from "../../components/Modal";
import PriceTag from "../../components/PriceTag";
import ProductCarousel from "../../components/ProductCarousel";
import ProductSpecs from "../../components/ProductSpecs";
import {
  fetchApplication,
  fetchMyProducts,
  createProduct,
  updateProduct,
  updateStock,
  deleteProduct,
} from "../../features/seller/sellerThunks";
// import { THREAD_COLORS } from '../../utils/fluteOptions';
import { imageUrl } from "../../utils/imageUrl";
import { STATUS_CLASS } from "../../utils/format";

const MAX_IMAGES = 5;
const emptyForm = {
  name: "",
  type: "Hindustani",
  description: "",
  mrp: "",
  price: "",
  stock: "",
  flute_types: [],
};

function StockEditor({ product, disabled }) {
  const dispatch = useDispatch();
  const [value, setValue] = useState(String(product.stock));
  const [note, setNote] = useState("");

  const save = async () => {
    setNote("");
    try {
      await dispatch(
        updateStock({ id: product.id, stock: Number(value) }),
      ).unwrap();
      setNote("Saved");
    } catch (errText) {
      setNote(errText);
    }
  };

  return (
    <div className="stock-editor">
      <input
        type="number"
        min="0"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={disabled}
      />
      <button
        className="btn btn-primary btn-sm"
        onClick={save}
        disabled={disabled}
      >
        Update
      </button>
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
          description: editing.description || "",
          mrp: editing.mrp || "",
          price: editing.price,
          stock: editing.stock,
          flute_types: editing.flute_types || [],
        }
      : emptyForm,
  );
  const [kept, setKept] = useState(() => {
    if (!editing) return [];
    if (editing.images?.length) return editing.images;
    return editing.image_url ? [{ id: 0, url: editing.image_url }] : [];
  });
  const [newFiles, setNewFiles] = useState([]);
  const [modelFile, setModelFile] = useState(null);
  const [removeModel, setRemoveModel] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const previews = useMemo(
    () => newFiles.map((f) => URL.createObjectURL(f)),
    [newFiles],
  );
  useEffect(
    () => () => previews.forEach((u) => URL.revokeObjectURL(u)),
    [previews],
  );

  const setField = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  // const setVal = (key) => (val) => setForm({ ...form, [key]: val });

  const toggleType = (value) =>
    setForm((f) => ({
      ...f,
      flute_types: f.flute_types.includes(value)
        ? f.flute_types.filter((x) => x !== value)
        : [...f.flute_types, value],
    }));

  const addFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = "";
    setError("");
    const room = MAX_IMAGES - kept.length - newFiles.length;
    const ok = [];
    picked.forEach((f) => {
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type))
        setError("Only JPG, PNG or WEBP images are allowed");
      else if (f.size > 2 * 1024 * 1024)
        setError(`"${f.name}" is larger than 2 MB`);
      else ok.push(f);
    });
    if (ok.length > room) setError(`Maximum ${MAX_IMAGES} images per product`);
    setNewFiles((prev) => [...prev, ...ok.slice(0, Math.max(room, 0))]);
  };

  const pickModel = (e) => {
    const f = e.target.files[0];
    setError("");
    if (f && !/\.glb$/i.test(f.name)) {
      setError("The 3D model must be a .glb file");
      e.target.value = "";
      return;
    }
    if (f && f.size > 10 * 1024 * 1024) {
      setError("The 3D model must be 10 MB or smaller");
      e.target.value = "";
      return;
    }
    setModelFile(f || null);
  };

    const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (kept.length + newFiles.length < 1)
      return setError("Please add at least 1 product image.");
    if (form.flute_types.length < 1)
      return setError("Please select at least one Flute Type.");

    const fd = new FormData();
    ["name", "type", "description", "mrp", "price", "stock"].forEach((k) =>
      fd.append(k, form[k]),
    );
    fd.append("flute_types", form.flute_types.join(","));
    fd.append(
      "keep_image_ids",
      JSON.stringify(kept.map((k) => k.id).filter((id) => id > 0)),
    );
    newFiles.forEach((f) => fd.append("images", f));
    if (modelFile) fd.append("model", modelFile);
    if (removeModel && !modelFile) fd.append("remove_model", "true");

    setLoading(true);
    try {
      if (editing)
        await dispatch(
          updateProduct({ id: editing.id, formData: fd }),
        ).unwrap();
      else await dispatch(createProduct(fd)).unwrap();
      onClose();
    } catch (errText) {
      setError(errText);
      setLoading(false);
    }
  };

  const totalImages = kept.length + newFiles.length;

  return (
    <Modal title={editing ? "Edit Flute" : "Add New Flute"} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Flute Name *</label>
          <input
            value={form.name}
            onChange={setField("name")}
            minLength={2}
            maxLength={150}
            required
          />
        </div>
        <div className="field">
          <label>Type *</label>
          <select value={form.type} onChange={setField("type")}>
            <option>Hindustani</option>
            <option>Carnatic</option>
            <option>Other</option>
          </select>
        </div>
        <div className="field">
          <label>Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={setField("description")}
            maxLength={2000}
          />
        </div>

                <div className="field">
          <label>
            Flute Type * (tick what you provide. You can tick both.)
          </label>
          <div className="radio-group">
            {[
              ["NATURAL_KNOT_BAMBOO", "With Natural Knot Bamboo"],
              ["ARTIFICIAL_CORK", "Artificial Cork Flute"],
            ].map(([val, text]) => (
              <label key={val}>
                <input
                  type="checkbox"
                  checked={form.flute_types.includes(val)}
                  onChange={() => toggleType(val)}
                />
                {text}
              </label>
            ))}
          </div>
          <small className="hint">
            Buyers choose the Holding Style and Thread Colours themselves on
            the product page.
          </small>
        </div>

        <div className="field">
          <label>MRP (₹) (optional, the original price)</label>
          <input
            type="number"
            min="1"
            step="0.01"
            value={form.mrp}
            onChange={setField("mrp")}
          />
        </div>
        <div className="field">
          <label>Buy-At Price (₹) * (the price the candidate pays)</label>
          <input
            type="number"
            min="1"
            step="0.01"
            value={form.price}
            onChange={setField("price")}
            required
          />
        </div>
        <div className="field">
          <label>Stock (quantity) *</label>
          <input
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={setField("stock")}
            required
          />
        </div>

        <div className="field">
          <label>
            Product images * ({totalImages} of {MAX_IMAGES})
          </label>
          <small className="hint">
            JPG, PNG or WEBP, max 2 MB each. The first image is the cover.
          </small>
          <div className="thumb-row">
            {kept.map((k) => (
              <div className="thumb" key={`k${k.id}`}>
                <img src={imageUrl(k.url)} alt="Saved" />
                <button
                  type="button"
                  onClick={() => setKept((prev) => prev.filter((x) => x !== k))}
                  aria-label="Remove image"
                >
                  ×
                </button>
              </div>
            ))}
            {newFiles.map((f, i) => (
              <div className="thumb" key={`n${f.name}${f.size}${i}`}>
                <img src={previews[i]} alt="New" />
                <button
                  type="button"
                  onClick={() =>
                    setNewFiles((prev) => prev.filter((_, j) => j !== i))
                  }
                  aria-label="Remove image"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          {totalImages < MAX_IMAGES && (
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={addFiles}
            />
          )}
        </div>

        <div className="field">
          <label>3D view (optional, .glb file, max 10 MB)</label>
          {editing?.model_url && !removeModel && !modelFile && (
            <span>
              ✔ 3D model added{" "}
              <button
                type="button"
                className="link-btn"
                onClick={() => setRemoveModel(true)}
              >
                Remove
              </button>
            </span>
          )}
          {removeModel && !modelFile && (
            <small className="hint">
              The 3D model will be removed when you save.
            </small>
          )}
          <input
            type="file"
            accept=".glb,model/gltf-binary"
            onChange={pickModel}
          />
        </div>

        {editing && (
          <p className="msg msg-info">
                        Changing the name, description, photos, 3D model or the flute
            types sends the product for admin approval again. Price, MRP and
            stock changes do not.
          </p>
        )}
        {error && <p className="msg msg-error">{error}</p>}
        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Saving..." : editing ? "Save Changes" : "Add Flute"}
        </button>
      </form>
    </Modal>
  );
}

export default function SellerProducts() {
  const dispatch = useDispatch();
  const { products, loading, error, application, applicationLoaded } =
    useSelector((s) => s.seller);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState("");

  const status = application?.approval_status;
  const approved = status === "APPROVED";

  useEffect(() => {
    dispatch(fetchApplication());
  }, [dispatch]);

  // While waiting for the admin, re-check every 10 seconds so the button turns on by itself
  useEffect(() => {
    if (!applicationLoaded || approved) return undefined;
    const timer = setInterval(() => dispatch(fetchApplication()), 10000);
    return () => clearInterval(timer);
  }, [applicationLoaded, approved, dispatch]);

  // Any seller with a completed profile can see their products, even on HOLD
  const profileDone = !!application?.profile_completed;
  useEffect(() => {
    if (profileDone) dispatch(fetchMyProducts());
  }, [profileDone, dispatch]);

  if (!applicationLoaded) return <p>Loading...</p>;
  if (application && !application.profile_completed)
    return <Navigate to="/seller/profile" replace />;

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (p) => {
    setEditing(p);
    setFormOpen(true);
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? Buyers will no longer see it.`))
      return;
    setActionError("");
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
          title={approved ? "" : "Available after admin approval"}
          onClick={openAdd}
        >
          Add your Product now
        </button>
      </div>

      {!approved && status === "BLOCKED" && (
        <p className="msg msg-error">
          Your seller account is on HOLD. You can see your existing products,
          but you cannot add or change products until the admin approves you
          again. Please contact support through Get Help.
        </p>
      )}
      {!approved && status !== "BLOCKED" && (
        <p className="msg msg-info">
          Thank you for registering
          {application?.shop_name ? ` "${application.shop_name}"` : ""}. Your
          seller account is waiting for "VOICE OF BAMBOO (VOBW)" approval. The "Add your Product
          now" button turns on as soon as you are approved.
        </p>
      )}

      {profileDone && (
        <>
          {error && <p className="msg msg-error">{error}</p>}
          {actionError && <p className="msg msg-error">{actionError}</p>}
          {loading && <p>Loading...</p>}
          {!loading && products.length === 0 && (
            <p>
              No products yet. Click "Add your Product now" to add your first
              one.
            </p>
          )}

          <div className="product-grid">
            {products.map((p) => (
              <div className="product-card" key={p.id}>
                <ProductCarousel product={p} />
                <div className="product-body">
                  <h4>{p.name}</h4>
                  <small>{p.type}</small>
                  <span className={`badge ${STATUS_CLASS[p.approval_status]}`}>
                    {p.approval_status === "PENDING"
                      ? "Waiting for 'VOICE OF BAMBOO WOOD (VOBW)' approval"
                      : p.approval_status === "APPROVED"
                        ? "Approved: visible to buyers"
                        : "On HOLD: hidden from buyers"}
                  </span>
                  <ProductSpecs product={p} />
                  <PriceTag price={p.price} mrp={p.mrp} />
                  {p.stock === 0 ? (
                    <span className="badge badge-red">Out of stock</span>
                  ) : (
                    <span className="badge badge-green">
                      In stock: {p.stock}
                    </span>
                  )}
                  <StockEditor
                    key={`${p.id}-${p.stock}`}
                    product={p}
                    disabled={!approved}
                  />
                  <div className="card-actions">
                    <button
                      className="btn btn-outline btn-sm"
                      disabled={!approved}
                      onClick={() => openEdit(p)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      disabled={!approved}
                      onClick={() => handleDelete(p)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {formOpen && (
        <ProductFormModal
          key={editing?.id || "new"}
          editing={editing}
          onClose={() => setFormOpen(false)}
        />
      )}
    </div>
  );
}
