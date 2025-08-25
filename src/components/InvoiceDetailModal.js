import React from 'react';
import ReactDOM from 'react-dom';
import './InvoiceDetailModal.css';

const InvoiceDetailModal = ({ invoice, onClose }) => {
    if (!invoice) return null;
    return ReactDOM.createPortal(
        <div className="invoice-modal-overlay" onClick={onClose}>
            <div className="invoice-modal" onClick={e => e.stopPropagation()}>
                <div className="invoice-modal-header">
                    <span className="invoice-modal-title">PHIẾU ĐÓNG TIỀN</span>
                </div>
                <div className="invoice-modal-content">
                    <div><b>Mã hóa đơn:</b> {invoice.id}</div>
                    <div><b>Số tiền:</b> {invoice.amount ? invoice.amount.toLocaleString('vi-VN') + ' VNĐ' : '-'}</div>
                    <div><b>Nội dung:</b> Đóng học phí</div>
                    <div><b>Ngày tạo:</b> {invoice.createdAt ? new Date(invoice.createdAt).toLocaleString('vi-VN') : '-'}</div>
                    <div><b>Trạng thái:</b> {invoice.paid ? 'Đã thanh toán' : 'Chờ thanh toán'}</div>
                </div>
                <div className="invoice-modal-footer">
                    <button className="close-btn" onClick={onClose}>Đóng</button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default InvoiceDetailModal; 