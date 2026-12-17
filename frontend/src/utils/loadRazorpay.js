let loading = null;

// When someone is about to pay,Loads Razorpay's checkout script only once.
export const loadRazorpay = () => {
    if (window.Razorpay) return Promise.resolve(true);
    if (!loading) {
        loading = new Promise((resolve) => {
            const s = document.createElement('script');
            s.src = 'https://checkout.razorpay.com/v1/checkout.js';
            s.onload = () => resolve(true);
            s.onerror = () => {
                loading = null;
                resolve(false);
            };
            document.body.appendChild(s);
        });
    }
    return loading;
};