import api from '../api/axiosInstance';

export const openCheque = async (path) => {
    const w = window.open('', '_blank'); // opened first so the browser does not block it
    try {
        const res = await api.get(path, { responseType: 'blob' });
        const url = URL.createObjectURL(res.data);
        if (w) w.location.href = url;
        else window.open(url, '_blank');
    } catch {
        if (w) w.close();
        window.alert('Could not open the cheque image.');
    }
};