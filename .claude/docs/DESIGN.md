# Design System & Application Layout Specification: The Kinetic Architect

## 1. Overview & Creative North Star

The Creative North Star for this design system is **"The Kinetic Architect."**

Supply chain management is a world of constant motion, logistics, and data density. Rather than a static, "boxed-in" dashboard, this system treats the interface as a living blueprint. We move beyond the "standard" Shadcn/ui look by embracing **Precision Editorialism**—a style that combines the high-utility of a technical manual with the refined elegance of a premium financial report.

By leveraging **intentional asymmetry**, wide horizontal margins in the 240px sidebar, and **tonal layering**, we eliminate the "clutter" typically found in enterprise software. The focus is on Vietnamese language legibility through the use of *Be Vietnam Pro* for headlines, ensuring that diacritics have ample vertical breathing room.

---

## 2. Global Layout Architecture

The application uses a standard dashboard shell with a persistent navigation menu and a dynamic content area, governed by the "Kinetic Architect" principles.

### 2.1 Left Navigation Sidebar (Layout Mechanics)

* **Behavior:** Fixed to the left side of the viewport (`position: fixed; left: 0; top: 0; bottom: 0`). It does not scroll with the main page content. If the menu exceeds viewport height, it must have an independent vertical scrollbar (hidden when not hovered).
* **Width:** Fixed at `240px` on desktop displays.
* **Glassmorphism Rule:** The sidebar should utilize a `surface_container_low` color with a 70% opacity and a `24px` backdrop-blur. This ensures the supply chain's "flow" is visually represented as elements move beneath the navigation.
* **Borders:** No right-side border lines. Structural boundaries must be defined through Background Shifts.

### 2.2 Main Content Area (Layout Mechanics)

