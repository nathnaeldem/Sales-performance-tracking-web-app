import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ENDPOINT } from '../api/auth';
import { FaBox, FaMoneyBillWave, FaUsers, FaChartLine, FaShoppingCart, FaExchangeAlt, FaTruck, FaExclamationTriangle } from 'react-icons/fa';
import { Bar, Line, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import './Dashboard.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState('today');

  // Fetch dashboard stats (fetch once on mount)
  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${ENDPOINT}?action=get_dashboard_stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success) {
        const transformedData = {
          ...response.data.stats,
          total_products: response.data.stats.totalProducts || 0,
          today_sales: response.data.stats.todaySales || 0,
          week_sales: response.data.stats.weekSales || 0,
          month_sales: response.data.stats.monthSales || 0,
          total_customers: response.data.stats.activeUsers || 0,
          low_stock_items: response.data.stats.lowStockItems || 0,
          recent_activities: response.data.stats.recentActivities || [],
          charts: {
            daily: response.data.charts.daily || { labels: [], data: [] },
            weekly: response.data.charts.weekly || { labels: [], data: [] },
            monthly: response.data.charts.monthly || { labels: [], data: [] }
          },
          // For backward compatibility
          total_sales: response.data.stats.monthSales || 0,
          sales_over_time: response.data.charts.daily || { labels: [], data: [] },
          payment_methods: {}
        };
        setStats(transformedData);
      } else {
        throw new Error(response.data.message || 'Failed to load dashboard data');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, [timeRange]);

  // Calculate total sales based on time range
  const totalSales = useMemo(() => {
    if (!stats) return 0;
    switch (timeRange) {
      case 'today': return stats.today_sales;
      case 'week': return stats.week_sales;
      case 'month': return stats.month_sales;
      default: return 0;
    }
  }, [stats, timeRange]);

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 2
    }).format(amount || 0);
  };

  // Get chart data based on selected time range
  const getChartData = () => {
    let chartData = {
      labels: [],
      data: []
    };

    if (!stats) return chartData;

    switch (timeRange) {
      case 'today':
        chartData = {
          labels: stats?.charts?.daily?.labels || [],
          data: stats?.charts?.daily?.data || []
        };
        break;
      case 'week':
        chartData = {
          labels: stats?.charts?.weekly?.labels || [],
          data: stats?.charts?.weekly?.data || []
        };
        break;
      case 'month':
        chartData = {
          labels: stats?.charts?.monthly?.labels || [],
          data: stats?.charts?.monthly?.data || []
        };
        break;
      default:
        chartData = {
          labels: stats?.sales_over_time?.labels || [],
          data: stats?.sales_over_time?.data || []
        };
    }

    return chartData;
  };

  // Prepare chart data
  const chartData = getChartData();
  const salesChartData = {
    labels: chartData.labels,
    datasets: [
      {
        label: `Sales (${timeRange === 'today' ? 'Today' : timeRange === 'week' ? 'This Week' : 'This Month'})`,
        data: chartData.data,
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: 'rgba(54, 162, 235, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(54, 162, 235, 1)'
      }
    ]
  };

  // Chart options
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += new Intl.NumberFormat('en-ET', {
                style: 'currency',
                currency: 'ETB'
              }).format(context.parsed.y);
            }
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return new Intl.NumberFormat('en-ET', {
              style: 'currency',
              currency: 'ETB',
              maximumFractionDigits: 0
            }).format(value);
          }
        }
      }
    }
  };

  const paymentMethodData = {
    labels: stats?.payment_methods ? Object.keys(stats.payment_methods) : [],
    datasets: [
      {
        data: stats?.payment_methods ? Object.values(stats.payment_methods) : [],
        backgroundColor: [
          'rgba(75, 192, 192, 0.6)',
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(153, 102, 255, 0.6)'
        ],
        borderColor: [
          'rgba(75, 192, 192, 1)',
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(153, 102, 255, 1)'
        ],
        borderWidth: 1
      }
    ]
  };

  // Stats cards data
  const statCards = [
    {
      title: 'Total Products',
      value: stats?.total_products || 0,
      icon: <FaBox className="stat-icon" />,
      color: '#4e73df',
      trend: stats?.product_trend || 0
    },
    {
      title: 'Total Sales',
      value: formatCurrency(totalSales),
      icon: <FaMoneyBillWave className="stat-icon" />,
      color: '#1cc88a',
      trend: stats?.sales_trend || 0
    },
    {
      title: 'Total Customers',
      value: stats?.total_customers || 0,
      icon: <FaUsers className="stat-icon" />,
      color: '#36b9cc',
      trend: stats?.customer_trend || 0
    },
    {
      title: 'Pending Orders',
      value: stats?.pending_orders || 0,
      icon: <FaShoppingCart className="stat-icon" />,
      color: '#f6c23e',
      trend: stats?.pending_trend || 0
    },
    {
      title: 'Low Stock Items',
      value: stats?.low_stock_items || 0,
      icon: <FaExclamationTriangle className="stat-icon" />,
      color: '#e74a3b',
      trend: 0
    },
    {
      title: 'Total Transactions',
      value: stats?.total_transactions || 0,
      icon: <FaExchangeAlt className="stat-icon" />,
      color: '#6f42c1',
      trend: stats?.transaction_trend || 0
    }
  ];

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading dashboard data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <div className="error-icon">⚠️</div>
        <h3>Error Loading Dashboard</h3>
        <p>{error}</p>
        <button onClick={fetchDashboardStats} className="retry-btn">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="time-range-selector">
          <button 
            className={`time-btn ${timeRange === 'today' ? 'active' : ''}`}
            onClick={() => setTimeRange('today')}
          >
            Today
          </button>
          <button 
            className={`time-btn ${timeRange === 'week' ? 'active' : ''}`}
            onClick={() => setTimeRange('week')}
          >
            This Week
          </button>
          <button 
            className={`time-btn ${timeRange === 'month' ? 'active' : ''}`}
            onClick={() => setTimeRange('month')}
          >
            This Month
          </button>
        </div>
      </div>

      <div className="welcome-banner">
        <div className="welcome-content">
          <h2>Welcome back, {user?.username || 'User'}! 👋</h2>
          <p>Here's what's happening with your store today.</p>
        </div>
        <div className="quick-actions">
          <button 
            className="action-btn"
            onClick={() => navigate('/sales')}
          >
            <FaShoppingCart /> New Sale
          </button>
          <button 
            className="action-btn"
            onClick={() => navigate('/product-order')}
          >
            <FaTruck /> Add Inventory
          </button>
        </div>
      </div>

      <div className="stats-grid">
        {statCards.map((stat, index) => (
          <div key={index} className="stat-card" style={{ borderLeft: `4px solid ${stat.color}` }}>
            <div className="stat-icon-container" style={{ backgroundColor: `${stat.color}20` }}>
              {stat.icon}
            </div>
            <div className="stat-content">
              <p className="stat-title">{stat.title}</p>
              <h3 className="stat-value">{stat.value}</h3>
              <div className={`stat-trend ${stat.trend >= 0 ? 'positive' : 'negative'}`}>
                {stat.trend >= 0 ? '↑' : '↓'} {Math.abs(stat.trend)}%
                <span>vs last period</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="charts-row">
        <div className="chart-container" style={{ height: '400px' }}>
          <h3>Sales Performance</h3>
          <Line data={salesChartData} options={chartOptions} />
        </div>

        <div className="chart-container" style={{ height: '400px' }}>
          <h3>Payment Methods</h3>
          <div className="chart-wrapper">
            <Pie 
              data={paymentMethodData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom'
                  },
                  tooltip: {
                    callbacks: {
                      label: (context) => {
                        const label = context.label || '';
                        const value = context.raw || 0;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = Math.round((value / total) * 100);
                        return `${label}: ${formatCurrency(value)} (${percentage}%)`;
                      }
                    }
                  }
                }
              }}
            />
          </div>
        </div>
      </div>

      <div className="recent-activity">
        <h3>Recent Activity</h3>
        <div className="activity-list">
          {stats?.recent_activities?.length > 0 ? (
            stats.recent_activities.map((activity, index) => (
              <div key={index} className="activity-item">
                <div className="activity-icon">
                  {activity.type === 'sale' ? '💰' : 
                   activity.type === 'purchase' ? '🛒' : '📝'}
                </div>
                <div className="activity-details">
                  <p className="activity-description">{activity.description}</p>
                  <p className="activity-time">{activity.time}</p>
                </div>
                <div className="activity-amount">
                  {activity.amount && formatCurrency(activity.amount)}
                </div>
              </div>
            ))
          ) : (
            <p className="no-activity">No recent activities found</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
