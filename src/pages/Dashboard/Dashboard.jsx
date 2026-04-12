import React, { useState, useEffect } from "react";
import API from "../../api/axios";
import styles from "./Dashboard.module.css";
import SearchImg from "../../assets/SearchImg.png";
import Loader from "../../components/Loader/Loader"
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

// Card Images
import unassignedImg from "../../assets/UnassignLead.png";
import assignedImg from "../../assets/AssignLeads.png";
import activeImg from "../../assets/Activesales.png";
import salesImg from "../../assets/ConversionRate.png";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    unassignedLeads: 0,
    assignedThisWeek: 0,
    activeSalespeople: 0,
    conversionRate: 0,
  });
  const [graphData, setGraphData] = useState([]);
  const [activities, setActivities] = useState([]);
  const [activeEmployees, setActiveEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      setLoading(true)
      const [statsRes, graphRes, activityRes, employeesRes] = await Promise.all(
        [
          API.get("/dashboard/stats"),
          API.get("/dashboard/graph"),
          API.get("/dashboard/activity"),
          API.get("/dashboard/active-employees"),
        ],
      );
      setStats(statsRes.data);
      setGraphData(graphRes.data);
      setActivities(activityRes.data);
      setActiveEmployees(employeesRes.data);
    } catch (err) {
      console.log(err);
    }finally{
      setLoading(false);
    }
  };

  // Chart Data
  const chartData = {
    labels: graphData.map((d) => {
      const date = new Date(d.date);
      return date.toLocaleDateString("en-US", { weekday: "short" });
    }),
    datasets: [
      {
        label: "Conversion Rate %",
        data: graphData.map((d) => d.conversionRate),
        backgroundColor: "#4361ee",
        borderRadius: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: (val) => val + "%",
        },
      },
    },
  };

  // Search Filter
  const filteredEmployees = activeEmployees.filter((emp) =>
    `${emp.firstName} ${emp.lastName}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  // Time ago
  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    return `${Math.floor(seconds / 86400)} days ago`;
  };

  // Initials
  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0)}${lastName?.charAt(0)}`.toUpperCase();
  };

  const getColor = (name) => {
    const colors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#DDA0DD"];
    return colors[name?.charCodeAt(0) % colors.length];
  };
  if(loading) return<Loader/>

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

      {/* Content */}
      <div className={styles.content}>
        {/* Breadcrumb */}
        <p className={styles.breadcrumb}>Home &gt; Dashboard</p>

        {/* 4 Cards - Grid */}
        <div className={styles.cardsGrid}>
          <div className={styles.card}>
            <img
              src={unassignedImg}
              alt="unassigned"
              className={styles.cardImg}
            />
            <div>
              <p className={styles.cardLabel}>Unassigned Leads</p>
              <p className={styles.cardValue}>{stats.unassignedLeads}</p>
            </div>
          </div>

          <div className={styles.card}>
            <img src={assignedImg} alt="assigned" className={styles.cardImg} />
            <div>
              <p className={styles.cardLabel}>Assigned This Week</p>
              <p className={styles.cardValue}>{stats.assignedThisWeek}</p>
            </div>
          </div>

          <div className={styles.card}>
            <img src={activeImg} alt="active" className={styles.cardImg} />
            <div>
              <p className={styles.cardLabel}>Active Salespeople</p>
              <p className={styles.cardValue}>{stats.activeSalespeople}</p>
            </div>
          </div>

          <div className={styles.card}>
            <img src={salesImg} alt="sales" className={styles.cardImg} />
            <div>
              <p className={styles.cardLabel}>Conversion Rate</p>
              <p className={styles.cardValue}>{stats.conversionRate}%</p>
            </div>
          </div>
        </div>

        {/* Graph + Activity */}
        <div className={styles.middleRow}>
          {/* Graph */}
          <div className={styles.graphBox}>
            <h3 className={styles.boxTitle}>Sale Analytics</h3>
            <div className={styles.chartWrapper}>
              <Bar
                data={chartData}
                options={{
                  ...chartOptions,
                  maintainAspectRatio: false,
                }}
              />
            </div>
          </div>

          {/* Activity Feed */}
          <div className={styles.activityBox}>
            <h3 className={styles.boxTitle}>Recent Activity Feed</h3>
            <div className={styles.activityList}>
              {activities.map((act) => (
                <div key={act._id} className={styles.activityItem}>
                  <p className={styles.activityMsg}>• {act.message}</p>
                  <p className={styles.activityTime}>
                    {timeAgo(act.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Active Employees */}
        <div className={styles.employeeBox}>
          <table className={styles.empTable}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Employee ID</th>
                <th>Assigned Leads</th>
                <th>Closed Leads</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((emp) => (
                <tr key={emp._id}>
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
                  <td className={styles.empId}>
                    #{emp._id.slice(-10).toUpperCase()}
                  </td>
                  <td>{emp.assignedLeads}</td>
                  <td>{emp.closedLeads}</td>
                  <td>
                    <span className={styles.activeStatus}>
                      <span className={styles.dot}></span>
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
