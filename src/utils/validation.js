
/**
 * FileSure - Data Validation Engine
 * Original filing records are never modified.
 */

function isValidDate(dateString) {
  if (typeof dateString !== "string") return false;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }

  const date = new Date(`${dateString}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === dateString
  );
}

function isValidFinancialValue(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function createIssue(id, category, severity, filingId, message, explanation) {
  return {
    id,
    category,
    severity,
    filingId: filingId ?? null,
    message,
    explanation
  };
}

export function validateCompanyData(data) {
  const issues = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return {
      success: false,
      issues: [
        createIssue(
          "INVALID_DATASET",
          "DATASET",
          "CRITICAL",
          null,
          "Invalid company dataset",
          "The supplied data is not a valid company filing object."
        )
      ],
      summary: {
        totalFilings: 0,
        validFilings: 0,
        totalIssues: 1
      }
    };
  }

  if (!Array.isArray(data.filings)) {
    return {
      success: false,
      issues: [
        createIssue(
          "INVALID_FILINGS_ARRAY",
          "DATASET",
          "CRITICAL",
          null,
          "Filings array is missing",
          "The company dataset must contain a filings array."
        )
      ],
      summary: {
        totalFilings: 0,
        validFilings: 0,
        totalIssues: 1
      }
    };
  }

  const filings = data.filings;
  const seenIds = new Set();
  const annualFinancials = [];

  filings.forEach((filing, index) => {
    if (!filing || typeof filing !== "object" || Array.isArray(filing)) {
      issues.push(
        createIssue(
          `INVALID_RECORD_${index}`,
          "DATASET",
          "CRITICAL",
          null,
          "Invalid filing record",
          "This filing is not a valid object."
        )
      );
      return;
    }

    const filingId = filing.filingId;
    let isFirstOccurrence = false;

    // 1. Duplicate filing detection
    if (typeof filingId === "string" && filingId.trim() !== "") {
      if (seenIds.has(filingId)) {
        issues.push(
          createIssue(
            `DUPLICATE_${filingId}_${index}`,
            "DUPLICATE",
            "WARNING",
            filingId,
            "Duplicate filing detected",
            "This filing ID has already appeared. The original record is preserved."
          )
        );
      } else {
        seenIds.add(filingId);
        isFirstOccurrence = true;
      }
    } else {
      issues.push(
        createIssue(
          `MISSING_ID_${index}`,
          "MISSING_VALUE",
          "WARNING",
          null,
          "Filing ID is missing",
          "The filing does not have a usable unique identifier."
        )
      );
    }

    // 2. Required fields
    const requiredFields = [
      "formType",
      "filingDate",
      "financialYear",
      "status"
    ];

    requiredFields.forEach((field) => {
      if (
        filing[field] === null ||
        filing[field] === undefined ||
        (typeof filing[field] === "string" && filing[field].trim() === "")
      ) {
        issues.push(
          createIssue(
            `MISSING_${field}_${index}`,
            "MISSING_VALUE",
            "WARNING",
            filingId,
            `Missing ${field}`,
            `The filing does not contain a usable ${field} value.`
          )
        );
      }
    });

    // 3. Date validation
    if (
      filing.filingDate !== null &&
      filing.filingDate !== undefined &&
      !isValidDate(filing.filingDate)
    ) {
      issues.push(
        createIssue(
          `INVALID_DATE_${index}`,
          "INVALID_DATE",
          "WARNING",
          filingId,
          "Invalid filing date",
          `The date "${filing.filingDate}" is not a valid calendar date.`
        )
      );
    }

    // 4. SRN validation
    if (
      filing.srn === null ||
      filing.srn === undefined ||
      filing.srn === ""
    ) {
      issues.push(
        createIssue(
          `MISSING_SRN_${index}`,
          "MISSING_VALUE",
          "WARNING",
          filingId,
          "Filing reference number is missing",
          "The filing does not contain an SRN reference."
        )
      );
    }

    // 5. Financial validation
    const financials = filing.financials;

    let validRevenue = false;
    let validProfit = false;

    if (financials === null || financials === undefined) {
      issues.push(
        createIssue(
          `MISSING_FINANCIALS_${index}`,
          "MISSING_VALUE",
          "WARNING",
          filingId,
          "Financial information is missing",
          "This filing does not contain financial information."
        )
      );
    } else if (typeof financials !== "object" || Array.isArray(financials)) {
      issues.push(
        createIssue(
          `INVALID_FINANCIALS_${index}`,
          "INVALID_VALUE",
          "WARNING",
          filingId,
          "Invalid financial information",
          "Financial information must be an object."
        )
      );
    } else {
      ["revenue", "profit"].forEach((field) => {
        const value = financials[field];

        if (value === null || value === undefined) {
          issues.push(
            createIssue(
              `MISSING_${field}_${index}`,
              "MISSING_VALUE",
              "WARNING",
              filingId,
              `${field} is missing`,
              `The ${field} value is unavailable and will not be treated as zero.`
            )
          );
        } else if (!isValidFinancialValue(value)) {
          issues.push(
            createIssue(
              `INVALID_${field}_${index}`,
              "INVALID_VALUE",
              "WARNING",
              filingId,
              `Invalid ${field} value`,
              `The supplied ${field} must be a finite number.`
            )
          );
        } else if (field === "revenue" && value < 0) {
          issues.push(
            createIssue(
              `NEGATIVE_REVENUE_${index}`,
              "FINANCIAL_INCONSISTENCY",
              "WARNING",
              filingId,
              "Negative revenue detected",
              "Revenue is negative and requires verification."
            )
          );
        } else if (field === "revenue") {
          validRevenue = true;
        } else if (field === "profit") {
          validProfit = true;
        }
      });

      // 6. Financial consistency
      if (
        validRevenue &&
        validProfit &&
        financials.profit > financials.revenue
      ) {
        issues.push(
          createIssue(
            `PROFIT_EXCEEDS_REVENUE_${index}`,
            "FINANCIAL_INCONSISTENCY",
            "WARNING",
            filingId,
            "Profit exceeds revenue",
            "Reported profit is greater than reported revenue."
          )
        );
      }
    }

    // 7. Select original annual financial records
    if (
      isFirstOccurrence &&
      filing.formType === "AOC-4" &&
      filing.status === "FILED" &&
      isValidDate(filing.filingDate) &&
      validRevenue &&
      validProfit
    ) {
      annualFinancials.push({
        filingId,
        financialYear: filing.financialYear,
        revenue: financials.revenue,
        profit: financials.profit
      });
    }
  });

  // 8. Expected filing checks
  if (Array.isArray(data.filingExpectations)) {
    data.filingExpectations.forEach((expected) => {
      if (!expected || typeof expected !== "object") return;

      const found = filings.some(
        (filing) =>
          filing &&
          filing.formType === expected.expectedFormType &&
          filing.financialYear === expected.financialYear
      );

      if (!found) {
        issues.push(
          createIssue(
            `MISSING_EXPECTED_${expected.expectedFormType}_${expected.financialYear}`,
            "MISSING_FILING",
            "WARNING",
            null,
            "Expected filing not found",
            `Expected ${expected.expectedFormType} for ${expected.financialYear}, but no matching filing exists.`
          )
        );
      }
    });
  }

  // 9. Unusual revenue changes
  const threshold = data.dataMetadata?.unusualRevenueChangeThreshold;

  const validThreshold =
    isValidFinancialValue(threshold) && threshold >= 0 ? threshold : 50;

  annualFinancials.sort((a, b) =>
    a.financialYear.localeCompare(b.financialYear)
  );

  for (let i = 1; i < annualFinancials.length; i++) {
    const previous = annualFinancials[i - 1];
    const current = annualFinancials[i];

    if (previous.revenue <= 0) continue;

    const percentageChange =
      ((current.revenue - previous.revenue) / previous.revenue) * 100;

    if (Math.abs(percentageChange) > validThreshold) {
      issues.push(
        createIssue(
          `UNUSUAL_REVENUE_CHANGE_${current.financialYear}`,
          "UNUSUAL_CHANGE",
          "WARNING",
          current.filingId,
          "Unusual revenue change detected",
          `Revenue changed by ${percentageChange.toFixed(2)}% from ${previous.financialYear} to ${current.financialYear}.`
        )
      );
    }
  }

  return {
    success: true,
    issues,
    annualFinancials,
    summary: {
      totalFilings: filings.length,
      validFilings: annualFinancials.length,
      totalIssues: issues.length,
      issueCounts: {
        duplicates: issues.filter(i => i.category === "DUPLICATE").length,
        missingValues: issues.filter(i => i.category === "MISSING_VALUE").length,
        invalidDates: issues.filter(i => i.category === "INVALID_DATE").length,
        financialInconsistencies: issues.filter(i => i.category === "FINANCIAL_INCONSISTENCY").length,
        unusualChanges: issues.filter(i => i.category === "UNUSUAL_CHANGE").length,
        missingFilings: issues.filter(i => i.category === "MISSING_FILING").length
      }
    }
  };
}
