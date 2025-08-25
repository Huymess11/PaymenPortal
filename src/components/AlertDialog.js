import React from 'react';
import './AlertDialog.css';

const AlertDialog = ({ show, onClose, title, message }) => {
    if (!show) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-dialog">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">{title}</h5>
                        <button type="button" className="simple-close-btn" onClick={onClose} aria-label="Đóng">×</button>
                    </div>
                    <div className="modal-body">
                        <div className="alert-icon">!</div>
                        <p>{message}</p>
                    </div>
                    <div className="modal-footer">
                        <button className="ok-btn" onClick={onClose}>OK</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AlertDialog; 