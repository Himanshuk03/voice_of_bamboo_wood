import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  fetchCart,
  updateCartItem,
  removeCartItem,
  updateCartOptions,
} from "../features/cart/cartThunks";
import OptionsPicker from "../components/OptionsPicker";
import PriceTag from "../components/PriceTag";
import { imageUrl } from "../utils/imageUrl";
import {
  emptyOptions,
  optionsFrom,
  optionsProblem,
  optionsPayload,
  // optionsText,
  HOLDING_LABEL,
  THREAD_LABEL,
  FLUTE_TYPE_LABEL,
} from "../utils/fluteOptions";

const MAX_PER_ITEM = 10;

// A problem that stops this flute from being bought at all
const getProblem = (item) => {
  if (!item.available) return "No longer available. Please remove it.";
  if (item.stock < 1) return "Out of stock. Please remove it.";
  if (item.quantity > item.stock)
    return `Only ${item.stock} left. Please reduce the quantity.`;
  return null;
};

const optionsText = (i) =>
  [
    HOLDING_LABEL[i.holding_style],
    i.thread_option === "CUSTOM"
      ? `Thread: ${i.thread_color1} + ${i.thread_color2}`
      : i.thread_option && `Thread: ${THREAD_LABEL[i.thread_option]}`,
    FLUTE_TYPE_LABEL[i.flute_type],
  ]
    .filter(Boolean)
    .join(" · ");

export default function MyCart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading } = useSelector((s) => s.cart);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [editId, setEditId] = useState(null);
  const [draft, setDraft] = useState(emptyOptions);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  // Returns true when the action worked
  const act = async (id, action) => {
    setBusyId(id);
    setError("");
    try {
      await dispatch(action).unwrap();
      return true;
    } catch (errText) {
      setError(errText);
      dispatch(fetchCart());
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const changeQty = (item, qty) =>
    act(item.id, updateCartItem({ id: item.id, quantity: qty }));
  const remove = (item) => act(item.id, removeCartItem(item.id));

  const startEdit = (item) => {
    setError("");
    setEditId(item.id);
    setDraft(optionsFrom(item));
  };

  const saveOptions = async (item) => {
    const types = item.flute_types || [];
    const msg = optionsProblem(draft, types);
    if (msg) {
      setError(msg);
      return;
    }
    const ok = await act(
      item.id,
      updateCartOptions({ id: item.id, payload: optionsPayload(draft, types) }),
    );
    if (ok) setEditId(null);
  };

  const blocked = items.filter((i) => getProblem(i));
  const usable = items.filter((i) => !getProblem(i));
  const needOptions = usable.filter((i) => !i.options_complete);
  const total = usable.reduce(
    (sum, i) => sum + Number(i.price) * i.quantity,
    0,
  );

  if (loading && items.length === 0) return <p>Loading your cart...</p>;

  return (
    <div>
      <div className="page-head">
        <h2>My Cart</h2>
      </div>
      {error && <p className="msg msg-error">{error}</p>}

      {items.length === 0 ? (
        <p>
          Your cart is empty.{" "}
          <Link to="/buy" className="link-btn">
            Browse flutes
          </Link>
        </p>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {items.map((item) => {
              const problem = getProblem(item);
              const needs = !problem && !item.options_complete;
              const maxQty = Math.min(item.stock, MAX_PER_ITEM);
              const busy = busyId === item.id;
              const editing = editId === item.id;
              return (
                <div
                  className={`cart-row ${problem || needs ? "cart-row-problem" : ""}`}
                  key={item.id}
                >
                  {item.image_url ? (
                    <img src={imageUrl(item.image_url)} alt={item.name} />
                  ) : (
                    <div className="no-image">No image</div>
                  )}
                  <div className="cart-info">
                    <Link to={`/product/${item.product_id}`}>
                      <strong>{item.name}</strong>
                    </Link>
                    <small>{item.type} flute</small>
                    <PriceTag price={item.price} mrp={item.mrp} />

                    {problem && (
                      <span className="msg msg-error cart-warn">{problem}</span>
                    )}

                    {!problem && (
                      <>
                        {needs ? (
                          <span className="msg msg-error cart-warn">
                            Select the Holding Style, Thread Colour and Flute
                            Type to continue.
                          </span>
                        ) : (
                          <small className="opt-text">
                            {optionsText(item)}
                          </small>
                        )}
                        {!editing && (
                          <button
                            type="button"
                            className="link-btn opt-btn"
                            onClick={() => startEdit(item)}
                          >
                            {needs ? "Select options" : "Change options"}
                          </button>
                        )}
                      </>
                    )}

                    {editing && (
                      <div className="opt-editor">
                        <OptionsPicker
                          uid={`c${item.id}`}
                          value={draft}
                          onChange={setDraft}
                          types={item.flute_types || []}
                        />
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={busy}
                            onClick={() => saveOptions(item)}
                          >
                            Save options
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setEditId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="qty">
                      <button
                        disabled={busy || item.quantity <= 1 || !item.available}
                        onClick={() => changeQty(item, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        disabled={
                          busy || item.quantity >= maxQty || !item.available
                        }
                        onClick={() => changeQty(item, item.quantity + 1)}
                      >
                        +
                      </button>
                      <button
                        className="link-btn remove-link"
                        disabled={busy}
                        onClick={() => remove(item)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="line-total">
                    ₹
                    {(Number(item.price) * item.quantity).toLocaleString(
                      "en-IN",
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cart-summary">
            <h3>Order Summary</h3>
            <div className="summary-line">
              <span>Items ({usable.reduce((n, i) => n + i.quantity, 0)})</span>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>
            {blocked.length > 0 && (
              <p className="msg msg-error">
                Remove or fix the unavailable flutes to continue.
              </p>
            )}
            {needOptions.length > 0 && (
              <p className="msg msg-error">
                Select options for the highlighted flutes to continue.
              </p>
            )}

            <button
              className="btn btn-primary"
              disabled={
                blocked.length > 0 ||
                needOptions.length > 0 ||
                usable.length === 0
              }
              onClick={() => navigate("/checkout")}
            >
              Proceed to Payment
            </button>

            <small>
              Final price, stock and options are checked again on the server at
              payment time.
            </small>
          </div>
        </div>
      )}
    </div>
  );
}
