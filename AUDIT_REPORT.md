# RESTOFLOW SaaS Audit Report
**Date:** 2026-01-13
**Auditor:** Senior SaaS Architect (Antigravity)
**System:** Subscription & Billing

## Executive Summary

The subscription architecture is **structurally sound and secure**, relying on robust database-level enforcement rather than fragile frontend logic. The Single Source of Truth aspect is excellent.

However, the system is **NOT YET READY for commercial launch** (No-Go) primarily due to the **lack of a Payment Gateway** integration and a mechanism to upgrade plans. While the logic to *restrict* Free users is solid, the logic to *accept money* and *upgrade* them is missing.

**Overall SaaS Readiness Score:** 7/10

---

## 1. Database Structure & Integrity
**Status:** ✅ **VERIFIED & CORRECT**

*   **Schema Design:** `subscription_plans` and `subscriptions` are correctly normalized.
*   **Constraints:**
    *   `restaurant_id` UNIQUE constraint ensures strict 1-to-1 relationship.
    *   `status` CHECK constraint prevents invalid states.
    *   `NOT NULL` constraints are applied correctly.
*   **Idempotency:** The `database.sql` script is fully idempotent and safe to run on existing production data.
*   **Performance:** Indexes on `slug`, `owner_id`, and `restaurant_id` ensure RLS and Lookups are O(log n).

## 2. Onboarding & Auto-Provisioning
**Status:** ✅ **VERIFIED & CORRECT**

*   **Flow:** Signup → User Created → Trigger `handle_new_user` → Restaurant Created → Trigger `on_restaurant_created_create_sub` → Free Subscription Created.
*   **Safety:** Triggers use `SECURITY DEFINER` with `SET search_path = public`, eliminating "permission denied" errors during specific sequences.
*   **Reliability:** Explicit ID fetch for 'free' plan prevents errors if IDs change.

## 3. RLS & Security
**Status:** ⚠️ **MOSTLY CORRECT (Minor Deviation)**

*   **Subscriptions:** Only values owner can SELECT. (**Correct**)
*   **Writes:** No client-side INSERT/UPDATE allowed on subscriptions. (**Correct**)
*   **Plans:**
    *   *Requirement:* "Public / Anon Can NOT read plans."
    *   *Implementation:* Public access IS allowed (`plans_select_public`).
    *   *Impact:* Low. Usually, pricing plans are public information. However, if this was intended to be secret, it is a visibility leak.
*   **Orders:** Anonymous users can INSERT (for QR menu) but CANNOT SELECT. (**Correct**)
*   **Isolation:** Multi-tenant isolation is enforced via `owner_id` checks on every critical table.

## 4. Feature Gating
**Status:** ✅ **VERIFIED & CORRECT**

*   **Mechanism:** `check_feature_access(restaurant_id, feature_key)` SQL function exists.
*   **Security:** Function is `SECURITY DEFINER`, preventing client tampering.
*   **Usage:** Ready to be wrapped in RLS policies for future high-value tables (e.g., `analytics_data`).

## 5. Usage Limit Enforcement
**Status:** ✅ **VERIFIED & CORRECT (Excellence Award)**

*   **Approach:** Database Triggers (`BEFORE INSERT`). this is the **Gold Standard**.
*   **Product Limits:** Counts products before insert. accurate and unbypassable.
*   **Order Limits:** Counts orders for current month. Accurate.
*   **Bypass:** Impossible via API/Frontend. Limits are hard-enforced by the SQL engine.

## 6. Frontend UX
**Status:** ⚠️ **PARTIALLY IMPLEMENTED**

*   **Components:** `PricingPage` and `SubscriptionStatus` are well-designed.
*   **Integration:**
    *   `PricingPage` uses **MOCK** logic (`handleUpgrade` is a timeout). It is not connected to the `useSubscription` hook.
    *   `SubscriptionStatus` correctly visualizes usage.
*   **Gap:** User cannot actually perform an upgrade action in the UI.

## 7. Operational Readiness
**Status:** ❌ **CRITICAL GAPS**

*   **Payments:** No Stripe/LemonSqueezy integration. You cannot collect money.
*   **Plan Change Mechanism:** No API or SQL function exists to *change* a subscription status.
    *   Currently, you must manually edit the DB rows to upgrade a user.
*   **Billing Portal:** No way for user to manage credit cards or view invoices.

---

## Final Recommendation

### 🛑 GO / NO-GO Decision: **NO-GO** (For Paid Launch)
### ✅ GO Decision: **YES** (For Free Tier / Beta)

### Immediate Next Steps (To fix No-Go):
1.  **Implement `change_subscription_plan` RPC:** A secure backend function to swap plans.
2.  **Integrate Payments:** Even a basic link to a payment provider that calls a webhook to update the DB.
3.  **Connect UI:** Update `PricingPage` to use real subscription data.
