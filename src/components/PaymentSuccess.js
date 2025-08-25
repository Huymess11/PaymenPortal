import React, { useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";

function PaymentSuccess() {
    const navigate = useNavigate();
    const location = useLocation();
    // Ưu tiên lấy studentId từ location.state, nếu không có thì lấy từ localStorage
    const studentId = (location.state && location.state.studentId) || localStorage.getItem('studentId') || '';

    useEffect(() => {
        const timer = setTimeout(() => {
            if (studentId) {
                navigate(`/student/${studentId}`);
            } else {
                navigate("/");
            }
        }, 2000);
        return () => clearTimeout(timer);
    }, [navigate, studentId]);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const invoiceIds = params.get("invoiceIds");
        if (invoiceIds) {
            window.alert("Các mã hóa đơn đã thanh toán thành công:\n" + invoiceIds.split(",").join(", "));
        }
    }, []);

    return (
        <div>
            <h2>Thanh toán thành công!</h2>
            <p>Bạn sẽ được chuyển về trang danh sách hóa đơn...</p>
        </div>
    );
}

export default PaymentSuccess; 