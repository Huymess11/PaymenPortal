import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import './PaymentMethod.css';
import qrImage from '../assets/qrcode.png';
import VietQRPayment from './VNPayPayment';
import axios from 'axios';
import vnpayLogo from '../assets/vnpay-logo.png';
import { useToast } from '../ToastContext';

const PaymentMethod = ({ totalAmount = 0, showQR, setShowQR, studentId = '', unpaidFeeIds = [] }) => {
    const { showToast } = useToast();
    const [showQRLocal, setShowQRLocal] = useState(false);
    const [showVietQRModal, setShowVietQRModal] = useState(false);

    // Thông tin tài khoản nhận tiền VietQR (bạn thay bằng thông tin thật)
    const vietqrAccountNo = '0988862237'; // Số tài khoản nhận tiền
    const vietqrBankId = 'mb'; // Mã ngân hàng VietQR.io (mb, vcb, bidv, ...)
    const vietqrAccountName = 'PHAM QUANG HUY'; // Tên chủ tài khoản IN HOA, không dấu
    const vietqrAddInfo = `Thanh toan hoc phi - ${studentId}`;

    // Lắng nghe showQR từ App.js
    useEffect(() => {
        if (showQR) setShowQRLocal(true);
    }, [showQR]);


    const handlePay = async () => {
        if (totalAmount <= 0) {
            showToast('Không có khoản nợ cần thanh toán!', 'warning');
            return;
        }
        // Luôn gọi VNPAY
        try {
            const response = await axios.post('https://localhost:44394/api/VNPay/CreatePaymentUrl', {
                amount: totalAmount,
                orderInfo: `Thanh toán học phí cho sinh viên ${studentId}`,
                invoiceIds: unpaidFeeIds,
                studentId
            });
            if (response.data && response.data.success && response.data.paymentUrl) {
                localStorage.setItem('studentId', studentId);
                showToast('Bạn sắp thanh toán các hóa đơn: ' + unpaidFeeIds.join(", "), 'info');
                window.location.href = response.data.paymentUrl;
            } else {
                showToast('Không thể tạo URL thanh toán VNPAY! ' + (response.data && response.data.message ? response.data.message : ''), 'error');
            }
        } catch (err) {
            showToast('Không thể tạo URL thanh toán VNPAY!', 'error');
        }
    };

    const handleCloseQR = () => {
        setShowQRLocal(false);
        setShowQR && setShowQR(false);
    };

    const handleVietQRSuccess = () => {
        setShowVietQRModal(false);
        // Refresh data sau khi thanh toán thành công
        window.location.reload();
    };

    const qrPopup = showQRLocal ? ReactDOM.createPortal(
        <div className="qr-container" onClick={handleCloseQR}>
            <div className="qr-code" onClick={e => e.stopPropagation()}>
                <img src={qrImage} alt="QR Code" className="qr-image" />
                <p className="qr-text">Quét mã QR để thanh toán</p>
                <p className="qr-amount">{totalAmount.toLocaleString('vi-VN')} VNĐ</p>
                <button className="close-btn" onClick={handleCloseQR}>Đóng</button>
            </div>
        </div>,
        document.body
    ) : null;

    const vietqrModal = showVietQRModal ? ReactDOM.createPortal(
        <VietQRPayment
            amount={totalAmount}
            accountNo={vietqrAccountNo}
            bankId={vietqrBankId}
            accountName={vietqrAccountName}
            addInfo={vietqrAddInfo}
            invoiceIds={unpaidFeeIds}
            onSuccess={handleVietQRSuccess}
            onClose={() => setShowVietQRModal(false)}
        />,
        document.body
    ) : null;

    return (
        <div className="payment-method" style={{ maxWidth: 370, margin: '0 auto', background: 'rgba(20,20,20,0.92)', borderRadius: 18, boxShadow: '0 4px 24px #0002', padding: 36, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: 22, color: '#fff', marginBottom: 18, textAlign: 'center', letterSpacing: 1, textTransform: 'capitalize' }}>
                Thanh toán học<br />phí qua VNPay
            </div>
            <img
                src={vnpayLogo}
                alt="VNPay"
                style={{ width: 120, height: 120, borderRadius: 18, background: '#fff', marginBottom: 32, boxShadow: '0 2px 12px #1890ff22', objectFit: 'contain', border: '1.5px solid #e0e0e0' }}
                draggable={false}
            />
            <button
                className="pay-btn"
                onClick={handlePay}
                style={{ width: '100%', padding: '18px 0', fontSize: 20, fontWeight: 700, background: 'linear-gradient(90deg,#1890ff,#1e90ff)', color: '#fff', border: 'none', borderRadius: 12, boxShadow: '0 2px 12px #1890ff33', transition: 'background 0.2s', cursor: 'pointer', marginTop: 8 }}
            >
                Thanh toán
            </button>
            {qrPopup}
            {vietqrModal}
        </div>
    );
};

export default PaymentMethod; 