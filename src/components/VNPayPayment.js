import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './VNPayPayment.css';

const VietQRPayment = ({ amount, accountNo, bankId, accountName, addInfo, invoiceIds, onSuccess, onClose }) => {
    const [loading, setLoading] = useState(false);
    const [qrUrl, setQrUrl] = useState('');
    const [error, setError] = useState('');
    const [step, setStep] = useState('getqr');

    console.log('Props invoiceIds nhận được:', invoiceIds);

    useEffect(() => {
        const fetchQR = async () => {
            setLoading(true);
            setError('');
            try {
                const response = await axios.post('https://localhost:44394/api/VietQR/CreateQR', {
                    bankId,
                    accountNo,
                    accountName,
                    amount,
                    addInfo
                });
                if (response.data && response.data.success && response.data.qrImageUrl) {
                    setQrUrl(response.data.qrImageUrl);
                } else {
                    setError(response.data.message || 'Không thể lấy mã QR VietQR');
                }
            } catch (err) {
                setError('Lỗi kết nối server hoặc backend');
            } finally {
                setLoading(false);
            }
        };
        fetchQR();
    }, [amount, accountNo, bankId, accountName, addInfo]);

    // Xác nhận đã thanh toán (gọi backend update Paid)
    const handleConfirmPaid = async () => {
        setLoading(true);
        setError('');
        // Thêm log để kiểm tra dữ liệu gửi lên backend
        console.log('Gửi lên backend:', {
            InvoiceID: invoiceIds,
            Status: 'Đã thanh toán',
            InvoiceDate: new Date(),
            Amount: amount
        });
        try {
            // Gọi API update hóa đơn
            const response = await axios.post('https://localhost:44394/api/Invoice/suaHoaDon', {
                InvoiceID: invoiceIds, // <-- luôn truyền đúng danh sách hóa đơn cần thanh toán
                Status: 'Đã thanh toán',
                InvoiceDate: new Date(),
                Amount: amount
            });
            if (response.data === true) {
                if (onSuccess) onSuccess();
                setStep('done');
            } else {
                setError('Không thể cập nhật trạng thái hóa đơn!');
            }
        } catch (err) {
            setError('Lỗi xác nhận thanh toán!');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="vnpay-payment-overlay" onClick={onClose}>
            <div className="vnpay-payment-modal" onClick={e => e.stopPropagation()}>
                <div className="vnpay-payment-header" style={{ position: 'relative' }}>
                    <h3>Thanh toán qua VietQR</h3>
                    <button className="simple-close-btn" style={{ position: 'absolute', top: 16, right: 18 }} onClick={onClose} aria-label="Đóng">×</button>
                </div>
                <div className="vnpay-payment-content">
                    {loading && <div>Đang tải...</div>}
                    {error && <div className="error-message">{error}</div>}
                    {!loading && !error && step === 'getqr' && (
                        <>
                            <div style={{ textAlign: 'center' }}>
                                {qrUrl && <img src={qrUrl} alt="QR VietQR" style={{ width: 220, height: 220, margin: 16 }} />}
                                <div style={{ fontWeight: 600, margin: 8 }}>{amount.toLocaleString('vi-VN')} VNĐ</div>
                                <div style={{ color: '#888', marginBottom: 16 }}>Quét mã QR bằng app ngân hàng hỗ trợ VietQR</div>
                                <button className="pay-vnpay-btn" onClick={handleConfirmPaid}>Tôi đã thanh toán</button>
                            </div>
                        </>
                    )}
                    {step === 'done' && (
                        <div style={{ textAlign: 'center', color: 'green', fontWeight: 600 }}>
                            Đã xác nhận thanh toán thành công!
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VietQRPayment; 