import React from 'react';
import './StudentInfo.css';

const StudentInfo = ({ studentId, name, debt, onDebtClick }) => {
    // Nếu nợ > 0 thì class bình thường, nếu không nợ thì thêm class 'no-debt'
    const isNoDebt = debt === '0 VNĐ' || debt === '0' || debt === '0VNĐ';
    return (
        <div className="student-info">
            <label>Mã sinh viên/Số báo danh</label>
            <input value={studentId} readOnly />
            <label>Họ và tên</label>
            <input value={name} readOnly />
            <label>Số tiền nợ học phí</label>
            <input
                value={debt}
                readOnly
                className={`debt-input${isNoDebt ? ' no-debt' : ''}`}
                onClick={onDebtClick}
                style={{ fontWeight: 'bold' }}
                title="Click để xem chi tiết các khoản phí"
            />
        </div>
    );
};

export default StudentInfo; 