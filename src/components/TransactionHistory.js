import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './TransactionHistory.css';

const TransactionHistory = ({ studentId, onClose }) => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (studentId) {
            loadTransactionHistory();
        }
    }, [studentId]);

    const loadTransactionHistory = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await axios.get(`https://localhost:44394/api/VNPay/GetTransactionHistory`, {
                params: { studentId }
            });

            if (response.data.success) {
                setTransactions(response.data.transactions || []);
            } else {
                setError(response.data.message || 'Không thể tải lịch sử giao dịch');
            }
        } catch (error) {
            setError('Lỗi kết nối server');
            console.error('Transaction history error:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'COMPLETED':
                return <span className="status-badge completed">Thành công</span>;
            case 'PENDING':
                return <span className="status-badge pending">Đang xử lý</span>;
            case 'FAILED':
                return <span className="status-badge failed">Thất bại</span>;
            default:
                return <span className="status-badge unknown">{status}</span>;
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleString('vi-VN');
    };

    const formatAmount = (amount) => {
        return Number(amount).toLocaleString('vi-VN') + ' VNĐ';
    };

    return (
        <div className="transaction-history-overlay" onClick={onClose}>
            <div className="transaction-history-modal" onClick={(e) => e.stopPropagation()}>
                <div className="transaction-history-header">
                    <h3>Lịch sử giao dịch</h3>
                    <button className="simple-close-btn" onClick={onClose} aria-label="Đóng">×</button>
                </div>

                <div className="transaction-history-content">
                    {loading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                            <p>Đang tải dữ liệu...</p>
                        </div>
                    ) : error ? (
                        <div className="error-message">
                            {error}
                        </div>
                    ) : transactions.length === 0 ? (
                        <div className="empty-state">
                            <p>Chưa có giao dịch nào</p>
                        </div>
                    ) : (
                        <div className="transaction-list">
                            {transactions.map((transaction, index) => (
                                <div key={index} className="transaction-item">
                                    <div className="transaction-header">
                                        <div className="transaction-ref">
                                            <strong>Mã GD:</strong> {transaction.TransactionRef}
                                        </div>
                                        {getStatusBadge(transaction.Status)}
                                    </div>

                                    <div className="transaction-details">
                                        <div className="detail-row">
                                            <span className="label">Số tiền:</span>
                                            <span className="value">{formatAmount(transaction.Amount)}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="label">Ngày tạo:</span>
                                            <span className="value">{formatDate(transaction.CreatedDate)}</span>
                                        </div>
                                        {transaction.CompletedDate && (
                                            <div className="detail-row">
                                                <span className="label">Ngày hoàn thành:</span>
                                                <span className="value">{formatDate(transaction.CompletedDate)}</span>
                                            </div>
                                        )}
                                        {transaction.InvoiceIDs && (
                                            <div className="detail-row">
                                                <span className="label">Hóa đơn:</span>
                                                <span className="value">{transaction.InvoiceIDs}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="transaction-history-footer">
                    <button className="refresh-btn" onClick={loadTransactionHistory} disabled={loading}>
                        {loading ? 'Đang tải...' : 'Làm mới'}
                    </button>
                    <button className="close-modal-btn" onClick={onClose}>
                        Đóng
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TransactionHistory; 