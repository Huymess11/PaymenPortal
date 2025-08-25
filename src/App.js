import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import Header from './components/Header';
import StudentInfo from './components/StudentInfo';
import PaymentMethod from './components/PaymentMethod';
import InvoiceTable from './components/InvoiceTable';
import FeeModal from './components/FeeModal';
import SearchPage from './components/SearchPage';
import PaymentSuccess from './components/PaymentSuccess';
import vnpayLogo from './assets/vnpay.png';
import qrcodeLogo from './assets/qrcode.png';
import background from './assets/bg.jpg';
import StudentDetailPage from './components/StudentDetailPage';

function MainApp() {
  const [showMain, setShowMain] = useState(false);
  const [searchedStudentId, setSearchedStudentId] = useState('');
  const [student, setStudent] = useState({
    studentId: '',
    name: '',
    debt: '0 VNĐ',
  });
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

  useEffect(() => {
    if (feeModalOpen && searchedStudentId) {
      setLoadingFees(true);
      axios.get(`https://localhost:44394/api/Invoice/layThongTinHoaDonTheoMaHocVien`, {
        params: { studentId: searchedStudentId }
      })
        .then(res => {
          const data = Array.isArray(res.data) ? res.data : [];
          const unpaidFees = data.filter(inv => inv.Status !== 'Đã thanh toán').map(inv => ({
            id: inv.InvoiceID,
            name: inv.course_name, // Sửa: lấy tên khóa học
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
          alert('Không thể lấy dữ liệu khoản phí!');
        });
    }
  }, [feeModalOpen, searchedStudentId]);

  useEffect(() => {
    if (searchedStudentId) {
      axios.get(`https://localhost:44394/api/Invoice/layThongTinHoaDonTheoMaHocVien`, {
        params: { studentId: searchedStudentId }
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
            studentId: searchedStudentId,
            name,
            debt: totalDebt > 0 ? totalDebt.toLocaleString('vi-VN') + ' VNĐ' : '0 VNĐ',
          });
          // Sửa: map tất cả hóa đơn, dùng course_name cho tên khóa học
          const mappedInvoices = Array.isArray(data)
            ? data.map(inv => ({
              id: inv.InvoiceID,
              semesterId: inv.course_name, // Đổi tên học kỳ thành tên khóa học
              createdAt: inv.InvoiceDate,
              amount: inv.Amount,
              paid: inv.Status === 'Đã thanh toán',
              status: inv.Status
            }))
            : [];
          setInvoices(mappedInvoices);
        })
        .catch(() => {
          setStudent({ studentId: searchedStudentId, name: '', debt: '0 VNĐ' });
          setInvoices([]);
          alert('Không thể lấy dữ liệu hóa đơn!');
        });
    }
  }, [searchedStudentId]);

  const handleSelectFee = (id) => {
    setSelectedFeeIds((prev) =>
      prev.includes(id) ? prev.filter(feeId => feeId !== id) : [...prev, id]
    );
  };

  const handlePayFees = (selectedIds) => {
    const selectedFees = fees.filter(fee => selectedIds.includes(fee.id));
    const total = selectedFees.reduce((sum, f) => sum + Number(f.amount), 0);
    setQrAmount(total);
    setShowQR(true);
    setFeeModalOpen(false);
  };

  const handleSearch = async (studentId) => {
    setSearchedStudentId(studentId);
    try {
      const response = await axios.get(`https://localhost:44394/api/Invoice/layThongTinHoaDonTheoMaHocVien`, {
        params: { studentId }
      });
      const data = response.data;
      // Lấy tên sinh viên từ hóa đơn đầu tiên (nếu có)
      let name = '';
      let totalDebt = 0;
      if (Array.isArray(data) && data.length > 0) {
        name = data[0].StudentName || '';
        // Tính tổng nợ: cộng Amount của các hóa đơn chưa thanh toán
        totalDebt = data.filter(inv => inv.Status !== 'Đã thanh toán').reduce((sum, inv) => sum + Number(inv.Amount), 0);
      }
      setStudent({
        studentId,
        name,
        debt: totalDebt > 0 ? totalDebt.toLocaleString('vi-VN') + ' VNĐ' : '0 VNĐ',
      });
      // Chỉ lấy các hóa đơn đã thanh toán (Paid=1) cho bảng hóa đơn
      const mappedInvoices = Array.isArray(data)
        ? data.filter(inv => inv.Status === 'Đã thanh toán').map(inv => ({
          id: inv.InvoiceID,
          semesterId: inv.SemesterID,
          createdAt: inv.InvoiceDate,
          amount: inv.Amount,
          paid: inv.Status === 'Đã thanh toán',
          status: inv.Status
        }))
        : [];
      setInvoices(mappedInvoices);
    } catch (error) {
      setStudent({ studentId, name: '', debt: '0 VNĐ' });
      setInvoices([]);
      alert('Không thể lấy dữ liệu hóa đơn!');
    }
    setShowMain(true);
  };

  // Tạo danh sách các hóa đơn chưa thanh toán từ invoices hoặc dữ liệu API
  const unpaidFeeIds = invoices.filter(inv => inv.status !== 'Đã thanh toán').map(inv => inv.id);

  if (!showMain) {
    return <SearchPage onSearch={handleSearch} />;
  }

  return (
    <div className="app" style={{ backgroundImage: `url(${background})` }}>
      <Header />
      <div className="main-content">
        <div className="left-panel">
          <StudentInfo
            studentId={searchedStudentId || student.studentId}
            name={student.name}
            debt={student.debt}
            onDebtClick={() => setFeeModalOpen(true)}
          />
        </div>
        <div className="right-panel">
          <PaymentMethod
            methods={methods}
            selected={selectedMethod}
            onSelect={setSelectedMethod}
            totalAmount={qrAmount > 0 ? qrAmount : Number(student.debt.replace(/[^\d]/g, ''))}
            showQR={showQR}
            setShowQR={setShowQR}
            unpaidFeeIds={unpaidFeeIds}
            studentId={searchedStudentId}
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
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route path="/student/:studentId" element={<StudentDetailPage />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
      </Routes>
    </Router>
  );
}
export default App;

