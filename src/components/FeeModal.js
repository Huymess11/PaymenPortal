import React from 'react';
import './FeeModal.css';

const FeeModal = ({ open, onClose, fees, onPay }) => {
    if (!open) return null;
    const totalAmount = fees.reduce((sum, fee) => sum + Number(fee.amount), 0);
    return (
        <div className="fee-modal-overlay">
            <div className="fee-modal modern">
                <button className="simple-close-btn" onClick={onClose} aria-label="Đóng">×</button>
                <div className="fee-modal-header">
                    <span className="fee-modal-title">CÁC KHOẢN PHÍ CẦN THANH TOÁN</span>
                </div>
                {fees.length === 0 ? (
                    <div className="fee-modal-empty">
                        <p>Không có khoản phí nào cần thanh toán!</p>
                    </div>
                ) : (
                    <>
                        <table className="fee-table modern">
                            <thead>
                                <tr>
                                    <th>MÃ HÓA ĐƠN</th>
                                    <th>TÊN KHÓA HỌC</th>
                                    <th>LOẠI PHÍ</th>
                                    <th>SỐ TIỀN (VNĐ)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {fees.map(fee => (
                                    <tr key={fee.id}>
                                        <td>{fee.id}</td>
                                        <td>{fee.name}</td>
                                        <td>{fee.type}</td>
                                        <td className="amount">{Number(fee.amount).toLocaleString('vi-VN')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="fee-modal-total-row">
                            <span className="fee-modal-total-label">TỔNG CỘNG:</span>
                            <span className="fee-modal-total-amount">{totalAmount.toLocaleString('vi-VN')} VNĐ</span>
                        </div>
                        <button className="fee-modal-pay-btn big" onClick={() => onPay(fees.map(fee => fee.id))}>
                            Thanh toán tất cả
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default FeeModal; 