import React, { useState } from 'react';
import './SearchPage.css';
import AlertDialog from './AlertDialog';
import { useNavigate } from 'react-router-dom';
import Header from './Header';
import { NoticeMarquee } from './StudentDetailPage';
import axios from 'axios';

const SearchPage = () => {
    const [studentId, setStudentId] = useState('');
    const [showAlert, setShowAlert] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!studentId.trim()) {
            setShowAlert(true);
            return;
        }
        try {
            // Gọi API kiểm tra mã sinh viên trong bảng INVOICE
            const res = await axios.get('https://localhost:44394/api/Invoice/kiemTraMaSinhVienTrongHoaDon', {
                params: { studentId: studentId.trim() }
            });
            if (res.data && res.data.exists) {
                navigate(`/student/${studentId.trim()}`);
            } else {
                setShowAlert(true);
            }
        } catch {
            setShowAlert(true);
        }
    };

    return (
        <div className="search-bg">
            <Header />
            <NoticeMarquee />
            <div className="search-container">
                <h1 className="search-title">HỆ THỐNG THANH TOÁN TRỰC TUYẾN - Hello.Accademy</h1>
                <div className="search-desc">
                    <p>Cổng thanh toán trực tuyến được sử dụng để người học thanh toán học phí và các khoản thu khác tại trung tâm Hello.Accademy.</p>
                    <ul>
                        <li>Thanh toán trực tuyến tiện lợi, nhanh chóng, không phải xếp hàng chờ.</li>
                        <li>Phụ huynh, người thân có thể nộp học phí thay cho người học một cách dễ dàng, tiện lợi.</li>
                    </ul>
                </div>
                <form className="search-form" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        placeholder="Mã sinh viên"
                        value={studentId}
                        onChange={e => setStudentId(e.target.value)}
                        className="search-input"
                        autoFocus
                    />
                    <button className="search-btn" type="submit">Tìm kiếm <span className="arrow">→</span></button>
                </form>
            </div>

            <AlertDialog
                show={showAlert}
                onClose={() => setShowAlert(false)}
                title="Không tìm thấy thông tin"
                message="Mã sinh viên không tồn tại trong hệ thống hoặc nhập sai. Vui lòng kiểm tra lại!"
            />
        </div>
    );
};

export default SearchPage; 