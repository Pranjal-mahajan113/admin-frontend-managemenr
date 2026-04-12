import React, { useState, useEffect } from "react";
import API from "../../api/axios";
import styles from "./Employees.module.css";
import SearchImg from "../../assets/SearchImg.png";
import Loader from "../../components/Loader/Loader"
const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [editEmployee, setEditEmployee] = useState(null);
  const [loading, setLoading] = useState(false);

  // Form State
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    location: "",
    language: "",
  });

  // Fetch Employees
  const fetchEmployees = async (page = 1) => {
    try {
      setLoading(true);
      const res = await API.get(`/employees?page=${page}`);
      setEmployees(res.data.employees);
      setTotalPages(res.data.totalPages);
      setCurrentPage(res.data.currentPage);
    } catch (err) {
      console.log(err);
    }finally{
      setLoading(false)
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Get Initials
  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0)}${lastName?.charAt(0)}`.toUpperCase();
  };

  // Avatar Color
  const getColor = (name) => {
    const colors = [
      "#FF6B6B",
      "#4ECDC4",
      "#45B7D1",
      "#96CEB4",
      "#FFEAA7",
      "#DDA0DD",
    ];
    const index = name?.charCodeAt(0) % colors.length;
    return colors[index];
  };

  // Checkbox Select
  const handleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  // Select All
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(employees.map((emp) => emp._id));
    } else {
      setSelectedIds([]);
    }
  };

  // Delete Employee
  const handleDelete = async (id) => {
    try {
      await API.delete(`/employees/${id}`);
      fetchEmployees(currentPage);
      setMenuOpenId(null);
    } catch (err) {
      alert(err.response?.data?.message || "Cannot delete!");
    }
  };

  // Bulk Delete
  const handleBulkDelete = async () => {
    try {
      await API.delete("/employees/bulk", { data: { ids: selectedIds } });
      setSelectedIds([]);
      fetchEmployees(currentPage);
    } catch (err) {
      alert(err.response?.data?.message || "Cannot delete!");
    }
  };

  // Submit Form
  const handleSubmit = async () => {
    try {
      setLoading(true)
      if (editEmployee) {
        await API.put(`/employees/${editEmployee._id}`, form);
      } else {
        await API.post("/employees", form);
      }
      setShowModal(false);
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        location: "",
        language: "",
      });
      setEditEmployee(null);
      fetchEmployees(1);
    } catch (err) {
      alert(err.response?.data?.message || "Error!");
    }finally{
      setLoading(false)
    }
  };

  // Edit Click
  const handleEdit = (emp) => {
    setEditEmployee(emp);
    setForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      location: emp.location,
      language: emp.language,
    });
    setShowModal(true);
    setMenuOpenId(null);
  };

  // Search Filter
  const filtered = employees.filter((emp) =>
    `${emp.firstName} ${emp.lastName}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  // Pagination Numbers
  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    return pages;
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

      {/* Breadcrumb + Button */}
      <div className={styles.header}>
        <p className={styles.breadcrumb}>
          <span>Home</span> &gt; <span>Employees</span>
        </p>
        <div className={styles.headerRight}>
          {selectedIds.length > 0 && (
            <button className={styles.deleteBtn} onClick={handleBulkDelete}>
              Delete Selected ({selectedIds.length})
            </button>
          )}
          <button
            className={styles.addBtn}
            onClick={() => {
              setShowModal(true);
              setEditEmployee(null);
            }}
          >
            Add Employees
          </button>
        </div>
      </div>

      {/* Table */}
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  onChange={handleSelectAll}
                  checked={
                    selectedIds.length === employees.length &&
                    employees.length > 0
                  }
                />
              </th>
              <th>Name</th>
              <th>Employee ID</th>
              <th>Assigned Leads</th>
              <th>Closed Leads</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((emp) => (
              <tr key={emp._id}>
                {/* Checkbox */}
                <td>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(emp._id)}
                    onChange={() => handleSelect(emp._id)}
                  />
                </td>

                {/* Name + Avatar */}
                <td className={styles.nameCell}>
                  <div
                    className={styles.avatar}
                    style={{ backgroundColor: getColor(emp.firstName) }}
                  >
                    {getInitials(emp.firstName, emp.lastName)}
                  </div>
                  <div>
                    <p className={styles.empName}>
                      {emp.firstName} {emp.lastName}
                    </p>
                    <p className={styles.empEmail}>{emp.email}</p>
                  </div>
                </td>

                {/* Employee ID */}
                <td className={styles.empId}>
                  #{emp._id.slice(-10).toUpperCase()}
                </td>

                {/* Assigned Leads */}
                <td>{emp.assignedLeads ?? "-"}</td>

                {/* Closed Leads */}
                <td>{emp.closedLeads ?? "-"}</td>

                {/* Status */}
                <td>
                  <span
                    className={emp.isActive ? styles.active : styles.inactive}
                  >
                    <span className={styles.dot}></span>
                    {emp.isActive ? "Active" : "Inactive"}
                  </span>
                </td>

                {/* 3 Dot Menu */}
                <td className={styles.menuCell}>
                  <button
                    className={styles.menuBtn}
                    onClick={() =>
                      setMenuOpenId(menuOpenId === emp._id ? null : emp._id)
                    }
                  >
                    ⋮
                  </button>
                  {menuOpenId === emp._id && (
                    <div className={styles.dropdown}>
                      <button onClick={() => handleEdit(emp)}>Edit</button>
                      <button onClick={() => handleDelete(emp._id)}>
                        Delete
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {/* Pagination */}
<div className={styles.pagination}>

  {/* Left - Previous */}
  <button
    onClick={() => fetchEmployees(currentPage - 1)}
    disabled={currentPage === 1}
    className={styles.prevNextBtn}
  >
    ← Previous
  </button>

  {/* Center - Numbers */}
  <div className={styles.pageNumbers}>
    {getPageNumbers().map((num) => (
      <button
        key={num}
        onClick={() => fetchEmployees(num)}
        className={`${styles.pageBtn} ${currentPage === num ? styles.activePage : ""}`}
      >
        {num}
      </button>
    ))}
  </div>

  {/* Right - Next */}
  <button
    onClick={() => fetchEmployees(currentPage + 1)}
    disabled={currentPage === totalPages}
    className={styles.prevNextBtn}
  >
    Next →
  </button>

</div>
    

      {/* Modal */}
      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>{editEmployee ? "Edit Employee" : "Add New Employee"}</h3>

            <input
              placeholder="First Name"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            />
            <input
              placeholder="Last Name"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            />
            <input
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <input
              placeholder="Language"
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
            />

            <div className={styles.modalButtons}>
              <button onClick={() => setShowModal(false)}>Cancel</button>
              <button onClick={handleSubmit}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
