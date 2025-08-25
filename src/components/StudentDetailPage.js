import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Header from './Header';
import StudentInfo from './StudentInfo';
import PaymentMethod from './PaymentMethod';
import InvoiceTable from './InvoiceTable';
import FeeModal from './FeeModal';
import vnpayLogo from '../assets/vnpay.png';
import qrcodeLogo from '../assets/qrcode.png';
import background from '../assets/bg.jpg';
import { useToast } from '../ToastContext';

function NoticeMarquee() {
    const [notices, setNotices] = useState([]);

    useEffect(() => {
        axios.get('https://localhost:44394/api/Notice/danhSachThongBao')
            .then(res => {
                let arr = Array.isArray(res.data) ? res.data : Object.values(res.data);
                setNotices(arr);
            });
    }, []);

    if (!notices.length) return null;

    // Ghép các Content thành 1 chuỗi dài, mỗi thông báo cách nhau bởi nhiều khoảng trắng
    const text = notices.map(n => n.Content).join('     '); // 5 khoảng trắng
    const doubleText = text + '     ' + text; // lặp lại 2 lần
    // Tính duration động, tối thiểu 18s
    const duration = Math.max(18, doubleText.length / 10);

    return (
        <div style={{
            width: '100%',
            background: '#2196f3', // xanh nút Thanh toán
            color: '#fff', // chữ trắng cho nổi bật
            padding: '8px 0',
            position: 'fixed',
            top: 80,
            left: 0,
            overflow: 'hidden',
            zIndex: 200,
            minHeight: 36,
            display: 'flex',
            alignItems: 'center',
            borderBottom: '2px solid #1565c0',
        }}>
            <span style={{ marginLeft: 18, marginRight: 12, fontSize: 22 }}>📢</span>
            <div style={{ flex: 1, overflow: 'hidden', position: 'relative', height: 24 }}>
                <div style={{
                    display: 'inline-block',
                    whiteSpace: 'nowrap',
                    animation: `marquee ${duration}s linear infinite`,
                    fontSize: 16,
                    fontStyle: 'italic',
                }}>
                    {doubleText}
                </div>
            </div>
            <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
        </div>
    );
}

export { NoticeMarquee };

