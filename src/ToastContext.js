import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
    const [toast, setToast] = useState(null);

    const showToast = useCallback((message, type = 'info') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {toast && <ToastMessage message={toast.message} type={toast.type} />}
        </ToastContext.Provider>
    );
};

function ToastMessage({ message, type }) {
    const colorMap = {
        success: '#4caf50',
        error: '#f44336',
        warning: '#ff9800',
        info: '#2196f3',
    };
    return (
        <div style={{
            position: 'fixed',
            top: 24,
            right: 24,
            minWidth: 260,
            maxWidth: 360,
            zIndex: 9999,
            background: colorMap[type] || '#333',
            color: '#fff',
            padding: '16px 28px',
            borderRadius: 8,
            boxShadow: '0 2px 12px #0003',
            fontWeight: 600,
            fontSize: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            letterSpacing: 0.2,
            animation: 'fadeIn 0.3s',
        }}>
            <span style={{ fontSize: 20 }}>{iconForType(type)}</span>
            <span>{message}</span>
        </div>
    );
}

function iconForType(type) {
    switch (type) {
        case 'success': return '✔️';
        case 'error': return '❌';
        case 'warning': return '⚠️';
        case 'info': return 'ℹ️';
        default: return '🔔';
    }
}