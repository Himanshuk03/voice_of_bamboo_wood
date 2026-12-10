const PUBLIC_LINKS = [
  { label: "About Us", to: "/" },
  { label: "Buy Flutes", to: "/buy" },
  { label: "Courses", to: "/courses" },
  { label: "History Of Flute", to: "/history" },
  { label: "Get Help", to: "/help" },
];

export const MENU_LINKS = {
  GUEST: [
    ...PUBLIC_LINKS,
    { label: "Get Demo", action: "demo" },
    { label: "Become a Seller", action: "seller" },
  ],
  CANDIDATE: PUBLIC_LINKS,
  SELLER: [
    { label: "About Us", to: "/" },
    { label: "My Product List", to: "/seller/products" },
    { label: "Get Help", to: "/help" },
  ],
  ADMIN: [
    { label: "Sellers", to: "/admin/sellers" },
    { label: "Candidates", to: "/admin/candidates" },
    { label: "Demo-Requests", to: "/admin/demos" },
    { label: "Seller-Approval-Requests", to: "/admin/approvals" },
    { label: "Product-Approval-Requests", to: "/admin/product-approvals" },
    { label: "Flute-Products", to: "/admin/products" },
    { label: "Flute-Orders", to: "/admin/orders" },
  ],
};

export const PROFILE_LINKS = {
  CANDIDATE: [
    { label: "My Profile", to: "/my-profile" },
    { label: "My Cart", to: "/my-cart" },
    { label: "My Orders", to: "/my-orders" },
  ],
  SELLER: [
    { label: "My Profile", to: "/seller/profile" },
    { label: "Order Requests", to: "/seller/orders" },
    { label: "My Earnings", to: "/seller/earnings" },
  ],
  ADMIN: [{ label: "My Profile", to: "/admin/profile" }],
};