const StudentDetailPage = () => {
    const { studentId } = useParams();
    const [student, setStudent] = useState({ studentId: '', name: '', debt: '0 VNĐ' });
    const [methods] = useState([
        { id: 'qr', name: 'QRPay', logo: qrcodeLogo },
        { id: 'vnpay', name: 'VNPAY', logo: vnpayLogo },
    ]);
    const [selectedMethod, setSelectedMethod] = useState('vnpay');
    const [invoices, setInvoices] = useState([]);
    const [feeModalOpen, setFeeModalOpen] = useState(false);
    const [fees, setFees] = useState([]);
    const [selectedFeeIds, setSelectedFeeIds] = useState([]);
    const [loadingFees, setLoadingFees] = useState(false);
    const [showQR, setShowQR] = useState(false);
    const [qrAmount, setQrAmount] = useState(0);
    const { showToast } = useToast();

    useEffect(() => {
        if (feeModalOpen && studentId) {
            setLoadingFees(true);
            axios.get(`https://localhost:44394/api/Invoice/layThongTinHoaDonTheoMaHocVien`, {
                params: { studentId }
            })
                .then(res => {
                    const data = Array.isArray(res.data) ? res.data : [];
                    const unpaidFees = data.filter(inv => inv.Status !== 'Đã thanh toán').map(inv => ({
                        id: inv.InvoiceID,
                        name: inv.course_name,
                        type: 'Học phí',
                        amount: Number(inv.Amount)
                    }));
                    setFees(unpaidFees);
                    setSelectedFeeIds(unpaidFees.map(fee => fee.id));
                    setLoadingFees(false);
                })
                .catch(() => {
                    setFees([]);
                    setSelectedFeeIds([]);
                    setLoadingFees(false);
                    showToast('Không thể lấy dữ liệu khoản phí!', 'error');
                });
        }
    }, [feeModalOpen, studentId]);

    useEffect(() => {
        if (studentId) {
            axios.get(`https://localhost:44394/api/Invoice/layThongTinHoaDonTheoMaHocVien`, {
                params: { studentId }
            })
                .then(response => {
                    const data = response.data || [];
                    let name = '';
                    let totalDebt = 0;
                    if (Array.isArray(data) && data.length > 0) {
                        name = data[0].FullName || data[0].StudentName || '';
                        totalDebt = data.filter(inv => inv.Status !== 'Đã thanh toán').reduce((sum, inv) => sum + Number(inv.Amount), 0);
                    }
                    setStudent({
                        studentId,
                        name,
                        debt: totalDebt > 0 ? totalDebt.toLocaleString('vi-VN') + ' VNĐ' : '0 VNĐ',
                    });
                    const mappedInvoices = Array.isArray(data)
                        ? data.map(inv => ({
                            id: inv.InvoiceID,
                            semesterId: inv.course_name,
                            createdAt: inv.InvoiceDate,
                            paidAt: inv.DueDate,
                            amount: inv.Amount,
                            paid: inv.Status === 'Đã thanh toán',
                            status: inv.Status
                        }))
                        : [];
                    setInvoices(mappedInvoices);
                })
                .catch(() => {
                    setStudent({ studentId, name: '', debt: '0 VNĐ' });
                    setInvoices([]);
                    showToast('Không thể lấy dữ liệu hóa đơn!', 'error');
                });
        }
    }, [studentId]);

    const handleSelectFee = (id) => {
        setSelectedFeeIds(prev => prev.includes(id) ? prev.filter(feeId => feeId !== id) : [...prev, id]);
    };

    const handlePayFees = async (selectedIds) => {
        if (!selectedIds || selectedIds.length === 0) {
            showToast('Không có khoản phí nào cần thanh toán!', 'warning');
            return;
        }
        try {
            const response = await axios.post('https://localhost:44394/api/VNPay/CreatePaymentUrl', {
                amount: fees.filter(fee => selectedIds.includes(fee.id)).reduce((sum, fee) => sum + Number(fee.amount), 0),
                orderInfo: `Thanh toán học phí cho sinh viên ${studentId}`,
                invoiceIds: selectedIds,
                studentId
            });
            if (response.data && response.data.success && response.data.paymentUrl) {
                localStorage.setItem('studentId', studentId);
                showToast('Bạn sắp thanh toán các hóa đơn: ' + selectedIds.join(", "), 'info');
                window.location.href = response.data.paymentUrl;
            } else {
                showToast('Không thể tạo URL thanh toán VNPAY! ' + (response.data && response.data.message ? response.data.message : ''), 'error');
            }
        } catch (err) {
            showToast('Không thể tạo URL thanh toán VNPAY!', 'error');
        }
    };

    const unpaidFeeIds = invoices.filter(inv => inv.status !== 'Đã thanh toán').map(inv => inv.id);

    return (
        <div className="app" style={{ backgroundImage: `url(${background})` }}>
            <Header />
            <NoticeMarquee />
            <div className="main-content">
                <div className="left-panel panel-box">
                    <StudentInfo
                        studentId={studentId}
                        name={student.name}
                        debt={student.debt}
                        onDebtClick={() => setFeeModalOpen(true)}
                    />
                </div>
                <div className="right-panel panel-box">
                    <PaymentMethod
                        totalAmount={qrAmount > 0 ? qrAmount : Number(student.debt.replace(/[^\d]/g, ''))}
                        showQR={showQR}
                        setShowQR={setShowQR}
                        unpaidFeeIds={unpaidFeeIds}
                        studentId={studentId}
                    />
                </div>
            </div>
            <div className="bottom-panel">
                <InvoiceTable invoices={invoices} />
            </div>
            <FeeModal
                open={feeModalOpen}
                onClose={() => setFeeModalOpen(false)}
                fees={fees}
                selected={selectedFeeIds}
                onSelect={handleSelectFee}
                onPay={handlePayFees}
                loading={loadingFees}
            />
        </div>
    );
};

export default StudentDetailPage; 