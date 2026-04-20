# Analytics area — UX description

## Overview

The Analytics page gives admins a single place to see **sales and order performance** over a chosen time window. All numbers and charts are driven by **real order data** and update when the user changes the **date range**.

---

## Layout sections

### 1. Filters row (top)

- **Date range presets**: Today, Yesterday, Last 7 days, Last 30 days, This Month, Last Month, Custom range.
- **Custom range**: When “Custom range” is selected, two date inputs (From, To) appear. All KPIs and charts use this range once both dates are set.
- **Behaviour**: Changing the preset or custom dates immediately recalculates and re-renders KPIs and charts (with loading/empty states as needed).

### 2. KPIs row

- **Total Revenue** — Sum of order totals in the selected range.
- **Total Orders** — Count of orders in the range.
- **AOV (Average Order Value)** — Total revenue ÷ total orders.
- **Conversion Rate** — Placeholder (“—”) with note that it requires visitor/session data (not provided by current order API).

Cards use the same card style as the rest of the admin (white, subtle border, rounded corners). Responsive: 2 columns on small screens, 4 on large.

### 3. Charts grid

- **Sales over time** (area/line): Daily total sales. X = date, Y = revenue. Tooltip shows exact date and amount. Filled area with theme colour for a clean look.
- **Orders by product (top 10)** (horizontal bar): Order count per product (from order line items). X = count, Y = product name. Tooltip shows count. Helps see best‑selling products.
- **Orders by payment method** (donut): Share of orders per payment method (COD, UPI, Card, Other). Labels show percentage; legend and tooltip show exact counts. Spans full width on large screens.

Charts have:

- Clear axis labels and, where relevant, legends.
- Tooltips on hover with exact values and dates/labels.
- Responsive containers so they scale on desktop and tablet.
- Loading: skeleton placeholders while order data is loading.
- Empty state: short message when there are no orders in the selected range.

---

## Chart types and interactions

| Chart            | Type     | Use case                          | Interactions / notes                                      |
|-----------------|----------|-----------------------------------|-----------------------------------------------------------|
| Sales over time | Area     | Trend of daily revenue            | Hover tooltip: date + amount; smooth area fill           |
| Orders by product | Bar (horizontal) | Compare volume across products | Hover tooltip: order count; top 10 only for readability   |
| Payment methods | Donut    | Proportion of payment methods     | Segment labels with %; legend; hover tooltip with count   |

- **Consistent theme**: Chart colours use the admin palette (sage green, gold accent) so the analytics area fits the rest of the dashboard.
- **Accessibility**: Focus states on filter buttons and custom date inputs; chart tooltips are readable and high contrast.
- **Performance**: Order data is fetched once and filtered client-side by the selected date range so switching presets or custom range is fast.

---

## Empty and loading states

- **Loading**: Skeleton blocks for KPI cards and each chart area; no raw spinners in the chart areas to keep the layout stable.
- **No data**: If the selected range has no orders, KPIs show 0 / ₹0 and charts show a single empty-state message (e.g. “No data in the selected date range.”).
- **Error**: If the orders request fails, an inline error message appears above the KPIs asking the user to check the connection and try again.

---

## Responsive behaviour

- **Desktop**: Filters in one row; 4 KPI cards; 2-column chart grid with payment donut spanning 2 columns.
- **Tablet**: Same structure; charts and cards reflow and remain readable; touch-friendly tap targets for presets and custom dates.
- **Mobile**: Filters wrap; 2×2 KPI grid; charts stack vertically; donut and bars remain readable with responsive containers.

This structure keeps the analytics area minimal, consistent with the admin theme, and ready for future backend support (e.g. date-filtered analytics API) with minimal change to the UI.
