const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function getToken(){
  return localStorage.getItem('token') || '';
}

async function http(method, path, body){
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': getToken() ? `Bearer ${getToken()}` : undefined
    },
    body: body ? JSON.stringify(body) : undefined
  });
  if(!res.ok){
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json();
}

export const login = (u, p) => http('POST', '/api/auth/login', { username: u, password: p });
export const listClasses = () => http('GET', '/api/classes');
export const createClass = (name) => http('POST', '/api/classes', { name });
export const listStudents = () => http('GET', '/api/students');
export const createStudent = (payload) => http('POST', '/api/students', payload);
export const updateStudent = (id, payload) => http('PUT', `/api/students/${id}`, payload);
export const deleteStudent = (id) => http('DELETE', `/api/students/${id}`);
export const markAttendance = (payload) => http('POST', '/api/attendance/mark', payload);
export const attendanceByDate = (date, classId) => http('GET', `/api/attendance/by-date?date=${date}${classId ? `&classId=${classId}` : ''}`);
export const studentReport = (id) => http('GET', `/api/reports/student/${id}`);
