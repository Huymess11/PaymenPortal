import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function PaymentFail() {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate("/", { state: { payment: "fail" } });
        }, 2000);
        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <div>
            <h2>Thanh toán thất bại!</h2>
            <p>Bạn sẽ được chuyển về trang danh sách hóa đơn...</p>
        </div>
    );
}

export default PaymentFail; 