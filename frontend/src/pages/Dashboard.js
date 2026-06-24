import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import Layout from '../components/Layout';
import StatsCard from '../components/StatsCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { dashboardAPI } from '../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await dashboardAPI.getStats();
      setStats(response.data);
    } catch (err) {
      setError('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Layout><LoadingSpinner fullPage /></Layout>;
  if (error) return <Layout><div className="alert alert-danger">{error}</div></Layout>;

  const dailyLabels = stats.daily_chart.map((d) => d.attendance_date);
  const dailyData = stats.daily_chart.map((d) => d.present_count);

  const dailyChartData = {
    labels: dailyLabels,
    datasets: [{
      label: 'Present Students',
      data: dailyData,
      backgroundColor: 'rgba(26, 35, 126, 0.7)',
      borderColor: 'rgba(26, 35, 126, 1)',
      borderWidth: 1,
    }],
  };

  const monthlyLabels = stats.monthly_chart.map((m) => m.month);
  const monthlyData = stats.monthly_chart.map((m) => m.total_attendance);

  const monthlyChartData = {
    labels: monthlyLabels,
    datasets: [{
      label: 'Total Attendance Records',
      data: monthlyData,
      borderColor: 'rgba(46, 125, 50, 1)',
      backgroundColor: 'rgba(46, 125, 50, 0.2)',
      tension: 0.3,
      fill: true,
    }],
  };

  const doughnutData = {
    labels: ['Present', 'Absent'],
    datasets: [{
      data: [stats.present_today, stats.absent_today],
      backgroundColor: ['#2e7d32', '#c62828'],
      borderWidth: 0,
    }],
  };

  return (
    <Layout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Dashboard</h2>
          <p className="text-muted mb-0">Overview for {stats.date}</p>
        </div>
        <button className="btn btn-outline-primary btn-sm" onClick={loadStats}>
          Refresh
        </button>
      </div>

      <div className="row">
        <StatsCard title="Total Students" value={stats.total_students} icon="👥" color="primary" />
        <StatsCard title="Present Today" value={stats.present_today} icon="✅" color="success" />
        <StatsCard title="Absent Today" value={stats.absent_today} icon="❌" color="danger" />
        <StatsCard
          title="Attendance %"
          value={`${stats.attendance_percentage}%`}
          icon="📊"
          color="info"
          subtitle={`${stats.unknown_persons_count} unknown detected`}
        />
      </div>

      <div className="row mt-2">
        <div className="col-lg-4 mb-4">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-white">
              <h5 className="mb-0">Today&apos;s Attendance</h5>
            </div>
            <div className="card-body d-flex justify-content-center">
              <div style={{ maxWidth: 250 }}>
                <Doughnut data={doughnutData} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-8 mb-4">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-white">
              <h5 className="mb-0">Daily Attendance (Last 7 Days)</h5>
            </div>
            <div className="card-body">
              <Bar data={dailyChartData} options={{ responsive: true, maintainAspectRatio: true }} />
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-12">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white">
              <h5 className="mb-0">Monthly Attendance Trend</h5>
            </div>
            <div className="card-body">
              <Line data={monthlyChartData} options={{ responsive: true }} />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Dashboard;
