
import React, { useMemo, useState } from "react";
import companyData from "../data/companyFilings.json";
import "./Filings.css";

function Filings() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedFiling, setSelectedFiling] = useState(null);

  const filings = companyData.filings;

  // Count duplicate filing IDs.
  const filingCounts = useMemo(() => {
    return filings.reduce((counts, filing) => {
      counts[filing.filingId] =
        (counts[filing.filingId] || 0) + 1;
      return counts;
    }, {});
  }, [filings]);

  // Search and filter records.
  const filteredFilings = filings.filter((filing) => {
    const query = search.toLowerCase();

    const matchesSearch =
      filing.filingId.toLowerCase().includes(query) ||
      filing.formType.toLowerCase().includes(query) ||
      filing.financialYear.toLowerCase().includes(query) ||
      (filing.srn || "").toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "ALL" ||
      filing.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatDate = (date) => {
    const parsed = new Date(date + "T00:00:00");

    if (Number.isNaN(parsed.getTime())) {
      return "Invalid date";
    }

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    return status.toLowerCase().replace(/\s+/g, "-");
  };

  const duplicateCount = Object.values(filingCounts)
    .filter((count) => count > 1).length;

  const filedCount = filings.filter(
    (filing) => filing.status === "FILED"
  ).length;

  const unverifiedCount = filings.filter(
    (filing) => filing.status === "UNVERIFIED"
  ).length;

  const draftCount = filings.filter(
    (filing) => filing.status === "DRAFT"
  ).length;

  return (
    <div className="filings-page">

      {/* Heading */}
      <div className="filings-heading">
        <div>
          <span className="filings-eyebrow">
            DOCUMENT MANAGEMENT
          </span>

          <h1>Filing Explorer</h1>

          <p>
            Explore, search and review company filing records.
          </p>
        </div>

        <div className="filings-total-badge">
          <span>All Records</span>
          <strong>{filings.length}</strong>
        </div>
      </div>

      {/* Summary cards */}
      <section className="filings-stats">

        <div className="filings-stat-card">
          <span>Total Records</span>
          <h2>{filings.length}</h2>
          <small>All available records</small>
        </div>

        <div className="filings-stat-card">
          <span>Filed</span>
          <h2 className="filed-number">{filedCount}</h2>
          <small>Records marked as filed</small>
        </div>

        <div className="filings-stat-card">
          <span>Unverified</span>
          <h2 className="unverified-number">
            {unverifiedCount}
          </h2>
          <small>Require verification</small>
        </div>

        <div className="filings-stat-card">
          <span>Drafts</span>
          <h2 className="draft-number">{draftCount}</h2>
          <small>Incomplete records</small>
        </div>

      </section>

      {/* Filing table */}
      <section className="filings-table-panel">

        <div className="filings-table-heading">
          <div>
            <h2>Company Filing Records</h2>
            <p>
              {filteredFilings.length} records found
            </p>
          </div>

          <span className="filings-duplicate-info">
            {duplicateCount} duplicate filing ID detected
          </span>
        </div>

        {/* Search and filters */}
        <div className="filings-controls">

          <div className="filings-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search filing ID, form type, year or SRN..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="ALL">All Statuses</option>
            <option value="FILED">Filed</option>
            <option value="UNVERIFIED">Unverified</option>
            <option value="DRAFT">Draft</option>
          </select>

          <button
            type="button"
            className="filings-clear-button"
            onClick={() => {
              setSearch("");
              setStatusFilter("ALL");
            }}
          >
            Clear filters
          </button>

        </div>

        {/* Records table */}
        <div className="filings-table-wrapper">

          <table className="filings-table">

            <thead>
              <tr>
                <th>FILING ID</th>
                <th>FORM TYPE</th>
                <th>FINANCIAL YEAR</th>
                <th>FILING DATE</th>
                <th>STATUS</th>
                <th>RECORD</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {filteredFilings.map((filing, index) => {
                const isDuplicate =
                  filingCounts[filing.filingId] > 1;

                return (
                  <tr key={`${filing.filingId}-${index}`}>

                    <td>
                      <strong>{filing.filingId}</strong>
                    </td>

                    <td>{filing.formType}</td>

                    <td>{filing.financialYear}</td>

                    <td>{formatDate(filing.filingDate)}</td>

                    <td>
                      <span
                        className={`filings-status ${getStatusClass(
                          filing.status
                        )}`}
                      >
                        {filing.status}
                      </span>
                    </td>

                    <td>
                      {isDuplicate ? (
                        <span className="filings-duplicate">
                          Duplicate
                        </span>
                      ) : (
                        <span className="filings-original">
                          Record
                        </span>
                      )}
                    </td>

                    <td>
                      <button
                        className="filings-view-button"
                        onClick={() => setSelectedFiling(filing)}
                      >
                        View details
                      </button>
                    </td>

                  </tr>
                );
              })}

              {filteredFilings.length === 0 && (
                <tr>
                  <td colSpan="7" className="filings-empty">
                    No matching filing records found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </section>

      {/* Expected filings */}
      <section className="filings-expectations">

        <div>
          <span className="filings-eyebrow">
            COMPLIANCE CHECK
          </span>

          <h2>Expected Filings</h2>

          <p>
            Filing requirements that may need attention.
          </p>
        </div>

        {companyData.filingExpectations.map((item, index) => (
          <div
            className="filings-expectation-item"
            key={`${item.financialYear}-${index}`}
          >
            <div>
              <strong>{item.expectedFormType}</strong>
              <span>{item.financialYear}</span>
            </div>

            <span className="filings-missing-status">
              NOT FOUND
            </span>
          </div>
        ))}

      </section>

      {/* Filing details */}
      {selectedFiling && (
        <div
          className="filings-modal-overlay"
          onClick={() => setSelectedFiling(null)}
        >
          <div
            className="filings-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="filings-modal-header">
              <div>
                <span className="filings-eyebrow">
                  FILING INFORMATION
                </span>

                <h2>{selectedFiling.filingId}</h2>
              </div>

              <button
                className="filings-close-button"
                onClick={() => setSelectedFiling(null)}
              >
                ✕
              </button>
            </div>

            <div className="filings-modal-details">

              <div>
                <span>Form Type</span>
                <strong>{selectedFiling.formType}</strong>
              </div>

              <div>
                <span>Financial Year</span>
                <strong>{selectedFiling.financialYear}</strong>
              </div>

              <div>
                <span>Filing Date</span>
                <strong>
                  {formatDate(selectedFiling.filingDate)}
                </strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{selectedFiling.status}</strong>
              </div>

              <div>
                <span>SRN</span>
                <strong>
                  {selectedFiling.srn || "Not available"}
                </strong>
              </div>

              <div>
                <span>Revenue</span>
                <strong>
                  {typeof selectedFiling.financials?.revenue === "number"
                    ? `₹${selectedFiling.financials.revenue} Cr`
                    : "Not available"}
                </strong>
              </div>

              <div>
                <span>Profit / Loss</span>
                <strong>
                  {typeof selectedFiling.financials?.profit === "number"
                    ? `₹${selectedFiling.financials.profit} Cr`
                    : "Not available"}
                </strong>
              </div>

            </div>

            <div className="filings-event-box">
              <span>Filing Event</span>
              <p>{selectedFiling.event}</p>
            </div>

            <button
              className="filings-modal-done"
              onClick={() => setSelectedFiling(null)}
            >
              Close Details
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default Filings;
