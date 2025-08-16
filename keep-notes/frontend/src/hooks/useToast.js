import React, { createContext, useContext, useReducer } from 'react';

const ToastContext = createContext();

const toastReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TOAST':
      return [...state, { ...action.payload, id: Date.now() }];
    case 'REMOVE_TOAST':
      return state.filter(toast => toast.id !== action.payload);
    default:
      return state;
  }
};

export function ToastProvider({ children }) {
  const [toasts, dispatch] = useReducer(toastReducer, []);

  const addToast = ({ title, description, variant = 'default', duration = 5000 }) => {
    const id = Date.now();
    dispatch({
      type: 'ADD_TOAST',
      payload: { id, title, description, variant, duration }
    });

    if (duration > 0) {
      setTimeout(() => {
        dispatch({ type: 'REMOVE_TOAST', payload: id });
      }, duration);
    }

    return id;
  };

  const removeToast = (id) => {
    dispatch({ type: 'REMOVE_TOAST', payload: id });
  };

  const toast = {
    success: (message) => addToast({ 
      title: 'Success', 
      description: message, 
      variant: 'default' 
    }),
    error: (message) => addToast({ 
      title: 'Error', 
      description: message, 
      variant: 'destructive' 
    }),
    info: (message) => addToast({ 
      title: 'Info', 
      description: message, 
      variant: 'default' 
    }),
    custom: addToast
  };

  return (
    <ToastContext.Provider value={{ toasts, toast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}