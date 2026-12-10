import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { openLogin, setPendingCart, setFlash } from '../app/uiSlice';
import { addToCart } from '../features/cart/cartThunks';
import { fetchProducts } from '../features/products/productThunks';

// Add to Cart and Buy Now both: add the flute to the cart, then open My Cart.
export default function useBuy() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector((s) => s.auth);
    const [busyId, setBusyId] = useState(null);

    const buy = async (product, options = {}, quantity = 1) => {
        const payload = { product_id: product.id, quantity, ...options };

        if (!user) {
            // Remember the flute. It is added automatically after login or registration.
            dispatch(setPendingCart(payload));
            dispatch(openLogin());
            return;
        }
        if (user.role !== 'CANDIDATE') {
            dispatch(setFlash({ type: 'error', text: 'Only candidate accounts can buy flutes. Please login with a candidate account.' }));
            return;
        }

        setBusyId(product.id);
        try {
            await dispatch(addToCart(payload)).unwrap();
            dispatch(setFlash({ type: 'success', text: `"${product.name}" added to your cart.` }));
            navigate('/my-cart');
        } catch (message) {
            dispatch(setFlash({ type: 'error', text: message }));
            dispatch(fetchProducts({ silent: true })); // stock may have changed, refresh the list
        } finally {
            setBusyId(null);
        }
    };

    return { buy, busyId };
}