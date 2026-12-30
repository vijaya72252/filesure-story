
import React, { useState } from "react";

import {
  LayoutDashboard,
  Building2,
  ChartNoAxesCombined,
  ShieldAlert,
  FileText,
  TrendingUp,
  Activity
} from "lucide-react";

import companyData from "./data/companyFilings.json";
import { validateCompanyData } from "./utils/validation";

import Financials from "./pages/Financials";
import DataQuality from "./pages/DataQuality";
import CompanyStory from "./pages/CompanyStory";
import Filings from "./pages/Filings";
import "./App.css";

function App() {
  const [selectedPage, setSelectedPage] = useState("Overview");

  const report = validateCompanyData(companyData);

  const annualFinancials = report.annualFinancials || [];

  const latestFinancial =
    annualFinancials[annualFinancials.length - 1];

  const navigation = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Company Story", icon: Building2 },
    { label: "Financials", icon: ChartNoAxesCombined },
    { label: "Data Quality", icon: ShieldAlert },
    { label: "Filings", icon: FileText }
  ];

  const metrics = [
    {
      title: "Latest Revenue",
      value: latestFinancial
        ? `₹${latestFinancial.revenue} Cr`
        : "N/A",
      description: "Latest filed financial year",
      icon: TrendingUp
    },
    {
      title: "Latest Profit / Loss",
      value: latestFinancial
        ? `₹${latestFinancial.profit} Cr`
        : "N/A",
      description: "Latest filed financial year",
      icon: Activity
    },
    {
      title: "Total Filings",
      value: companyData.filings.length,
      description: "All original records",
      icon: FileText
    },
    {
      title: "Data Issues",
      value: report.summary?.totalIssues ?? report.issues?.length ?? 0,
      description: "Issues detected for review",
      icon: ShieldAlert
    }
  ];

  return (
    <div className="app-layout">

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">F</div>
          <span>FileSure</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                type="button"
                className={`nav-item ${
                  selectedPage === item.label ? "active" : ""
                }`}
                onClick={() => setSelectedPage(item.label)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="status-dot"></div>
          <span>Demo workspace</span>
        </div>

      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / </span>
            <strong>{selectedPage}</strong>
          </div>

          <div className="topbar-right">
            <span className="demo-badge">DEMO DATA</span>
          </div>
        </header>

        <div className="page-content">

          {selectedPage === "Overview" && (
            <>
              <section className="company-section">

                <div>
                  <span className="section-tag">COMPANY PROFILE</span>

                  <h1>{companyData.company.name}</h1>

                  <p>{companyData.company.description}</p>

                  <div className="company-details">
                    <span>
                      <Building2 size={15} />
                      {companyData.company.headquarters}
                    </span>

                    <span>
                      CIN: {companyData.company.cin}
                    </span>
                  </div>
                </div>

                <div className="company-symbol">
                  <Building2 size={38} />
                </div>

              </section>

              <section className="metrics-grid">
                {metrics.map((metric) => {
                  const Icon = metric.icon;

                  return (
                    <div className="metric-card" key={metric.title}>
                      <div className="metric-top">
                        <span>{metric.title}</span>
                        <Icon size={19} />
                      </div>

                      <h2>{metric.value}</h2>

                      <p>{metric.description}</p>
                    </div>
                  );
                })}
              </section>

              <section className="content-grid">

                <div className="panel story-panel">
                  <h2>Company at a glance</h2>

                  <p>
                    Aarohan Precision Components started its journey
                    in 2019 and developed its manufacturing business
                    over the following financial years.
                  </p>

                  <div className="story-stat">
                    <span>Industry</span>
                    <strong>{companyData.company.industry}</strong>
                  </div>

                  <div className="story-stat">
                    <span>Incorporated</span>
                    <strong>
                      {companyData.company.incorporationDate}
                    </strong>
                  </div>

                  <div className="story-stat">
                    <span>Financial records</span>
                    <strong>
                      {annualFinancials.length} verified annual records
                    </strong>
                  </div>
                </div>

                <div className="panel insight-panel">
                  <h2>Business insight</h2>

                  <div className="insight-icon">
                    <TrendingUp size={20} />
                  </div>

                  <h3>Growth and recovery</h3>

                  <p>
                    The company experienced a loss in FY 2023-24.
                    Its reported revenue and profit improved in the
                    following financial years.
                  </p>
                </div>

              </section>
            </>
          )}

          {selectedPage === "Financials" && <Financials />}

          {selectedPage === "Data Quality" && <DataQuality />}

          {selectedPage === "Company Story" && <CompanyStory />}

          {selectedPage === "Filings" && <Filings />}

        </div>

        <footer className="app-footer">
          FileSure · Illustrative company data · Not an official MCA record
        </footer>

      </main>

    </div>
  );
}

export default App;
