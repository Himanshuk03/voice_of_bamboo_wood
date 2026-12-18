# Voice of Bamboo Wood

A full-stack multi-vendor e-commerce and classical flute learning platform built with **React + Redux Toolkit** on the frontend and **Node.js + Express + PostgreSQL** on the backend, supporting **Candidate**, **Seller**, and **Admin** workflows.

---

## Tech Stack & Key Tools

* **Frontend:** React.js, Vite, Redux Toolkit, Axios, React Router, HTML5, CSS3, Bootstrap
* **Backend:** Node.js, Express.js, JWT Authentication, Joi (request validation), Multer (file uploads), `csv-parse` (data import scripts)
* **Database:** PostgreSQL (`voice_of_bamboo_wood_db`) managed via `psql` and `pgAdmin 4`
* **Payments & Integrations:** Razorpay checkout & order/payment tracking (in active completion)
* **Dev & Testing Workflow:** Git & GitHub, VS Code, Postman, and inline Node.js / `cmd` verification scripts

---

## Project Structure (`voice_of_bamboo_wood`)

```text
voice_of_bamboo_wood/
├── backend/
│   ├── data/                  # Local imported datasets (e.g., IFSC.csv — git-ignored)
│   ├── migrations/            # SQL schema and feature migrations (009–013+)
│   ├── scripts/               # Utility/import scripts (e.g., importIfsc.js -> npm run import:ifsc)
│   └── src/
│       ├── repositories/      # Database query layer (e.g., cart.repository.js)
│       ├── services/          # Business logic (e.g., cart.service.js)
│       └── validators/        # Joi schemas & validation rules (e.g., cart.validator.js) ..... and other more files etc.
└── frontend/
    └── src/
        ├── components/        # Reusable UI (OptionsPicker, ReturnPolicy, Flash, carousel/cards)
        ├── features/          # Redux slices & async thunks (auth, cart, orders, products)
        ├── pages/             # Route views (ProductDetail, MyCart, Checkout, SellerOrders, etc.)
        └── utils/             # Helpers (fluteOptions.js, imageUrl.js, useBuy.js, loadRazorpay.js) ..... and other more files etc.
