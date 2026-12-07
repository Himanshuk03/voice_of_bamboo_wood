import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { State, City } from "country-state-city";
import {
  fetchApplication,
  saveSellerProfile,
} from "../../features/seller/sellerThunks";
import BankSection from "./BankSection";

const INDIA_STATES = State.getStatesOfCountry("IN")
  .map((s) => ({ name: s.name, code: s.isoCode }))
  .sort((a, b) => a.name.localeCompare(b.name));

const citiesOf = (stateName) => {
  const st = INDIA_STATES.find((s) => s.name === stateName);
  if (!st) return [];
  const names = City.getCitiesOfState("IN", st.code).map((c) => c.name);
  return [...new Set(names)].sort((a, b) => a.localeCompare(b));
};

const emptyAddr = {
  line1: "",
  line2: "",
  country: "India",
  state: "",
  city: "",
  pincode: "",
};

const fromDb = (a, prefix) => ({
  line1: a[`${prefix}_line1`] || "",
  line2: a[`${prefix}_line2`] || "",
  country: a[`${prefix}_country`] || "India",
  state: a[`${prefix}_state`] || "",
  city: a[`${prefix}_city`] || "",
  pincode: a[`${prefix}_pincode`] || "",
});

function ReadOnly({ label, value, hint }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input value={value || ""} disabled readOnly />
      {hint && <small className="hint">{hint}</small>}
    </div>
  );
}

