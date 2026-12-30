
import { useState } from "react";
import companyData from "../data/companyFilings.json";
import "./CompanyStory.css";

function CompanyStory() {
  const company = companyData.company;

  // Remove duplicate filing IDs from the timeline.
  const milestones = companyData.filings
    .filter(
      (filing, index, array) =>
        array.findIndex(
          (item) => item.filingId === filing.filingId
        ) === index
    )
    .filter((filing) => /^FIL-00[1-7]$/.test(filing.filingId))
    .sort(
      (a, b) =>
        new Date(a.filingDate) - new Date(b.filingDate)
    );

  const [selectedIndex, setSelectedIndex] = useState(0);

  const selected = milestones[selectedIndex];

  const formatDate = (date) => {
    const parsed = new Date(date + "T00:00:00");

    if (Number.isNaN(parsed.getTime())) {
      return "Date requires verification";
    }

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatAmount = (amount) => {
    if (typeof amount !== "number") return "Not available";
    return `₹${amount.toFixed(2)} Cr`;
  };

  return (
    <div className="story-page">
      {/* Page heading */}
      <div className="story-heading">
        <div>
          <span className="story-eyebrow">COMPANY PROFILE</span>
          <h1>Company Story</h1>
          <p>
            Discover the company's journey, growth and
            important milestones.
          </p>
        </div>

        <span className="story-badge">
          <span className="story-dot"></span>
          Fictional Company
        </span>
      </div>

      {/* Company overview */}
      <section className="story-company-card">
        <div className="story-company-icon">A</div>

        <div className="story-company-info">
          <h2>{company.name}</h2>
          <p>{company.description}</p>

          <div className="story-company-meta">
            <span>Industry: {company.industry}</span>
            <span>Location: {company.headquarters}</span>
            <span>CIN: {company.cin}</span>
          </div>
        </div>
      </section>

      {/* Company statistics */}
      <section className="story-stats">
        <div className="story-stat-card">
          <span>Incorporation Date</span>
          <h3>{formatDate(company.incorporationDate)}</h3>
          <small>Company established</small>
        </div>

        <div className="story-stat-card">
          <span>Reporting Periods</span>
          <h3>{milestones.length}</h3>
          <small>Unique timeline records</small>
        </div>

        <div className="story-stat-card">
          <span>Industry</span>
          <h3>{company.industry}</h3>
          <small>Business sector</small>
        </div>
      </section>

      {/* Timeline section */}
      <section className="story-timeline-section">
        <div className="story-section-heading">
          <div>
            <span className="story-eyebrow">OUR HISTORY</span>
            <h2>Company Journey</h2>
            <p>
              Explore important events recorded in company filings.
            </p>
          </div>
        </div>

        {/* Timeline navigation */}
        <div className="story-timeline">
          {milestones.map((filing, index) => (
            <button
              key={filing.filingId}
              className={`story-timeline-item ${
                selectedIndex === index ? "active" : ""
              }`}
              onClick={() => setSelectedIndex(index)}
            >
              <span className="story-timeline-circle">
                {index + 1}
              </span>

              <span className="story-timeline-year">
                {filing.financialYear}
              </span>

              <span className="story-timeline-label">
                {filing.filingId}
              </span>
            </button>
          ))}
        </div>

        {/* Selected milestone details */}
        {selected && (
          <div className="story-milestone-card">
            <div className="story-milestone-top">
              <div>
                <span className="story-eyebrow">
                  SELECTED MILESTONE
                </span>
                <h2>{selected.financialYear}</h2>
              </div>

              <span className="story-file-status">
                {selected.status}
              </span>
            </div>

            <h3>{selected.event}</h3>

            <div className="story-detail-grid">
              <div>
                <span>Filing ID</span>
                <strong>{selected.filingId}</strong>
              </div>

              <div>
                <span>Form Type</span>
                <strong>{selected.formType}</strong>
              </div>

              <div>
                <span>Filing Date</span>
                <strong>{formatDate(selected.filingDate)}</strong>
              </div>

              <div>
                <span>SRN</span>
                <strong>{selected.srn || "Not available"}</strong>
              </div>
            </div>

            <div className="story-financial-box">
              <h4>Financial Highlights</h4>

              <div className="story-financial-values">
                <div>
                  <span>Revenue</span>
                  <strong>
                    {formatAmount(selected.financials?.revenue)}
                  </strong>
                </div>

                <div>
                  <span>Profit / Loss</span>
                  <strong
                    className={
                      typeof selected.financials?.profit === "number" &&
                      selected.financials.profit < 0
                        ? "story-loss"
                        : "story-profit"
                    }
                  >
                    {formatAmount(selected.financials?.profit)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="story-timeline-actions">
              <button
                disabled={selectedIndex === 0}
                onClick={() =>
                  setSelectedIndex((current) => current - 1)
                }
              >
                ← Previous
              </button>

              <span>
                {selectedIndex + 1} of {milestones.length}
              </span>

              <button
                disabled={selectedIndex === milestones.length - 1}
                onClick={() =>
                  setSelectedIndex((current) => current + 1)
                }
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </section>

      <p className="story-disclaimer">
        Note: This is a fictional demonstration company. Financial
        information is based on the supplied synthetic filing dataset.
      </p>
    </div>
  );
}

export default CompanyStory;
