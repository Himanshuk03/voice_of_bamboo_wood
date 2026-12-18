Voice of Bamboo Wood - Frontend
Frontend code for my Voice of Bamboo Wood project (a multi-vendor flute store and classical flute learning platform).

What I Used
React.js with Vite

Redux Toolkit

React Router

Axios

HTML, CSS, Bootstrap

Razorpay Checkout (loadRazorpay.js)

Main Folders (frontend/src)
components/ - ReturnPolicy.jsx, OptionsPicker, Flash

features/orders/ - orderService.js, orderSlice.js, orderThunks.js

pages/ - Checkout.jsx, seller/BranchFinder.jsx, seller/SellerOrders.jsx

utils/ - fluteOptions.js, imageUrl.js, indiaLocations.js, loadRazorpay.js, useBuy.js

App.jsx, index.css

Features Done So Far
Separate views for Candidate, Seller, and Admin

Flute option selection (holding style, thread colors, Natural Knot Bamboo / Artificial Cork)

Optional custom name engraving on flutes (max 15 characters)

Cart for both guests and logged-in users

Checkout page with shipping address, optional UPI ID field, and Razorpay popup

My Orders page for candidates and Order Requests page for sellers (SellerOrders.jsx)

Bank → State → District → Branch IFSC finder (BranchFinder.jsx)

Return policy section (ReturnPolicy.jsx)