function AddressFields({ values, onChange, disabled, mobile }) {
  const cities = useMemo(() => citiesOf(values.state), [values.state]);
  const set = (key) => (e) => onChange(key, e.target.value);

  return (
    <div className="form-grid">
      <div className="field span2">
        <label>Address Line 1 *</label>
        <input
          value={values.line1}
          onChange={set("line1")}
          minLength={3}
          maxLength={200}
          disabled={disabled}
          required
        />
      </div>
      <div className="field span2">
        <label>Address Line 2</label>
        <input
          value={values.line2}
          onChange={set("line2")}
          maxLength={200}
          disabled={disabled}
        />
      </div>
      <div className="field">
        <label>Country *</label>
        <select
          value={values.country}
          onChange={set("country")}
          disabled={disabled}
          required
        >
          <option value="India">India</option>
        </select>
      </div>
      <div className="field">
        <label>State *</label>
        <select
          value={values.state}
          onChange={set("state")}
          disabled={disabled}
          required
        >
          <option value="">Select state</option>
          {INDIA_STATES.map((s) => (
            <option key={s.code} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>City *</label>
        <select
          value={values.city}
          onChange={set("city")}
          disabled={disabled || !values.state}
          required
        >
          <option value="">
            {values.state ? "Select city" : "Select state first"}
          </option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>Pin Code *</label>
        <input
          inputMode="numeric"
          maxLength={6}
          pattern="[1-9][0-9]{5}"
          title="Enter a valid 6-digit pin code"
          value={values.pincode}
          onChange={(e) =>
            onChange("pincode", e.target.value.replace(/\D/g, ""))
          }
          disabled={disabled}
          required
        />
      </div>
      <div className="field span2">
        <ReadOnly label="Mobile" value={mobile} />
      </div>
    </div>
  );
}

function ProfileForm({ application }) {
  const dispatch = useDispatch();
  const a = application;
  const [shopName, setShopName] = useState(a.shop_name || "");
  const [pan, setPan] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [cur, setCur] = useState(a.cur_line1 ? fromDb(a, "cur") : emptyAddr);
  const [same, setSame] = useState(
    a.profile_completed ? a.perm_same_as_current : false,
  );
  const [perm, setPerm] = useState(
    a.perm_line1 ? fromDb(a, "perm") : emptyAddr,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  // Changing the state clears the city, so a wrong state/city pair is impossible
  const updater = (setter) => (key, value) =>
    setter((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "state" ? { city: "" } : {}),
    }));

  const shownPerm = same ? cur : perm;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSaved(false);
    const payload = {
      shop_name: shopName.trim(),
      cur_line1: cur.line1.trim(),
      cur_line2: cur.line2.trim(),
      cur_country: cur.country,
      cur_state: cur.state,
      cur_city: cur.city,
      cur_pincode: cur.pincode,
      perm_same_as_current: same,
    };
    if (!a.has_pan) payload.pan = pan;
    if (!a.has_aadhaar) payload.aadhaar = aadhaar;
    if (!same) {
      payload.perm_line1 = perm.line1.trim();
      payload.perm_line2 = perm.line2.trim();
      payload.perm_country = perm.country;
      payload.perm_state = perm.state;
      payload.perm_city = perm.city;
      payload.perm_pincode = perm.pincode;
    }
    try {
      await dispatch(saveSellerProfile(payload)).unwrap();
      setSaved(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (errText) {
      setError(errText);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {saved && (
        <p className="msg msg-success">
          Profile saved.{" "}
          <Link to="/seller/products">Go to My Product List</Link>
        </p>
      )}
      <h3 className="form-section">Account details</h3>
      <div className="form-grid">
        <ReadOnly label="Name" value={a.name} />
        <ReadOnly
          label="Mobile"
          value={a.mobile}
          hint="Your login number. It cannot be changed."
        />
        {a.email && <ReadOnly label="Email" value={a.email} />}
        <div className="field">
          <label>Shop / Brand Name *</label>
          <input
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            minLength={2}
            maxLength={150}
            required
          />
        </div>
      </div>

      <h3 className="form-section">Identity (KYC)</h3>
      <div className="form-grid">
        {a.has_pan ? (
          <ReadOnly
            label="PAN Number"
            value={`XXXXXX${a.pan_last4}`}
            hint="Saved securely. Contact support to change."
          />
        ) : (
          <div className="field">
            <label>PAN Number *</label>
            <input
              value={pan}
              onChange={(e) =>
                setPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
              }
              maxLength={10}
              placeholder="ABCDE1234F"
              pattern="[A-Z]{5}[0-9]{4}[A-Z]"
              title="PAN format: 5 letters, 4 digits, 1 letter"
              required
            />
          </div>
        )}
        {a.has_aadhaar ? (
          <ReadOnly
            label="Aadhaar Number"
            value={`XXXX XXXX ${a.aadhaar_last4}`}
            hint="Saved securely. Contact support to change."
          />
        ) : (
          <div className="field">
            <label>Aadhaar Number *</label>
            <input
              inputMode="numeric"
              value={aadhaar}
              onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ""))}
              maxLength={12}
              placeholder="12-digit Aadhaar number"
              pattern="[2-9][0-9]{11}"
              title="Enter a valid 12-digit Aadhaar number"
              required
            />
          </div>
        )}
      </div>
      <p className="hint">
        PAN and Aadhaar are stored encrypted. Only the last 4 characters are
        ever shown, and they cannot be edited after saving.
      </p>

      <h3 className="form-section">Current address</h3>
      <AddressFields
        values={cur}
        onChange={updater(setCur)}
        disabled={false}
        mobile={a.mobile}
      />

      <h3 className="form-section">Permanent address</h3>
      <label className="check-row">
        <input
          type="checkbox"
          checked={same}
          onChange={(e) => setSame(e.target.checked)}
        />
        Same as current address
      </label>
      <AddressFields
        values={shownPerm}
        onChange={updater(setPerm)}
        disabled={same}
        mobile={a.mobile}
      />

      {error && <p className="msg msg-error">{error}</p>}
      <button className="btn btn-primary" disabled={loading}>
        {loading
          ? "Saving..."
          : a.profile_completed
            ? "Update Profile"
            : "Save Profile"}
      </button>
    </form>
  );
}

export default function SellerProfile() {
  const dispatch = useDispatch();
  const { application } = useSelector((s) => s.seller);
  const [ready, setReady] = useState(false);

  // Wait for fresh data before building the form, so it never starts with stale values
  useEffect(() => {
    dispatch(fetchApplication()).finally(() => setReady(true));
  }, [dispatch]);

  if (!ready) return <p>Loading...</p>;
  if (!application)
    return <p className="msg msg-error">Seller profile not found.</p>;

  const status = application.approval_status;

  return (
    <div className="profile-page">
      <div className="page-head">
        <h2>My Seller Profile</h2>
        <span
          className={`badge ${status === "APPROVED" ? "badge-green" : status === "BLOCKED" ? "badge-red" : "badge-orange"}`}
        >
          {status}
        </span>
      </div>
      {!application.profile_completed && (
        <p className="msg msg-info">
          You can Add Products only after completion of your Seller Profile.
          Please complete your profile as soon as possible so that admin can
          approve your seller account.
        </p>
      )}
      {application.profile_completed && status === "PENDING" && (
        <p className="msg msg-info">
          {application.bank_count > 0
            ? "Your profile is submitted. Waiting for admin approval."
            : "Profile saved. Please add at least one bank account below. Admin can approve you only after that."}
        </p>
      )}
      <ProfileForm application={application} />
      <BankSection />
    </div>
  );
}
