
import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from "recharts";

import {
  TrendingUp,
  Wallet,
  Percent,
  ChartNoAxesCombined
} from "lucide-react";

import companyData from "../data/companyFilings.json";
import { validateCompanyData } from "../utils/validation";
import "./Financials.css";

export default function Financials() {
  const report = useMemo(
    () => validateCompanyData(companyData),
    []
  );

  const [selectedYear, setSelectedYear] = useState("ALL");

  const financialData = report.annualFinancials || [];

  const filteredData =
    selectedYear === "ALL"
      ? financialData
      : financialData.filter(
          (item) => item.financialYear === selectedYear
        );

  const latest = financialData[financialData.length - 1];
  const previous = financialData[financialData.length - 2];

  const growth =
    latest && previous && previous.revenue !== 0
      ? ((latest.revenue - previous.revenue) / previous.revenue) * 100
      : null;

  const margin =
    latest && latest.revenue > 0
      ? (latest.profit / latest.revenue) * 100
      : null;

  const formatCrores = (value) =>
    value === null || value === undefined
      ? "N/A"
      : `₹${value.toFixed(2)} Cr`;

  const formatPercent = (value) =>
    value === null ? "N/A" : `${value.toFixed(2)}%`;

  return (
    <div className="financial-page">

      <div className="financial-heading">
        <div>
          <span className="eyebrow">COMPANY PERFORMANCE</span>
          <h1>Financial Analytics</h1>
          <p>
            Understand the company's revenue, profit and financial growth
            year by year.
          </p>
        </div>

        <div className="year-filter">
          <label htmlFor="yearFilter">Financial Year</label>
          <select
            id="yearFilter"
            value={selectedYear}
            onChange={(event) => setSelectedYear(event.target.value)}
          >
            <option value="ALL">All Years</option>
            {financialData.map((item) => (
              <option
                key={item.financialYear}
                value={item.financialYear}
              >
                FY {item.financialYear}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="financial-summary">

        <div className="financial-card">
          <div className="financial-card-top">
            <span>Latest Revenue</span>
            <Wallet size={20} />
          </div>
          <h2>{latest ? formatCrores(latest.revenue) : "N/A"}</h2>
          <p>FY {latest?.financialYear || "Not available"}</p>
        </div>

        <div className="financial-card">
          <div className="financial-card-top">
            <span>Latest Profit / Loss</span>
            <TrendingUp size={20} />
          </div>
          <h2>{latest ? formatCrores(latest.profit) : "N/A"}</h2>
          <p>Latest reported financial year</p>
        </div>

        <div className="financial-card">
          <div className="financial-card-top">
            <span>Revenue Growth</span>
            <ChartNoAxesCombined size={20} />
          </div>
          <h2>{formatPercent(growth)}</h2>
          <p>Compared with previous year</p>
        </div>

        <div className="financial-card">
          <div className="financial-card-top">
            <span>Profit Margin</span>
            <Percent size={20} />
          </div>
          <h2>{formatPercent(margin)}</h2>
          <p>Latest profit as % of revenue</p>
        </div>

      </div>

      {financialData.length === 0 ? (
        <div className="financial-empty">
          <h2>No verified financial data available</h2>
          <p>
            Financial charts will appear when valid annual financial
            records are available.
          </p>
        </div>
      ) : (
        <>
          <div className="chart-panel">
            <div className="chart-heading">
              <div>
                <h2>Revenue Growth</h2>
                <p>Annual revenue in INR Crores</p>
              </div>
            </div>

            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip
                    formatter={(value) => [
                      `₹${Number(value).toFixed(2)} Cr`,
                      "Revenue"
                    ]}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#2563eb"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-panel">
            <div className="chart-heading">
              <div>
                <h2>Profit and Loss Analysis</h2>
                <p>Positive values indicate profit; negative values indicate loss.</p>
              </div>
            </div>

            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip
                    formatter={(value) => [
                      `₹${Number(value).toFixed(2)} Cr`,
                      "Profit / Loss"
                    ]}
                  />
                  <Legend />
                  <ReferenceLine y={0} stroke="#333" />
                  <Bar
                    dataKey="profit"
                    name="Profit / Loss"
                    fill="#16a34a"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      <div className="financial-note">
        <strong>Data transparency</strong>
        <p>
          Charts use valid, filed AOC-4 annual financial records only.
          Duplicate, draft and unverified supplementary records are
          excluded from these calculations.
        </p>
      </div>

    </div>
  );
}
