import React, { useEffect, useState } from 'react';
import './InvoiceTable.css';
import InvoiceDetailModal from './InvoiceDetailModal';
import VNPayPayment from './VNPayPayment';
import { useLocation, useNavigate } from 'react-router-dom';

const InvoiceTable = ({ invoices }) => {
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const location = useLocation();
    const navigate = useNavigate();

    const handleRowClick = (invoice) => {
        setSelectedInvoice(invoice);
    };

    const handleClose = () => {
        setSelectedInvoice(null);
    };

    useEffect(() => {
        // Nếu muốn tự động fetch lại hóa đơn khi thanh toán xong
        // fetchInvoices();
        if (location.state && location.state.payment === "success") {
            alert("Thanh toán thành công! Danh sách hóa đơn đã được cập nhật.");
            navigate("/", { replace: true, state: {} });
        }
        if (location.state && location.state.payment === "fail") {
            alert("Thanh toán thất bại!");
            navigate("/", { replace: true, state: {} });
        }
        // eslint-disable-next-line
    }, []);

    return (
        <div className="invoice-table">
            <h2>Danh sách hóa đơn</h2>
            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Mã hóa đơn</th>
                            <th>Tên khóa học</th>
                            <th>Ngày thanh toán</th>
                            <th>Số tiền (VNĐ)</th>
                            <th>Trạng thái</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices && invoices.length > 0 ? (
                            invoices.map((invoice) => (
                                <tr key={invoice.id} onClick={() => handleRowClick(invoice)} style={{ cursor: 'pointer' }}>
                                    <td>{invoice.id}</td>
                                    <td>{invoice.semesterId}</td>
                                    <td>{invoice.paidAt ? new Date(invoice.paidAt).toLocaleDateString('vi-VN') : '-'}</td>
                                    <td className="amount">{Number(invoice.amount).toLocaleString('vi-VN')} VNĐ</td>
                                    <td>
                                        <span className={`status ${invoice.status === 'Đã thanh toán' ? 'paid' : 'unpaid'}`}>{invoice.status}</span>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} style={{ textAlign: 'center', padding: 24, color: '#888' }}>
                                    Không có hóa đơn nào để hiển thị.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {selectedInvoice && (
                <InvoiceDetailModal invoice={selectedInvoice} onClose={handleClose} />
            )}
        </div>
    );
};

export default InvoiceTable; 