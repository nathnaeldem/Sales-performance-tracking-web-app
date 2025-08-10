import React, { useEffect, useState } from 'react';
import { getAnalyticsReport } from '../api/analytics';
import { toast } from 'react-toastify';
import SummaryCard from '../components/SummaryCard';
import DetailSection from '../components/DetailSection';
import { Line, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from 'chart.js';
import './reports.css';

ChartJS.register(LineElement, ArcElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);

const Reports = () => {
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getAnalyticsReport(startDate, endDate);
      if (res.data.success) {
        setData(res.data);
      } else {
        throw new Error(res.data.message || 'Failed');
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Fetch failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const summary = data?.summary || {};

  const lineChartData = data?.daily_summary
    ? {
        labels: data.daily_summary.map((d) => new Date(d.date).getDate()),
        datasets: [
          {
            label: 'Sales',
            data: data.daily_summary.map((d) => Number(d.sales)),
            borderColor: '#2563eb',
            backgroundColor: 'rgba(37,99,235,0.1)',
            tension: 0.4,
          },
        ],
      }
    : null;

  const pieData = summary.category_sales
    ? {
        labels: Object.keys(summary.category_sales),
        datasets: [
          {
            data: Object.values(summary.category_sales),
            backgroundColor: [
              '#4f46e5',
              '#16a34a',
              '#dc2626',
              '#ca8a04',
              '#0e7490',
              '#7c3aed',
            ],
          },
        ],
      }
    : null;

  return (
    <div className="reports-page">
      <div className="page-header">
        <h2>Analytics & Reports</h2>
        <div className="date-range">
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <span>–</span>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          <button onClick={fetchData} disabled={loading}>
            {loading ? 'Loading...' : 'Apply'}
          </button>
        </div>
      </div>

      {loading && <p>Loading report…</p>}

      {data && (
        <>
          <div className="summary-grid">
            <SummaryCard title="Total Sales" value={summary.total_sales?.toFixed(2)} color="#2563eb" />
            <SummaryCard title="Total Profit" value={summary.total_profit?.toFixed(2)} color="#16a34a" />
            <SummaryCard title="Expenses" value={summary.total_expenses?.toFixed(2)} color="#dc2626" />
            <SummaryCard title="Net Income" value={summary.net_income?.toFixed(2)} color="#0e7490" />
          </div>

          {lineChartData && (
            <div className="chart-box">
              <h4>Daily Sales</h4>
              <Line data={lineChartData} />
            </div>
          )}

          {pieData && (
            <div className="chart-box">
              <h4>Sales by Category</h4>
              <div className="pie-wrapper"><Pie data={pieData} /></div>
            </div>
          )}
          {/* Detailed Tables */}
          {data.sales && (
            <DetailSection
              title="Sales Transactions"
              columns={["Product", "Qty", "Total", "Date"]}
              rows={data.sales}
              renderRow={(row, idx) => (
                <tr key={idx}>
                  <td>{row.product_name}</td>
                  <td>{row.quantity}</td>
                  <td>{(row.quantity * row.unit_price).toFixed(2)}</td>
                  <td>{row.date}</td>
                </tr>
              )}
            />
          )}
          {data.expenses && (
            <DetailSection
              title="Expenses"
              columns={["Reason", "Amount", "Date"]}
              rows={data.expenses}
              renderRow={(row, idx) => (
                <tr key={idx}>
                  <td>{row.reason}</td>
                  <td>{row.amount}</td>
                  <td>{row.date}</td>
                </tr>
              )}
            />
          )}
          {data.deposits && (
            <DetailSection
              title="Deposits"
              columns={["Bank", "Amount", "Date"]}
              rows={data.deposits}
              renderRow={(row, idx) => (
                <tr key={idx}>
                  <td>{row.bank_name}</td>
                  <td>{row.amount}</td>
                  <td>{row.date}</td>
                </tr>
              )}
            />
          )}
          {data.payment_records && (
            <DetailSection
              title="Payment Records"
              columns={["Customer", "Amount", "Method", "Date"]}
              rows={data.payment_records}
              renderRow={(row, idx) => (
                <tr key={idx}>
                  <td>{row.customer}</td>
                  <td>{row.amount}</td>
                  <td>{row.payment_method}</td>
                  <td>{row.date}</td>
                </tr>
              )}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Reports;
