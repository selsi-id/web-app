# Sidingin (Cdingin) — UI/UX System Design & Architecture Documentation

> **Repository:** `cdingin-app`  
> **Product:** Sidingin / Cdingin (by *Herdi Jaya Service*)  
> **Tagline:** *"Servis AC jadi gampang, tinggal ngeklik doang!"*  
> **Platform:** Mobile-First Progressive Web Application (PWA)  
> **Primary Market:** Samarinda, Kalimantan Timur, Indonesia

---

## Table of Contents

1. [Executive Summary & Product Vision](#1-executive-summary--product-vision)
2. [UX Principles & Brand Voice](#2-ux-principles--brand-voice)
3. [Information Architecture & Route Hierarchy](#3-information-architecture--route-hierarchy)
4. [Layout Shell & Viewport Strategy](#4-layout-shell--viewport-strategy)
5. [Visual Design System & Design Tokens](#5-visual-design-system--design-tokens)
6. [Component Architecture & UI Stack](#6-component-architecture--ui-stack)
7. [End-to-End User Flows & Screen Analysis](#7-end-to-end-user-flows--screen-analysis)
8. [Geospatial, Real-Time & PWA UX Patterns](#8-geospatial-real-time--pwa-ux-patterns)
9. [UI/UX Audit: Strengths, Inconsistencies & Recommendations](#9-uiux-audit-strengths-inconsistencies--recommendations)

---

## 1. Executive Summary & Product Vision

**Sidingin (Cdingin)** is a dual-role, mobile-first Progressive Web Application (PWA) built with **React 19**, **React Router v7**, **Tailwind CSS v4**, **Shadcn UI (Radix UI + Vaul)**, **Material UI (MUI v7)**, **Framer Motion**, and **React-Leaflet**.

The application digitizes the end-to-end Air Conditioner (AC) servicing lifecycle—covering routine cleaning (*Cuci AC*), installation (*Pasang AC*), dismantling (*Bongkar AC*), and repair—within a single unified codebase serving two distinct user personas:

| Persona | Primary Goals | Core Experience |
| :--- | :--- | :--- |
| **Customer (`customer`)** | Book AC technicians quickly, manage registered AC units across properties, track technician arrival in real time, and pay invoices digitally or in cash. | Guided multi-step booking wizard, interactive map pin-drop with service-area geofencing, property/AC inventory (*AC Saya*), and seamless QRIS/Virtual Account/Cash checkout. |
| **Technician (`technician`)** | View daily/upcoming job queues, navigate to customer locations, update job progress on-site, generate itemized invoices, and track earnings. | Map-centric job dispatch, OSRM route visualization, Haversine proximity verification (200m radius), accidental-tap-proof swipe button, and period-based earnings analytics. |

---

## 2. UX Principles & Brand Voice

### 2.1 Conversational Indonesian Microcopy (*Bahasa Sehari-hari*)
A defining characteristic of the repository's UX is its warm, approachable, and colloquial Indonesian copywriting—modeled after modern Indonesian super-apps (e.g., Gojek):
- **Empathetic Error & Empty States:** *"Yah, kayaknya ada yang salah. Coba lagi nanti, ya"*, *"Masih sepi di sini!"*, *"Sepertinya Jaringanmu Mati"*.
- **Role-Aware Greetings:**
  - Customer login toast: `"Halo halo, {firstName}"`
  - Technician login toast: `"Orderan siap disikat, {firstName}"`
- **Constructive Reassurance:** When a technician cancels an order, the toast reassures them: *"Pesanan ini batal, ya. Gak papa 👍. Masih ada yang lain menunggumu 😊."*
- **Action-Oriented Prompts:** *"Izinkan Akses Lokasi, Yuk!"*, *"Pastiin nomor HP-nya nyambung ke WhatsApp ya"*, *"Bayarnya nanti aja, kok. Tagihan bakal dibuat teknisi setelah servisnya kelar."*

### 2.2 Core Interaction Design Pillars
1. **Single-Handed Mobile Ergonomics:** All primary actions (CTAs, navigation tabs, step progression buttons, swipe actions) are anchored to the bottom of the viewport (`fixed bottom-0 max-w-lg mx-auto`), within natural thumb reach.
2. **Permission Priming Before Native Prompts:** The app never triggers cold browser permission dialogs (`Notification.requestPermission()` or `navigator.geolocation.getCurrentPosition()`) unannounced. Instead, it presents contextual illustrated bottom sheets explaining *why* the permission benefits the user.
3. **High-Friction Guards for Irreversible Actions:** Destructive or state-advancing actions require deliberate confirmation—such as the technician's `SwipeButton` (requiring an 80% horizontal drag) and confirmation bottom sheets before submitting orders or invoices.
4. **Progressive Disclosure:** Complex tasks (such as booking an order or paying via Virtual Account) are broken into focused single-purpose steps, drawers, or accordions.

---

## 3. Information Architecture & Route Hierarchy

The routing system is defined in `app/routes.ts` and enforced via role-based wrapper components (`PublicRoute`, `CustomerRoute`, `TechnicianRoute`, and `RoleBasedRoute`).

### 3.1 Application Sitemap & Navigation Flow

```mermaid
flowchart TD
    subgraph Public ["Public Routes (PublicRoute)"]
        HOME["/ (Welcome Screen)"]
        AUTH["/auth (4-Step OTP Auth)"]
        HOME -->|"Masuk / Daftar"| AUTH
    end

    AUTH -->|"role === 'customer'"| CUST_ORDERS
    AUTH -->|"role === 'technician'"| TECH_ORDERS

    subgraph Customer ["Customer Space (CustomerRoute)"]
        subgraph CustBottomNav ["Bottom Nav Layout (routes/customer/layout.tsx)"]
            CUST_MYAC["/my-ac (AC Saya Inventory)"]
            CUST_ORDERS["/orders (Daftar Pesanan)"]
            CUST_NOTIF["/notifications (Pemberitahuan)"]
        end

        CUST_PROFILE["/profile (Profilku)"]
        NEW_PLACE["/my-ac/places/new (Tambah Tempat)"]
        PLACE_DETAIL["/my-ac/places/:placeId (Detail Tempat & Unit AC)"]
        NEW_ORDER["/order/new (5-Step Booking Wizard)"]
        CUST_ORDER_DETAIL["/order/:orderId (Detail Pesanan + Map Drawer)"]
        CUST_INVOICE["/order/:orderId/invoice (Detail Tagihan & Pilih Metode)"]
        CUST_PAYMENT["/order/:orderId/payment/:paymentId (Status Pembayaran)"]
        CUST_RATING["/order/:orderId/rating (Beri Rating)"]

        CUST_MYAC --> NEW_PLACE
        CUST_MYAC --> PLACE_DETAIL
        PLACE_DETAIL -->|"Pesan Servis"| NEW_ORDER
        CUST_ORDERS -->|"FAB [+]"| NEW_ORDER
        CUST_ORDERS --> CUST_ORDER_DETAIL
        CUST_NOTIF --> CUST_ORDER_DETAIL
        CUST_ORDER_DETAIL --> CUST_INVOICE
        CUST_ORDER_DETAIL --> CUST_RATING
        CUST_INVOICE --> CUST_PAYMENT
    end

    subgraph Technician ["Technician Space (TechnicianRoute)"]
        subgraph TechBottomNav ["Bottom Nav Layout (routes/technician/layout.tsx)"]
            TECH_MAP["/technician/map (Peta Pesanan Hari Ini)"]
            TECH_ORDERS["/technician/orders (Daftar Pesanan)"]
            TECH_EARNINGS["/technician/earnings (Ringkasan Pendapatan)"]
            TECH_NOTIF["/technician/notifications (Pemberitahuan)"]
        end

        TECH_PROFILE["/technician/profile (Profilku)"]
        TECH_SUMMARY["/technician/order/:orderId (Map + Swipe Action Drawer)"]
        TECH_DETAIL["/technician/order/:orderId/detail (Detail Pesanan)"]
        TECH_INV_CREATE["/technician/order/:orderId/invoice/create (Buat Tagihan)"]
        TECH_INV_DETAIL["/technician/order/:orderId/invoice (Detail Tagihan)"]
        TECH_EARN_HIST["/technician/earnings/histories/:date (Riwayat Pendapatan)"]

        TECH_ORDERS --> TECH_SUMMARY
        TECH_MAP --> TECH_SUMMARY
        TECH_NOTIF --> TECH_SUMMARY
        TECH_SUMMARY --> TECH_DETAIL
        TECH_SUMMARY --> TECH_INV_CREATE
        TECH_SUMMARY --> TECH_INV_DETAIL
        TECH_EARNINGS --> TECH_EARN_HIST
        TECH_EARN_HIST --> TECH_SUMMARY
    end
```

### 3.2 Route Guard Behavior
- **`PublicRoute` (`app/components/public-route.tsx`):** Displays a centered `CircularProgress` while checking `/users/me`. Redirects authenticated customers to `/orders` and technicians to `/technician/orders`.
- **`RoleBasedRoute` (`app/components/role-based-route.tsx`):** Redirects unauthenticated users to `/`. If an authenticated user attempts to access a route belonging to the opposite role (e.g., a customer visiting `/technician/orders`), it renders the custom `NotFoundPage` (`404 - Not Found`) rather than exposing the unauthorized layout.

---

## 4. Layout Shell & Viewport Strategy

### 4.1 Mobile-First Container Constraint
In `app/root.tsx`, the entire application is constrained to a mobile-sized column centered on larger screens:
```tsx
<div className="min-h-screen max-w-lg mx-auto border border-gray-100">
    {children}
    <OfflineSheet isOpen={!isOnline} />
</div>
```
- **Max Width:** `max-w-lg` (`32rem` / `512px`) ensures that even when accessed on a desktop or tablet browser, the UI preserves its mobile app proportions.
- **Fixed Element Alignment:** All sticky headers, bottom navigation bars, floating action buttons, bottom sheets, and drawers explicitly mirror `max-w-lg mx-auto left-0 right-0` so overlays never bleed across desktop monitors.
- **Overscroll Control:** `html, body { overscroll-behavior: none; }` in `app/app.css` prevents accidental pull-to-refresh or rubber-banding during map panning and drawer dragging.

### 4.2 Z-Index Layering System
The UI maintains a consistent stacking hierarchy across screens:

| Layer | Z-Index | Components |
| :--- | :--- | :--- |
| **Map Canvas** | `z-0` | Leaflet `MapContainer`, `TileLayer`, `Polygon`, `Polyline` |
| **Map Floating Controls & Drawers** | `z-10` to `z-30` | Custom center pin (`z-10`), `PlaceAcCard` overflow menu (`z-20`), Floating action bars (`z-30`), `LocationSearch` results (`z-30`) |
| **Sticky Top Header** | `z-40` | `Header` (`app/components/header.tsx`) |
| **Bottom Nav, Modals, Sheets & Toasts** | `z-50` | `CustomerBottomNav`, `TechnicianBottomNav`, Radix `Sheet` / `Dialog`, Vaul `Drawer`, Loading overlays, `InvoiceStamp`, Fixed payment footers |
| **Leaflet Map Zoom FABs** | `z-[1000]` | `ZoomControl` (`app/customer/order/new/maps/zoom-control.tsx`) |

---

## 5. Visual Design System & Design Tokens

### 5.1 Color System (`app/app.css` & `app/types/order.types.ts`)

#### Brand & Core Semantic Tokens
| Token / Variable | Value (Light) | Visual Role & Usage |
| :--- | :--- | :--- |
| `--primary` | `#057895` | Deep Teal/Cyan. Primary CTAs, active navigation indicators, active steppers, route polylines, payment card background. |
| `--secondary` | `#01a2c6` | Bright Cyan. Secondary accents, active tab underlines, unread notification dots, subtle surface tints (`bg-secondary/10`, `bg-secondary/15`). |
| `--destructive` | `#f92f2f` | Vibrant Red. Error text, destructive buttons (`bg-destructive/15`), offline icons, "Penuh" calendar badges. |
| **Secondary Border Teal** | `#006C7F` | Used on outlined secondary buttons (e.g., Welcome screen, Cancel sheet, Invoice confirmation). |
| **Required / Error Accent** | `#f34b1b` | Orange-Red. Used for required form asterisks (`*`) and inline auth input validation errors. |
| **Unread Notification Tint** | `#DBF8FF` | Soft Ice Blue (`bg-[#DBF8FF]/50`). Highlights unread notification rows and technician customer info cards. |
| **Toast Surface** | `#242424` | Dark Charcoal with `0.95` opacity, `20px` border radius, white text (`app/common/custom-toast-style.ts`). |

#### Order Status Color Mapping (`getStatusLabel`)
Order states are color-coded consistently across customer and technician views:

| Status Code | Indonesian Label | Badge / Text Color | Semantic Meaning |
| :--- | :--- | :--- | :--- |
| `pending` | **Menunggu Konfirmasi** | Bg: `#9CA3AF` / Text: `#101828` | Neutral gray (awaiting technician acceptance) |
| `confirmed` | **Dalam Antrean** | `#3B82F6` (Blue) | Scheduled and confirmed in queue |
| `technician_on_the_way` | **Teknisi Meluncur** | `#0696d6` (Cyan-Blue) | Active transit / live GPS tracking |
| `on_working` | **Lagi Dikerjain** | `#F59E0B` (Amber) | Technician on-site servicing AC |
| `waiting_payment` | **Tunggu Bayar** | `#FB923C` (Orange) | Invoice issued, awaiting customer settlement |
| `completed` | **Selesai** | `#068c25` (Green) | Paid and completed |
| `cancelled` | **Dibatalkan** | `#ba1e1e` (Dark Red) | Cancelled by customer or technician |

#### Invoice Stamp Colors (`app/components/invoice/invoice-stamp.tsx`)
- `PAID` (**LUNAS**): `text-green-600 border-green-600`
- `UNPAID` (**BELUM LUNAS**): `text-red-600 border-red-600`
- `DRAFT` (**MENUNGGU PEMBAYARAN**): `text-yellow-600 border-yellow-600`
- `VOID` (**DIBATALKAN**): `text-gray-600 border-gray-600`

### 5.2 Typography
- **Font Family:** `'Rubik'` (loaded from Google Fonts `wght@0,300..900;1,300..900` in `app/root.tsx`, and configured in both Tailwind `--font-sans` and MUI's `createTheme`). `'Outfit'` is declared as the secondary fallback in `app/app.css`.
- **Typographic Scale & Hierarchy:**
  - **Hero / Screen Titles:** `text-2xl font-bold` (`24px`) or `text-xl font-bold` (`20px`) in sheets and auth steps.
  - **Top App Bar (`Header`):** `text-lg font-semibold` (`18px`).
  - **Section / Card Titles:** `text-base font-semibold` or `font-bold` (`16px`).
  - **Body & Form Inputs:** `text-sm` (`14px`) to `text-base` (`16px`). Notably, OTP inputs use `tracking-[10px] text-lg font-medium` for clear digit separation.
  - **Metadata, Captions & Badges:** `text-xs` (`12px`) and `text-[11px]` (`PlaceCard`, `PlaceAcCard`, `CustomDay`).

### 5.3 Borders, Radii & Elevation
- **Base Radius Token:** `--radius: 0.625rem` (`10px`).
- **Button Shapes:**
  - Pill buttons (`rounded-full h-12`) for primary bottom sheet actions, wizard navigation, and swipe buttons.
  - Slightly rounded rectangular buttons (`rounded-md`, `rounded-sm`, `rounded-xs`, or `rounded-xl`) on auth screens, welcome screen, and inline actions.
- **Sheet & Drawer Corners:** Bottom sheets and drawers use pronounced top rounding (`rounded-t-2xl` or `rounded-t-3xl`) to emphasize their upward slide motion.
- **Card Treatments:** Cards inside `my-ac` (`PlaceCard`, `PlaceAcCard`) use `rounded-2xl border border-gray-200 shadow-md`, while order detail cards (`ServiceAddressCard`, `AcProblemsCard`, `AcUnitsCard`) use flat stacked sections or `rounded-xl border border-gray-200 shadow-xs`.

### 5.4 Iconography, Illustrations & Motion Assets
- **Icons:** Dual icon system combining **Lucide React** (`AirVent`, `Snowflake`, `Wrench`, `MapPin`, `Trash2`, `ChevronsRight`, etc.) and **MUI Icons Material** (`PersonIcon`, `NotificationsIcon`, `StickyNote2RoundedIcon`, `WalletRoundedIcon`, `MapRoundedIcon`, `LocationPinIcon`, `ErrorIcon`).
- **Illustrations (`public/*.webp`):**
  - `home-page.webp`: Welcome screen hero graphic.
  - `three-technicians.webp`: Empty state illustration for order lists (both customer and technician).
  - `3d_technician.webp`: Displayed in `TechnicianCard` while searching for a technician (`pending` state).
  - `location-illustration.webp`, `notification-ilustration.webp`, `whatsapp-telephone.webp`, `technician-confirmation.webp`: Contextual headers inside bottom sheets.
  - `split-ac.webp`, `standing-ac.webp`, `cassette-ac.webp`: Visual AC type identifiers in unit selection and order summary.
  - Custom inline SVG house-with-AC illustration in `MyAcEmptyState` (`app/customer/my-ac/empty-state.tsx`).
- **Lottie Animations (`@lottiefiles/dotlottie-react`):**
  - `public/lottie/success.json`: Full-screen teal celebration animation (`2500ms`) after creating a new order.
  - `public/lottie/Loading Dots Blue.json`: Animated waiting indicator on pending payment screen.
  - `public/lottie/Love hand sign.json`: Payment success celebration.
  - `public/lottie/Failure error icon.json`: Payment expired/failed feedback.
- **Custom CSS Keyframes (`app/app.css`):**
  - `.animate-slide-right-loop`: Infinite horizontal oscillation (`translateX(-25%)` to `translateX(25%)` over `1.5s`) used on directional arrows inside "Jadwalin service", "Bayar Sekarang", and `SwipeButton` to create a strong visual affordance for forward action.

---

## 6. Component Architecture & UI Stack

### 6.1 Hybrid Component Strategy
The repository blends two major React component ecosystems:
1. **Shadcn UI + Radix UI + Vaul (`app/components/ui/*`):** Provides accessible, unstyled primitives styled with Tailwind CSS (`Sheet`, `Drawer`, `Dialog`, `Select`, `RadioGroup`, `Checkbox`, `Accordion`, `Calendar`, `ScrollArea`, `Table`, `Form`).
2. **Material UI v7 (`@mui/material`):** Used for tactile mobile controls with built-in ripple effects (`Button`, `IconButton`, `Fab`, `BottomNavigation`, `BottomNavigationAction`, `Badge`, `Rating`, `CircularProgress`, `Switch`).
   - *Integration Layer:* `app/root.tsx` wraps the app in `<StyledEngineProvider enableCssLayer>` with `@layer theme, base, mui, components, utilities;` so Tailwind utility classes can override MUI default styles.

### 6.2 Catalog of Key Custom UI Components

#### 1. `Header` (`app/components/header.tsx`)
- **Purpose:** Universal top app bar supporting sticky positioning (`isSticky`), back navigation (`showBack`, `navigateTo`, or custom `onBack`), role-aware profile shortcut (`showProfile`), and extensible child slots (`children`) used for embedding tab bars (`CustomerOrderTab`, `TechnicianOrderTab`, `EarningTab`) or period filters.

#### 2. `CustomerBottomNav` & `TechnicianBottomNav`
- **Customer Tabs (3):** `AC Saya` (`/my-ac`), `Pesanan` (`/orders` with red dot badge for active `progress` orders), `Pemberitahuan` (`/notifications` with unread count badge).
- **Technician Tabs (4):** `Peta` (`/technician/map`), `Pesanan` (`/technician/orders` with total count badge of today + tomorrow + upcoming orders), `Pendapatan` (`/technician/earnings`), `Pemberitahuan` (`/technician/notifications` with unread badge max 9+).
- **Active State Styling:** Features a top pill indicator (`h-1 rounded-b-3xl bg-primary`), a subtle vertical gradient background (`bg-gradient-to-b from-secondary/10 to-secondary/0`), and icon scale transition (`scale-110` on technician tabs).

#### 3. `SwipeButton` (`app/components/ui/swipe-button.tsx`)
- **Purpose:** High-intent slide-to-confirm control used by technicians to advance order statuses (`Terima`, `Saya berangkat ke lokasi`, `Saya udah ketemu pelanggan`, `Saya mau bikin tagihan`, `Terima bayar tunai`).
- **Mechanics:** Built with **Framer Motion** (`useMotionValue`, `useTransform`, `animate`). Tracks horizontal drag (`drag="x"`) of a white circular thumb (`w-18 h-13`) across a primary-colored track.
- **Threshold:** Requires dragging past **80% of the container width** (`swipeThreshold = maxDrag * 0.8`) before firing `onSubmit()`, then springs back (`stiffness: 300, damping: 30`). If released early, it snaps back to `0` without triggering.

#### 4. `Sheet` (`app/components/ui/sheet.tsx`)
- **Customization:** Extends Radix Dialog (`@radix-ui/react-dialog`) with a floating circular close `Fab` (`-top-15 right-4 bg-white rounded-full shadow-md`) positioned *above* the top edge of the bottom sheet, keeping the sheet header uncluttered.

#### 5. `Drawer` (`app/components/ui/drawer.tsx`)
- **Customization:** Wraps `vaul` with custom props: `isOverlay`, `isTopRounded`, `showHandleBar`, and `isDoubleHandleBar` (renders two stacked `3px` gray bars for persistent map drawers to signal vertical drag capability).

#### 6. `CustomDay` & `Calendar` (`app/components/ui/custom-day.tsx`, `calendar.tsx`)
- **Purpose:** Enhances `react-day-picker` in the booking summary step. Dates where `totalUnitsBooked + totalQuantityInCart > DAILY_UNIT_LIMIT (10)` are marked with the `full` modifier, disabled from selection, and rendered with a destructive red **"Penuh"** badge at the bottom of the date cell. Sundays (`date.getDay() === 0`) and past dates are also disabled.

#### 7. `HorizontalDateScroller` (`app/components/earning/horizontal-date-scroller.tsx`)
- **Purpose:** Horizontal snap-scrolling date strip (`scroll-snap-type: x mandatory`) displaying the past 30 days up to today ("Hari ini") for daily technician earnings. Automatically smooth-scrolls the selected date pill into the horizontal center of the container.

---

## 7. End-to-End User Flows & Screen Analysis

### 7.1 Flow 1: Welcome & Passwordless OTP Authentication

```mermaid
sequenceDiagram
    actor User
    participant Welcome as Welcome (/)
    participant Auth as Authentication (/auth)
    participant API as Auth API
    participant Sheet as WhatsApp Sheet

    User->>Welcome: Opens App
    Welcome->>Auth: Clicks "Masuk" or "Belum ada akun? Daftar dulu"
    Note over Auth: Step 1: EmailStep
    User->>Auth: Enters Email & clicks "Lanjut"
    Auth->>API: POST /email/send-otp
    Note over Auth: Step 2: OtpStep (30s timer + "Buka Email" shortcut)
    User->>Auth: Enters 4-digit OTP
    Auth->>API: POST /email/verify-otp
    alt Invalid OTP
        API-->>Auth: Error response
        Auth->>User: Red underline + navigator.vibrate([200])
    else Existing User (isNewUser: false)
        API-->>Auth: User profile + role
        Auth->>User: Welcome Toast & Redirect (/orders or /technician/orders)
    else New User (isNewUser: true)
        Note over Auth: Step 3: NameStep (Alphabet validation)
        User->>Auth: Enters Full Name
        Note over Auth: Step 4: PhoneStep (+62 prefix)
        Auth->>Sheet: Auto-opens after 850ms ("Pastiin nomor HP-nya nyambung ke WhatsApp ya")
        User->>Sheet: Clicks "Oke, siap"
        User->>Auth: Submits Phone Number
        Auth->>API: POST /auth/register-customer-profile
        Auth->>User: Toast & Redirect to /orders
    end
```

**Key UX Details:**
- **Unified Login/Register:** Both buttons on the Welcome page (`Masuk` and `Belum ada akun? Daftar dulu`) route to `/auth`. The backend determines whether the email belongs to an existing user or requires onboarding steps 3 (`NameStep`) and 4 (`PhoneStep`).
- **Frictionless OTP Retrieval:** `OtpStep` includes a **"Buka Email"** button that detects iOS (`message://`) or opens Gmail mobile web, plus a 30-second countdown spinner before revealing the **"Kirim Ulang"** button.
- **Haptic Error Feedback:** On OTP verification failure, `navigator.vibrate([200])` provides physical feedback on mobile devices alongside red border styling (`border-[#f34b1b]`).
- **Delayed WhatsApp Priming:** On `PhoneStep`, a bottom sheet automatically slides up after `850ms` reminding the user to enter a WhatsApp-connected number because technicians coordinate via WhatsApp.

---

### 7.2 Flow 2: Customer "AC Saya" (Property & AC Asset Inventory)

Located under `/my-ac`, `/my-ac/places/new`, and `/my-ac/places/:placeId`, this module allows customers to catalog their properties and individual AC units (persisted via `app/lib/place-storage.ts`).

```mermaid
flowchart LR
    EMPTY["MyAcEmptyState\n(Inline SVG + Escape Hatch)"] -->|"Tambah Tempat"| NEW_PLACE["NewPlaceForm\n(/my-ac/places/new)"]
    EMPTY -.->|"Pesan servis seperti biasa"| BOOK["/order/new"]
    LIST["MyAcPage\n(Saved Places List)"] -->|"Select PlaceCard"| DETAIL["PlaceDetailPage\n(/my-ac/places/:placeId)"]
    NEW_PLACE -->|"Save Place"| DETAIL
    DETAIL -->|"+ Tambah AC"| ADD_SHEET["AddAcSheet\n(Bottom Sheet)"]
    DETAIL -->|"Banner / Unit Menu"| BOOK
```

**Key UX Details:**
- **Non-Blocking Empty State (`MyAcEmptyState`):** First-time users see a custom SVG house illustration, a primary CTA (`Tambah Tempat`), and a thoughtful secondary escape hatch (*"Belum ingin mencatat AC? Pesan servis seperti biasa"*) that jumps straight to `/order/new`.
- **Visual Property Type Selector (`NewPlaceForm`):** Uses a 2-column interactive card grid for 6 property types (`Rumah`, `Kos / Apartemen`, `Kantor`, `Ruko / Toko`, `Villa`, `Lainnya`), each with a Lucide icon, description, and live character counters (`50` chars for name, `250` for location).
- **Place Detail & 2-Column Unit Grid (`PlaceDetailPage`):**
  - Displays a gradient quick-booking banner (`from-[#057895] to-[#01a2c6]`) when at least one AC unit exists.
  - Renders registered AC units in a compact 2-column grid (`PlaceAcCard`), displaying AC type icon (`Snowflake` or `AirVent`), PK capacity badge, brand, last service date, and a pulsing amber dot (`bg-amber-500 animate-pulse`) if `status === "needs_service"`.

---

### 7.3 Flow 3: 5-Step Customer Service Booking Wizard (`/order/new`)

The booking flow in `app/routes/customer/new-order.tsx` is a stateful single-page wizard that guides the customer through 5 stages before playing a full-screen Lottie celebration animation.

| Step Index | Step ID | Component | UX Interaction & Validation Rules |
| :--- | :--- | :--- | :--- |
| **Step 1** | `ac-problems` | `ProblemsStep` | Multi-select checklist of 10 common services/issues (e.g., *Cuci AC*, *AC tidak dingin*, *Air netes / bocor*) + *"Lainnya"* which dynamically reveals a free-text `Textarea`. |
| **Step 2** | `location` | `LocationStep` | Full-screen interactive Leaflet map with a bouncing center pin, debounced Nominatim search bar (`LocationSearch` scoped to Samarinda), reverse geocoding, location note sheet (`LocationNoteSheet`), and **Samarinda polygon geofencing** (`point-in-polygon`). |
| **Step 3** | `property-type` | `PropertyTypeStep` | Single-select radio cards for building type (`Rumah`, `Kost`, `Hotel`, `Kantor`, `Toko`) + dropdown `Select` for floor level (`Lantai 1` to `Lantai 20`). |
| **Step 4** | `ac-type` | `AcTypeStep` | Dynamic list of `AcUnitCard` items. Each card selects AC Type (`Split`, `Standing`, `Cassette` with WebP icons), Capacity (`0.5 PK` – `5 PK`), Brand (10 brands), and Quantity stepper (`-`/`+`). Enforces a **maximum limit of 10 total units** per order via an alert dialog (*"Wah, Banyak Banget AC-nya! 😱"*). |
| **Step 5** | `summary` | `SummaryStep` | Consolidates address, problems, notes, and AC units (with inline quantity steppers and jump-to-step edit buttons). Features a calendar drawer (`Calendar` + `CustomDay`) that fetches `/schedules/availability` and disables dates where adding the cart's units would exceed `DAILY_UNIT_LIMIT` (10). |

---

### 7.4 Flow 4: Order Tracking, Invoicing, Payment & Rating (Customer)

```mermaid
stateDiagram-v2
    [*] --> pending: Customer submits /order/new
    pending --> confirmed: Technician swipes "Terima"
    pending --> cancelled: Customer or Technician cancels
    confirmed --> technician_on_the_way: Technician swipes "Saya berangkat ke lokasi"
    technician_on_the_way --> on_working: Technician within 200m & swipes "Saya udah ketemu pelanggan"
    on_working --> waiting_payment: Technician submits Invoice
    waiting_payment --> completed: Customer pays (QRIS / VA) OR Technician confirms Cash
    completed --> [*]: Customer submits Rating (/order/:orderId/rating)
```

1. **Order Detail (`app/routes/customer/customer-order-detail.tsx`):**
   - **Active Orders (`pending`, `confirmed`, `technician_on_the_way`, `on_working`, `waiting_payment`):** Renders a background Leaflet map centered on the service location with a non-dismissible **Vaul `Drawer`** (`snapPoints={[0.4, 0.95]}`) containing `TechnicianCard` (with direct `Telepon` and `Chat` WhatsApp buttons once assigned), `ServiceAddressCard`, `AcProblemsCard`, `AcUnitsCard`, and `OrderInfoCard`.
   - **Pending Cancellation:** Customers can cancel only while `order.status === "pending"`, which opens `CancelOrderSheet` with predefined radio reasons.
   - **Invoice Ready Banner:** When `order.invoiceId` exists and the order is not yet completed, a fixed bottom bar (*"Tagihan Udah Siap!"*) prompts the user to view and pay the invoice.
2. **Invoice Detail & Payment Selection (`app/routes/customer/invoice/invoice-detail.tsx`):**
   - Displays sender (*Herdi Jaya Service*) and recipient details, itemized `Table`, an angled `InvoiceStamp` watermark (`-rotate-12`), and a **Download tagihan** button that downloads `invoice-{number}.pdf`.
   - For unpaid invoices, a bottom drawer lets the customer choose between **QRIS**, **Tunai (Cash)**, or **Virtual Account** (accordion containing BCA, BNI, BRI, Mandiri, Permata).
3. **Payment Status (`app/routes/customer/invoice/payment-status.tsx`):**
   - **Pending View:** Shows a blue loading Lottie, a live `CountdownTimer` (Hours : Minutes : Seconds) until `expiry_time`, a `PaymentDetailsCard` (displaying either the scannable QRIS code or copyable VA / Mandiri Biller Code + Bill Key), and an interactive **"💡 Lihat cara pembayaran"** drawer with bank-specific step-by-step instructions (ATM, Mobile Banking, Internet Banking).
   - **Real-Time Resolution:** Listens to Pusher events (`payment-updated` and `status-updated-customer`) to automatically transition to `SuccessPaymentView` (Love Lottie) or `FailedPaymentView` (Failure Lottie).
4. **Post-Service Rating (`app/components/orders/rating/rating-page.tsx`):**
   - Accessible from the completed order card or order detail page. Features a 5-star MUI `Rating` control, selectable tag chips, a 4,000-character feedback textarea, and a custom `Android12Switch` toggle to submit the review anonymously (*"Sembunyikan nama dari ulasan"*).

---

### 7.5 Flow 5: Technician Field Operations & Earnings

1. **Order Queue (`app/technician/order/order-list.tsx`):**
   - Organizes jobs into 3 time-horizon tabs (`Hari Ini`, `Besok`, `Mendatang`) with red numeric count badges.
   - Automatically checks and prompts for both Geolocation (`EnableLocationSheet`) and Push Notification (`NotificationPermissionSheet`) permissions on mount.
2. **Daily Dispatch Map (`app/routes/technician/map.tsx`):**
   - Displays a full-screen map (`93vh`) showing the technician's live GPS position (`blueDotIcon`), permanent interactive tooltips above every customer pin (`{Customer Name} - {totalUnits} unit`), and **OSRM driving route polylines** (`#057895`) connecting the technician to each job.
3. **Active Job Control Center (`app/routes/technician/technician-order-summary.tsx`):**
   - Combines a live route map (`72vh`) with a 3-tier snap drawer (`snapPoints={[0.32, 0.5, 0.95]}`).
   - Floating action buttons above the drawer provide **Back**, **Petunjuk arah** (opens a bottom sheet to choose between **Motor (`two-wheeler`)** or **Mobil (`driving`)** before launching Google Maps Directions), and **Center GPS** (`fitBounds`).
   - **200-Meter Geofence Guard:** When transitioning from `technician_on_the_way` to `on_working` (*"Saya udah ketemu pelanggan"*), the app calculates the Haversine distance between `technicianPosition` and `serviceLocationPosition`. If the technician is further than `200 meters` (`SERVICE_RADIUS_METERS`), the action is blocked with a toast: *"Masih sekitar {distance} dari lokasi. Coba lebih dekat."*
4. **Invoice Creation (`app/routes/technician/invoice/invoice-create.tsx`):**
   - Allows technicians to build an itemized bill using `InvoiceItemDialog` (which auto-formats unit prices into Indonesian Rupiah `Rp` as the technician types). Includes edit/delete row actions and a confirmation bottom sheet before sending to the customer.
5. **Earnings Dashboard (`app/routes/technician/earning/earning.tsx` & `earning-history.tsx`):**
   - Segmented period switcher (`Harian`, `Mingguan`, `Bulanan`) paired with either `HorizontalDateScroller` (daily) or week/month chevron steppers.
   - Displays a 2x2 Order Summary grid (`Selesai`, `Dibatalkan`, `Terlewat`, `Total pesanan`), a total earnings breakdown (`Bayar tunai` vs `Bayar transfer`), and drill-down into `EarningHistory` (`Selesai`, `Dibatalkan`, `Terlewat` tabs with encouraging empty states).

---

## 8. Geospatial, Real-Time & PWA UX Patterns

### 8.1 Geospatial UX Architecture
- **Service Area Polygon Validation (`app/common/geo-data.ts` & `location-step.tsx`):**
  - Renders a semi-transparent green polygon over Samarinda on the customer's location picker map.
  - Whenever the map is dragged, `pointInPolygon([lng, lat], samarindaServiceArea)` validates the coordinates in real time. Dragging outside Samarinda replaces the address card with a red warning banner (*"Di Luar Area Layanan"*) and disables the "Lanjut" button.
- **Dynamic Zoom Scaling (`technician-order-summary.tsx`):**
  - Automatically computes map zoom level (`13` to `18`) based on Haversine distance between the technician and customer (`<500m -> zoom 18`, `<1km -> zoom 17`, etc.).
- **Battery-Conscious GPS Tracking (`use-technician-location.ts`):**
  - Continuous `navigator.geolocation.watchPosition` is only active on `TechnicianMapPage` and when `order.status === "technician_on_the_way"`, and is automatically cleared on unmount or status change.

### 8.2 Real-Time Synchronization & Push Notifications
- **Pusher Channels:**
  - Customer screens subscribe to `order-${orderId}-customer` (`status-updated-customer`, `payment-updated`).
  - Technician screens subscribe to `order-${orderId}-technician` (`status-updated-technician`).
  - Events automatically refetch order/invoice/payment state and display a dark rounded Sonner toast at the top-center of the screen.
- **Service Worker & Web Push (`app/root.tsx`, `use-notification-permission.ts`):**
  - Registers `/service-worker.js` with VAPID push subscription (`/push-subscriptions`).
  - Listens for `NOTIFICATION_CLICK` messages from the Service Worker to automatically mark notifications as read (`POST /notifications/:id/read`).

### 8.3 Offline & PWA Installation UX
- **`OfflineSheet` (`app/components/offline-sheet.tsx`):** Bound to `window` `online`/`offline` events in `root.tsx`. When connectivity drops, a non-dismissible bottom sheet (`onInteractOutside` and `onEscapeKeyDown` prevented) informs the user and automatically closes as soon as connectivity returns.
- **`InstallPwaSheet` (`app/components/install-pwa-sheet.tsx`):** Captures `beforeinstallprompt` via `usePwaInstall()` and presents a friendly install prompt (*"Pasang Cdingin di HP, yuk!"*) `1500ms` after the customer lands on `/orders`.

---

## 9. UI/UX Audit: Strengths, Inconsistencies & Recommendations

### 9.1 Key UI/UX Strengths
1. **Exceptional Local Context & Copywriting:** The interface feels tailor-made for Indonesian users, avoiding robotic translations and reducing user anxiety during waiting, payment, and cancellation flows.
2. **Field-Tested Technician Ergonomics:** Features like the 80%-threshold `SwipeButton`, 200m proximity verification, one-tap WhatsApp/Cellular call sheet, and two-wheeler vs. four-wheeler Google Maps deep-linking directly address real-world field service challenges.
3. **Proactive Error Prevention:** Real-time polygon geofencing, 10-unit daily capacity calendar badges (`Penuh`), and WhatsApp number reminders prevent invalid orders before they reach the backend.

### 9.2 Identified UI/UX Inconsistencies & Technical Debt

| # | Area | Finding & Exact File Reference | UX / Engineering Impact | Recommended Fix |
| :- | :--- | :--- | :--- | :--- |
| **1** | **Wizard Step Order & Unused Stepper** | In `app/routes/customer/new-order.tsx` (L34–51), `steps` is ordered `["ac-problems", "location", "property-type", "ac-type", "summary"]`, whereas `stepDetails` is ordered `ac-type` before `property-type`. Furthermore, `app/components/ui/stepper.tsx` is implemented but never rendered in `NewOrder`, and the `Header` is hidden on `location`, `ac-type`, and `property-type` steps (L328). | Users have no visual progress indicator across the 5 booking steps, and `ac-type` / `property-type` lack a top `Header` title. | Render `<Stepper>` or a unified step progress bar in `NewOrder`, align `stepDetails` order with `steps`, and show a consistent `Header` on `property-type` and `ac-type`. |
| **2** | **Duplicate DOM Rendering on Active Order Detail** | In `app/routes/customer/customer-order-detail.tsx` (L165–281 vs. L285–364), when `isOrderActive` is `true`, the component renders the Map + Vaul `Drawer` containing the order cards, **and** unconditionally renders the non-active order detail cards again below the map (L285+). | Causes unnecessary DOM duplication, extra page scroll height behind the fixed drawer, and duplicate `TechnicianCard` instances. | Wrap lines 285–364 in `{!isOrderActive && ( ... )}` so the static layout only renders for `completed` or `cancelled` orders. |
| **3** | **Food-Delivery Tags on Rating Page** | In `app/components/orders/rating/rating-page.tsx` (L17–24), `RATING_TAGS` contains food-delivery attributes: `Kesegaran ❄️`, `Rasa 😋`, `Porsi 🍽️`, `Kebersihan ✨`, `Kemasan 📦`, `Kualitas 🏆`. | Breaks domain immersion when rating an AC technician or customer. | Replace `RATING_TAGS` with AC servicing attributes (e.g., *Ketepatan Waktu ⏱️*, *Kerapihan Kerja ✨*, *Keramahan 😊*, *AC Dingin Maksimal ❄️*, *Harga Sesuai 💰*). |
| **4** | **Disconnected "AC Saya" & Booking Wizard** | In `app/routes/customer/my-ac/place-detail.tsx` (L131–134, L247), clicking *"Pesan Servis Sekarang"* or *"Pesan Servis"* on a saved AC unit navigates to `/order/new` without passing the place's address, property type, or AC unit details. | Customers who cataloged their AC units in *AC Saya* still have to re-enter their location, property type, and AC units manually in `/order/new`. | Pass `placeId` / `unitId` via URL query params (`/order/new?placeId=...&unitId=...`) or router state to pre-populate `NewOrder`'s `formData`. |
| **5** | **Dual UI Library Overlap (MUI v7 + Shadcn/Radix)** | Both `@mui/material` and `@radix-ui/*` / `vaul` are used interchangeably for `Button`, `Dialog`, `Drawer`, `Accordion`, and `Spinner`/`CircularProgress`. Developers frequently have to write `!font-[Rubik] normal-case` to override MUI's uppercase button defaults. | Increases bundle size and creates subtle visual differences in button border radii (`rounded-xs`, `rounded-sm`, `rounded-md`, `rounded-full`), dialog backdrops, and typography. | Configure `textTransform: "none"` globally in `rubikTheme` (`app/root.tsx`) and standardize on Shadcn/Radix + Vaul for overlays while reserving MUI for specialized controls (`Rating`, `BottomNavigation`) or migrating fully to one system. |
| **6** | **Dark Mode Token Mismatch** | `app/app.css` defines `.dark` theme tokens and `@media (prefers-color-scheme: dark)`, while nearly all page containers and cards hardcode `bg-white`, `bg-gray-50`, and `text-gray-800`. | On devices with OS dark mode enabled, `html/body` may switch to dark backgrounds while unstyled text or transparent containers lose contrast. | Lock `color-scheme: light` until dark mode is systematically applied using semantic tokens (`bg-background`, `bg-card`, `text-foreground`). |
| **7** | **Viewport Zoom & Accessibility** | `app/root.tsx` (L119–121) includes a duplicate `<meta name="viewport">` tag with `user-scalable=no`. Several icon buttons (`authentication.tsx` back button, `location-step.tsx` note button) lack `aria-label` attributes. | Prevents visually impaired users from pinch-zooming text (WCAG 1.4.4) and reduces screen-reader usability. | Remove the duplicate `user-scalable=no` viewport meta tag (rely on `touch-action: manipulation` where needed) and add descriptive Indonesian `aria-label` attributes to all icon-only buttons. |
| **8** | **Local Font Face Declaration** | `app/fonts.css` defines `src: url('/public/fonts/');` pointing to a directory rather than a specific `.woff2`/`.ttf` file, relying on the Google Fonts stylesheet in `app/root.tsx` to load Rubik. | Produces a failed network/CSS font-face parse for the local fallback when offline. | Point `app/fonts.css` to the actual font file path (or remove `fonts.css` and precache the Google Font in Workbox). |
