# DORA Metrics Report

**Generated**: Jun 17, 2026 at 6:46:03 PM
**Period**: Last 30 days

---

## 📊 Executive Summary

| Metric | Value | Tier | Status |
|--------|-------|------|--------|
| **Deployment Frequency** | 36 deploys/month | 🏆 Elite | ✅ |
| **Lead Time for Changes** | 33.8 days | ⚠️ Low | ❌ |
| **Change Failure Rate** | 0% | 🏆 Elite | ✅ |
| **Mean Time to Recovery** | 0 minutes | ⚪ N/A | ℹ️ |

**Overall Assessment**: 📊 **Growing Team** - Focus on continuous improvement

---

## 🚀 Deployment Frequency

**Current**: 36 deploys/month (🏆 Elite)

**Industry Benchmarks**:
- 🏆 Elite: Multiple deploys per day (>365/year)
- ⭐ High: Weekly to monthly (52-365/year)
- 📊 Medium: Monthly to quarterly (12-52/year)
- ⚠️ Low: Less than quarterly (<12/year)

### Insights

- 🎉 **Elite Performance**: Deploying multiple times per day enables rapid feedback and reduced risk
- ✅ Continue current cadence - no action needed

---

## ⚡ Lead Time for Changes

**Current**: 33.8 days (⚠️ Low)
**Percentiles**: P50 = 927.2h, P90 = 1189.4h

**Industry Benchmarks**:
- 🏆 Elite: Less than 1 hour
- ⭐ High: 1 hour to 1 week
- 📊 Medium: 1 week to 1 month
- ⚠️ Low: More than 1 month

### Insights

- ❌ **Critical**: Long lead times reduce agility and increase risk
- 🚨 **Urgent**: Implement automated testing and deployment
- 📋 **Priority**: Reduce batch size and increase deployment frequency

---

## ✅ Change Failure Rate

**Current**: 0% (🏆 Elite)
**Failed Releases**: 0 / 3

**Industry Benchmarks**:
- 🏆 Elite: 0-15%
- ⭐ High: 15-30%
- 📊 Medium: 30-45%
- ⚠️ Low: More than 45%

### Insights

- 🎉 **Elite Performance**: < 15% failure rate indicates high quality
- 🏆 **Perfect Record**: Zero failures across all deployments!
- ✅ Maintain current quality standards

---

## 🔧 Mean Time to Recovery (MTTR)

**Current**: 0 minutes (⚪ N/A)

**Industry Benchmarks**:
- 🏆 Elite: Less than 1 hour
- ⭐ High: 1 hour to 1 day
- 📊 Medium: 1 day to 1 week
- ⚠️ Low: More than 1 week

### Insights

- ℹ️ **No Incidents**: No production incidents in measurement period
- ✅ This is good news! Either stability is high or incident tracking needs improvement
- 💡 **Tip**: Ensure production incidents are labeled "incident" or "production-bug"

---

## 📈 Recent Activity

### Recent Releases (3 in last 30 days)

- **[v1.0.587](https://github.com/anton-abyzov/specweave/releases/tag/v1.0.587)** - Jun 2, 2026
- **[v1.0.586](https://github.com/anton-abyzov/specweave/releases/tag/v1.0.586)** - Jun 1, 2026
- **[v1.0.585](https://github.com/anton-abyzov/specweave/releases/tag/v1.0.585)** - Jun 1, 2026

### Production Incidents

ℹ️ No production incidents tracked in the last 30 days.

💡 **Tip**: Label issues with "incident" or "production-bug" to track them automatically.

---

## 🎯 Recommended Actions

2. **Reduce Lead Time**
   - Automate code review and approval processes
   - Implement automated testing (unit, integration, E2E)
   - Reduce manual steps in deployment pipeline

---

## 📚 Resources

- **DORA Research**: [State of DevOps Report](https://cloud.google.com/devops/state-of-devops)
- **Metrics Calculation**: [GitHub Workflow](https://github.com/anton-abyzov/specweave/actions/workflows/dora-metrics.yml)
- **Implementation**: [SpecWeave DORA Calculator](https://github.com/anton-abyzov/specweave/tree/develop/src/metrics)

---

_This report was generated automatically by SpecWeave DORA Metrics Calculator_
_Last updated: Jun 17, 2026_