* **Behavior:** Scrollable area containing the actual page content.
* **Positioning:** Starts `240px` from the left edge (to accommodate the fixed sidebar) and spans the remaining width of the viewport.
* **Background:** The global application background remains `surface` (#F7F9FB).

---

## 3. Colors & Surface Philosophy

The palette is rooted in `Primary-Blue-600` (#004AC6) and `Slate-500` (#64748B), but its implementation is governed by depth, not lines.

### 3.1 The "No-Line" Rule

Traditional 1px borders are strictly prohibited for sectioning. Structural boundaries must be defined through **Background Shifts**.
- A table list should sit on `surface_container_lowest` (#ffffff).
- The section containing that table should be `surface_container_low` (#f2f4f6).
- The global application background remains `surface` (#F7F9FB).

### 3.2 Surface Hierarchy & Nesting

Treat the UI as stacked sheets of architectural vellum.
1. **Base Layer:** `surface` (#F7F9FB) – The main canvas.
2. **Interactive Layer:** `surface_container_low` – Sidebars and navigation zones.
3. **Focus Layer:** `surface_container_lowest` – Main content cards and data tables.
4. **Elevated Layer:** `surface_bright` – Modals and popovers.

---

## 4. Typography: The Editorial Engine

The system uses a dual-font approach to balance technical precision with high-end character.

* **Display & Headlines (Be Vietnam Pro):** Chosen specifically for its superior handling of Vietnamese diacritics. It provides an authoritative, "editorial" feel to page titles and metric summaries.
* **Body & UI (Inter):** The workhorse for data. It remains highly legible at small sizes in dense logistics tables.

**Hierarchy Highlights:**
- **Display-MD (2.75rem):** Use for hero metrics (e.g., total shipments in transit).
- **Title-SM (1rem, Medium):** Standard for table headers and form labels.
- **Label-SM (0.6875rem, Bold):** Used for all-caps status indicators to provide a "technical" metadata aesthetic.

---

## 5. Elevation & Depth

We reject the "flat" look in favor of **Tonal Layering**.

* **The Layering Principle:** Instead of shadows, use the color tokens. A `surface_container_lowest` card resting on a `surface_container` background creates a natural, soft lift.
* **Ambient Shadows:** For floating elements like dropdowns or tooltips, use a "Cloud Shadow":
  - `0px 12px 32px rgba(25, 28, 30, 0.06)`
  - The shadow color is a tinted version of `on_surface`, never pure black.
* **The "Ghost Border" Fallback:** If a border is required for accessibility (e.g., in a high-density form), use the `outline_variant` at **15% opacity**. It should be felt, not seen.

---

## 6. Navigation — Left Sidebar (Authoritative Spec)

### 6.1 Structure

Fixed left sidebar, single column. Exact order, top to bottom:
1. **DỮ LIỆU NỀN** — expandable group, default expanded
   - Thương nhân
   - Đơn vị tính
   - Nhà cung cấp
   - Thể tích
   - Dòng sản phẩm
   - Nguyên vật liệu
   - Công thức
   - SKU
   - Định mức vật tư
2. **KH SẢN XUẤT** — expandable group
   - KH Tháng
   - KH Tuần
3. **NHU CẦU NVL** — expandable group
   - Tính NVL
4. **BÁO CÁO** — expandable group
   - Tổng quan Công thức
   - Báo cáo KHSX
5. **HỆ THỐNG** — expandable group
   - Nhật ký thay đổi

### 6.2 Icons (left of each top-level label, 20×20, 12px gap to label)

- DỮ LIỆU NỀN → database / stacked-disks, filled, indigo
- KH SẢN XUẤT → factory / industrial-building, outline, slate
- NHU CẦU NVL → document / clipboard-list, outline, slate
- BÁO CÁO → bar-chart, outline, slate
- HỆ THỐNG → gear / settings, outline, slate

*Sub-items have NO icons.*

### 6.3 Typography

- Top-level labels: UPPERCASE, weight 700, letter-spacing 0.02em, 14px
- Sub-items: Sentence case, weight 400, 14px
- Active sub-item: weight 500, indigo text
- Font family: Inter (fallback: system-ui, Arial — must render Vietnamese diacritics cleanly)

### 6.4 Colors

- Sidebar background: Apply Glassmorphism rules from Section 2.1 (surface_container_low, 70% opacity, 24px backdrop-blur)
- Top-level text (inactive): #0F172A (slate-900)
- Sub-item text (inactive): #64748B (slate-500)
- Active sub-item background: #E0E7FF (indigo-100)
- Active sub-item text + icon accent: #004AC6 (primary blue — per Section 3.1)
- Hover background (inactive items): #F1F5F9 (slate-100)
- No borders between items — spacing only

### 6.5 Spacing & dimensions

- Sidebar width: 240px fixed
- Top-level item height: 44px
- Sub-item height: 36px
- Sub-item left indent: 36px from sidebar edge (aligns under top-level label, not icon)
- Active sub-item: border-radius 8px, 12px horizontal inset from sidebar edges
- Vertical gap between top-level groups: 8px
- Outer sidebar padding: 16px top/bottom, 12px left/right

### 6.6 State rules

- DỮ LIỆU NỀN expanded by default on first load; other groups collapsed by default
- Only ONE sub-item active at a time (route-based)
- Active state applies to leaf only — parent group label does NOT get active background when a child is active
- Expand/collapse chevron: right-aligned on group header, rotates on toggle

### 6.7 Strict rules (DO NOT break)

- DO NOT add items not listed above
- DO NOT translate Vietnamese labels to English under any circumstance
- DO NOT reorder items (neither top-level groups nor sub-items within a group)
- DO NOT change casing (top-level = UPPERCASE, sub-items = Sentence case exactly as written)
- DO NOT add icons to sub-items
- DO NOT add badges, counters, notification dots, or "new" tags
- DO NOT promote sub-items to top-level or demote top-level groups to sub-items
- DO NOT split or merge groups

---

## 7. Component Signature Styles

### 7.1 Buttons: The "Solid-to-Glass" Scale

- **Primary:** `primary` (#004AC6) background with a subtle linear gradient to `primary_container`. High contrast white text. 8px radius.
- **Secondary:** `secondary_container` (#d0e1fb) with `on_secondary_container` text. No border.
- **Tertiary/Ghost:** No background. Only `primary` text. Use for low-priority actions in tables.

### 7.2 Tables: The "Zebra-less" Grid

Forbid the use of horizontal divider lines between every row. Instead:
- Use `8px` of vertical padding per cell.
- Use a `surface_container_high` background on `:hover` states only.
- Header row uses `label-md` in `on_surface_variant` for a "Metadata" look.

### 7.3 Badges: The "Glow Status"

- **Active/Success:** Background: `tertiary_fixed` (#7FFC97), Text: `on_tertiary_fixed` (#002109).
- Use a `4px` dot of `tertiary` next to the text to signify "live" data.

### 7.4 Input Fields: The "Underline Focus"

- **Static:** `surface_container_highest` background, no border, 8px top-radius, with a 1px `outline_variant` bottom-only border.
- **Focus:** The bottom border transforms into a 2px `primary` line. This mimics a professional architectural form.

---

## 8. Do's and Don'ts

### Do:

- **Do** prioritize vertical rhythm. Vietnamese diacritics need space; ensure `line-height` for body text is at least `1.6`.
- **Do** use `primary_fixed` for "highlight" states in calendars or date pickers.
- **Do** use "Ambient Light" thinking. If a panel is on the right, the "shadow" should subtly lean left.

### Don't:

- **Don't** use dividers to separate cards. Use a `24px` spacing gap (Spacing Scale 2) or a background tonal shift.
- **Don't** use pure black (#000000). Always use `on_surface` (#191c1e) for text to maintain a premium, ink-on-paper feel.
- **Don't** use "Alert Red" for everything. Use `error` (#ba1a1a) sparingly for destructive actions only; use `secondary` for "Neutral-Negative" states.

---

## 9. Resolved Ambiguities (HNM Project Decisions)

The following clarifications override any implicit reading of the above sections:

1. **Sidebar Background:** Glassmorphism (Section 2.1) **is authoritative**. Section 6.4's mention of "#FFFFFF" was a non-binding note and supersedes only when glassmorphism cannot be implemented.
2. **Active Menu Color:** Primary blue `#004AC6` (Section 3.1) **is authoritative** for consistency across the app. Section 6.4's mention of "#4F46E5 indigo-600" is overridden.
3. **App Background Pattern:** A subtle radial gradient overlay is applied on the `surface` base (#F7F9FB) to make glassmorphism effect visible. Implementation: `background: radial-gradient(ellipse at top left, rgba(0, 74, 198, 0.04), transparent 50%), radial-gradient(ellipse at bottom right, rgba(100, 116, 139, 0.03), transparent 50%), #F7F9FB`.
4. **Fonts:** Load from **Google Fonts CDN** in `index.html`: Be Vietnam Pro (weights 400, 500, 600, 700) + Inter (weights 400, 500, 600, 700). Vietnamese subset required.
5. **Status Badges (HNM-specific extension):** The "Glow Status" pattern (Section 7.3) maps to 8 HNM statuses. See `tokens.css` for full mapping.
6. **Category Badges (HNM-specific, DESIGN.md does not cover):** 3 NVL categories (NL_Chinh/Phu_Gia/Bao_Bi) use inline pills matching the "metadata" aesthetic. See D03 in FoundationPack.
