import React, { useState, useEffect } from "react";
import API from "../../api/axios";
import styles from "./Settings.module.css";
import Loader from "../../components/Loader/Loader";

const Settings = () => {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch Admin
  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        setLoading(true);
        const res = await API.get("/settings");
        setForm((prev) => ({
          ...prev,
          firstName: res.data.firstName,
          lastName: res.data.lastName,
          email: res.data.email,
        }));
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdmin();
  }, []);

  // Save
  const handleSave = async () => {
    try {
      setLoading(true);
      const updateData = {};
      if (form.firstName) updateData.firstName = form.firstName;
      if (form.lastName) updateData.lastName = form.lastName;
      if (form.password && form.confirmPassword) {
        if (form.password !== form.confirmPassword) {
          setMessage("Passwords do not match!");
          setLoading(false);
          return;
        }
        updateData.password = form.password;
        updateData.confirmPassword = form.confirmPassword;
      }

      await API.put("/settings", updateData);
      setMessage("Saved successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {loading && <Loader />}

      {/* Breadcrumb */}
      <div className={styles.header}>
        <p className={styles.breadcrumb}>Home &gt; Settings</p>
      </div>

      {/* Form Box */}
      <div className={styles.formBox}>
        <h3 className={styles.title}>Edit Profile</h3>

        <div className={styles.field}>
          <label>First name</label>
          <input
            type="text"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            placeholder="First name"
          />
        </div>

        <div className={styles.field}>
          <label>Last name</label>
          <input
            type="text"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            placeholder="Last name"
          />
        </div>

        <div className={styles.field}>
          <label>Email</label>
          <input
            type="email"
            value={form.email}
            disabled /* ← Email change nahi hoga! */
            className={styles.disabled}
          />
        </div>

        <div className={styles.field}>
          <label>Password</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>

        <div className={styles.field}>
          <label>Confirm Password</label>
          <input
            type="password"
            value={form.confirmPassword}
            onChange={(e) =>
              setForm({ ...form, confirmPassword: e.target.value })
            }
          />
        </div>

        {message && <p className={styles.message}>{message}</p>}

        <div className={styles.saveRow}>
          <button
            onClick={handleSave}
            className={styles.saveBtn}
            disabled={loading}
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
