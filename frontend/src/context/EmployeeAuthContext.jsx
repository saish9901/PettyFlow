import { createContext, useContext, useState, useEffect } from 'react';
import { employeeDataAPI } from '../services/api';

const EmployeeAuthContext = createContext(null);

export function EmployeeAuthProvider({ children }) {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('emp_user');
    const token  = localStorage.getItem('emp_token');
    if (stored && token) {
      setEmployee(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const empLogin = (data) => {
    localStorage.setItem('emp_token', data.token);
    localStorage.setItem('emp_user', JSON.stringify(data));
    setEmployee(data);
  };

  const empLogout = () => {
    localStorage.removeItem('emp_token');
    localStorage.removeItem('emp_user');
    setEmployee(null);
  };

  return (
    <EmployeeAuthContext.Provider value={{ employee, empLogin, empLogout, loading }}>
      {children}
    </EmployeeAuthContext.Provider>
  );
}

export const useEmployeeAuth = () => useContext(EmployeeAuthContext);
