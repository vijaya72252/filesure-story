
import React, { useMemo, useState } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  Search,
  RefreshCcw,
  FileWarning,
  CheckCircle2,
  Info
} from "lucide-react";

import companyData from "../data/companyFilings.json";
import { validateCompanyData } from "../utils/validation";
import "./DataQuality.css";

const categoryDetails = {
  duplicate: {
    title: "Duplicate filing",
    explanation:
      "The same filing ID appears more than once. Duplicate records can lead to incorrect filing counts or repeated information.",
    severity: "High"
  },
  missing: {
    title: "Missing information",
    explanation:
      "A required value is missing. Review the original filing before relying on this record.",
    severity: "Medium"
  },
  invalid: {
    title: "Invalid value or date",
    explanation:
      "A field contains a value that does not follow the expected format or data type.",
    severity: "High"
  },
  financial: {
    title: "Financial inconsistency",
    explanation:
      "The financial values may need review. This is a data-quality warning, not proof of wrongdoing.",
    severity: "High"
  },
  unusual: {
    title: "Unusual financial change",
    explanation:
      "A financial value changed significantly compared with the previous year. Check the underlying filing for context.",
    severity: "Medium"
  },
  expected: {
    title: "Expected filing not found",
    explanation:
      "An expected filing was not found in the supplied dataset. This does not independently prove that the company failed to file it.",
    severity: "Medium"
  },
  other: {
    title: "Record needs review",
    explanation:
      "This record was flagged by the validation process. Review the original filing information.",
    severity: "Medium"
  }
};

function getCategoryKey(category = "") {
  const value = String(category).toLowerCase();

  if (value.includes("duplicate")) return "duplicate";
  if (value.includes("missing")) return "missing";
  if (
    value.includes("invalid") ||
    value.includes("date") ||
    value.includes("value")
  ) return "invalid";
  if (
    value.includes("financial") ||
    value.includes("profit") ||
    value.includes("revenue") ||
    value.includes("inconsisten")
  ) return "financial";
  if (value.includes("unusual") || value.includes("change")) return "unusual";
  if (
    value.includes("expected") ||
    value.includes("not_found") ||
    value.includes("not found")
  ) return "expected";

  return "other";
}

function getFilingId(issue) {
  return (
    issue.filingId ||
    issue.recordId ||
    issue.id ||
    issue.filing?.filingId ||
    "Not specified"
  );
}

export default function DataQuality() {
  const report = useMemo(
    () => validateCompanyData(companyData),
    []
  );

  const issues = report.issues || [];

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const categories = [
    "ALL",
    "duplicate",
    "missing",
    "invalid",
    "financial",
    "unusual",
    "expected",
    "other"
  ];

  const categoryCounts = useMemo(() => {
    const counts = {};

    issues.forEach((issue) => {
      const key = getCategoryKey(issue.category);
      counts[key] = (counts[key] || 0) + 1;
    });

    return counts;
  }, [issues]);

  const filteredIssues = issues.filter((issue) => {
    const categoryKey = getCategoryKey(issue.category);

    const matchesCategory =
      selectedCategory === "ALL" ||
      categoryKey === selectedCategory;

    const searchText = [
      issue.category,
      issue.message,
      getFilingId(issue)
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchText.includes(
      searchTerm.toLowerCase()
    );

    return matchesCategory && matchesSearch;
  });

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("ALL");
  };

  const summaryCards = [
    {
      title: "Total Issues",
      value: issues.length,
      description: "Records requiring attention",
      icon: ShieldAlert,
      color: "red"
    },
    {
      title: "Duplicate Records",
      value: categoryCounts.duplicate || 0,
      description: "Repeated filing IDs",
      icon: RefreshCcw,
      color: "orange"
    },
    {
      title: "Missing Information",
      value: categoryCounts.missing || 0,
      description: "Required details not provided",
      icon: FileWarning,
      color: "blue"
    },
    {
      title: "Financial Warnings",
      value:
        (categoryCounts.financial || 0) +
        (categoryCounts.unusual || 0),
      description: "Financial values to review",
      icon: AlertTriangle,
      color: "purple"
    }
  ];

  return (
    <div className="quality-page">

      <div className="quality-heading">
        <div>
          <span className="quality-eyebrow">DATA TRUST & VALIDATION</span>
          <h1>Data Quality</h1>
          <p>
            Identify missing, duplicate, invalid and unusual information
            in the company's filing records.
          </p>
        </div>

        <div className="quality-status">
          <ShieldAlert size={18} />
          <span>{issues.length} issues detected</span>
        </div>
      </div>

      <div className="quality-summary">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="quality-card" key={card.title}>
              <div className="quality-card-top">
                <span>{card.title}</span>
                <div className={`quality-icon ${card.color}`}>
                  <Icon size={19} />
                </div>
              </div>

              <h2>{card.value}</h2>
              <p>{card.description}</p>
            </div>
          );
        })}
      </div>

      <div className="quality-info">
        <Info size={19} />
        <div>
          <strong>What does this report mean?</strong>
          <p>
            FileSure checks the supplied records using validation rules.
            A warning means that a record needs attention. It does not
            automatically mean that a company has done something wrong.
          </p>
        </div>
      </div>

      <section className="quality-table-panel">

        <div className="quality-table-heading">
          <div>
            <h2>Detected Issues</h2>
            <p>
              Showing {filteredIssues.length} of {issues.length} issues
            </p>
          </div>

          <button
            className="clear-filter-button"
            onClick={clearFilters}
            type="button"
          >
            <RefreshCcw size={15} />
            Clear filters
          </button>
        </div>

        <div className="quality-controls">

          <div className="quality-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search by filing ID or issue..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            aria-label="Filter issues by category"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "ALL"
                  ? "All categories"
                  : categoryDetails[category].title}
              </option>
            ))}
          </select>

        </div>

        {filteredIssues.length === 0 ? (
          <div className="quality-empty">
            <CheckCircle2 size={35} />
            <h3>No matching issues found</h3>
            <p>Try another search term or clear the filters.</p>
          </div>
        ) : (
          <div className="issue-list">

            {filteredIssues.map((issue, index) => {
              const categoryKey = getCategoryKey(issue.category);
              const details = categoryDetails[categoryKey];

              return (
                <article
                  className="issue-item"
                  key={`${issue.category}-${getFilingId(issue)}-${index}`}
                >

                  <div className="issue-main">

                    <div className="issue-symbol">
                      <AlertCircle size={19} />
                    </div>

                    <div className="issue-content">
                      <div className="issue-title-row">
                        <h3>{details.title}</h3>
                        <span className={`severity ${details.severity.toLowerCase()}`}>
                          {details.severity}
                        </span>
                      </div>

                      <p className="issue-message">
                        {issue.message || "This record requires review."}
                      </p>

                      <p className="issue-filing">
                        Filing ID: <strong>{getFilingId(issue)}</strong>
                      </p>

                      <p className="issue-explanation">
                        <strong>Why it matters: </strong>
                        {details.explanation}
                      </p>
                    </div>

                  </div>

                </article>
              );
            })}

          </div>
        )}

      </section>

      <div className="quality-footer-note">
        <strong>Original data is preserved.</strong>
        <p>
          FileSure reports potential issues without silently changing
          the original filing records. Review the source documents
          before making business or compliance decisions.
        </p>
      </div>

    </div>
  );
}
