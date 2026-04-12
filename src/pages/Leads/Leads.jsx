import React, { useState, useEffect } from "react";
import API from "../../api/axios";
import styles from "./Leads.module.css";
import SearchImg from "../../assets/SearchImg.png";
import UploadImg from "../../assets/upload.png";
import Loader from "../../components/Loader/Loader";

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [showManualModal, setShowManualModal] = useState(false);
  const [showCSVModal, setShowCSVModal] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    source: "",
    leadDate: "",
    location: "",
    language: "",
  });

  // Fetch Leads
  const fetchLeads = async (page = 1) => {
    try {
      setLoading(true)
      const res = await API.get(`/leads?page=${page}`);
      setLeads(res.data.leads);
      setTotalPages(res.data.totalPages);
      setCurrentPage(res.data.currentPage);
    } catch (err) {
      console.log(err);
    }finally{
      setLoading(false)
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // Manual Lead Submit
  const handleManualSubmit = async () => {
    try {
      setLoading(true);
      await API.post("/leads/manual", form);
      setShowManualModal(false);
      setForm({
        name: "",
        email: "",
        source: "",
        leadDate: "",
        location: "",
        language: "",
      });
      fetchLeads(1);
    } catch (err) {
      alert(err.response?.data?.message || "Error!");
    }
    finally{
      setLoading(false)
    }
  };

  // CSV Upload
  const handleCSVSubmit = async () => {
    setLoading(true);
    try {
      await API.post("/leads/csv", csvText, {
        headers: { "Content-Type": "text/plain" },
      });
      setShowCSVModal(false);
      setCsvText("");
      fetchLeads(1);
    } catch (err) {
      alert(err.response?.data?.message || "Error!");
    }
    finally{
      setLoading(false)
    }
  };

  // File Drop
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setCsvText(e.target.result);
      reader.readAsText(file);
    }
  };

  // File Browse
  const handleFileBrowse = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setCsvText(e.target.result);
      reader.readAsText(file);
    }
  };

  // Search Filter
  const filtered = leads.filter(
    (lead) =>
      lead.name?.toLowerCase().includes(search.toLowerCase()) ||
      lead.email?.toLowerCase().includes(search.toLowerCase()),
  );

  // Pagination
  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) pages.push(i);
    return pages;
  };

  // Format Date
  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-GB");
  };

if (loading) return <Loader />;
  return (
    <div className={styles.container}>
      {/* Search Bar */}
      <div className={styles.searchBar}>
        <div className={styles.searchBox}>
          <img src={SearchImg} alt="search" className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search here..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>
      </div>

      {/* Header */}
      <div className={styles.header}>
        <p className={styles.breadcrumb}>Home &gt; Leads</p>
        <div className={styles.headerRight}>
          <button
            className={styles.addBtn}
            onClick={() => setShowManualModal(true)}
          >
            Add Manually
          </button>
          <button
            className={styles.addBtn}
            onClick={() => setShowCSVModal(true)}
          >
            Add CSV
          </button>
        </div>
      </div>

      {/* Table */}
      <div className={styles.tableContainer}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>No.</th>
                <th>Name</th>
                <th>Email</th>
                <th>Source</th>
                <th>Date</th>
                <th>Location</th>
                <th>Language</th>
                <th>Assigned To</th>
                <th>Status</th>
                <th>Type</th>
                <th>Scheduled Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((lead, index) => (
                <tr key={lead._id}>
                  <td>{(currentPage - 1) * 8 + index + 1}</td>
                  <td>{lead.name}</td>
                  <td>{lead.email}</td>
                  <td>{lead.source || "-"}</td>
                  <td>{formatDate(lead.leadDate)}</td>
                  <td>{lead.location || "-"}</td>
                  <td>{lead.language}</td>
                  <td>
                    {lead.assignedTo
                      ? `${lead.assignedTo.firstName} ${lead.assignedTo.lastName}`
                      : "Unassigned"}
                  </td>
                  <td>
                    <span
                      className={
                        lead.status === "ongoing"
                          ? styles.ongoing
                          : styles.closed
                      }
                    >
                      {lead.status}
                    </span>
                  </td>
                  <td>{lead.type || "-"}</td>
                  <td>{formatDate(lead.scheduledDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className={styles.pagination}>
        <button
          onClick={() => fetchLeads(currentPage - 1)}
          disabled={currentPage === 1}
          className={styles.prevNextBtn}
        >
          ← Previous
        </button>
        <div className={styles.pageNumbers}>
          {getPageNumbers().map((num) => (
            <button
              key={num}
              onClick={() => fetchLeads(num)}
              className={`${styles.pageBtn} ${currentPage === num ? styles.activePage : ""}`}
            >
              {num}
            </button>
          ))}
        </div>
        <button
          onClick={() => fetchLeads(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={styles.prevNextBtn}
        >
          Next →
        </button>
      </div>

      {/* Manual Modal */}
      {showManualModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>Add New Lead</h3>
              <button onClick={() => setShowManualModal(false)}>✕</button>
            </div>

            <input
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              placeholder="Source"
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
            />
            <input
              type="date"
              value={form.leadDate}
              onChange={(e) => setForm({ ...form, leadDate: e.target.value })}
            />
            <input
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <input
              placeholder="Preferred Language"
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
            />

            <div className={styles.modalButtons}>
              <button onClick={() => setShowManualModal(false)}>Cancel</button>
              <button onClick={handleManualSubmit}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* CSV Modal */}
      {showCSVModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.csvModal}>
            <div className={styles.modalHeader}>
              <div>
                <h3>CSV Upload</h3>
                <p>Add your documents here</p>
              </div>
              <button onClick={() => setShowCSVModal(false)}>✕</button>
            </div>

            {/* Drag & Drop */}
            <div
              className={`${styles.dropZone} ${dragOver ? styles.dragOver : ""}`}
              onDrop={handleDrop}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
            >
              <img src={UploadImg} alt="upload" className={styles.uploadIcon} />
              <p>Drag your file(s) to start uploading</p>
              <p className={styles.orText}>OR</p>
              <label className={styles.browseBtn}>
                Browse files
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileBrowse}
                  style={{ display: "none" }}
                />
              </label>
            </div>

            {csvText && <p className={styles.fileLoaded}>✅ File loaded!</p>}

            <div className={styles.modalButtons}>
              <button onClick={() => setShowCSVModal(false)}>Cancel</button>
              <button onClick={handleCSVSubmit}>Next →</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leads;
