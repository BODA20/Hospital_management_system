import { apiClient } from './apiClient';
import { ApiResponse } from '../types/api.types';
import { User, UserRole } from '../types/auth.types';
import { DoctorProfile, NurseProfile, PatientProfile, Department } from '../types/user.types';

export interface AdminUpdateUserPayload {
  full_name?: string;
  phone?: string | null;
  role?: UserRole;
  is_active?: boolean;
  assigned_shift?: 'Morning' | 'Night';
}

export interface UpdateDoctorProfilePayload {
  full_name?: string;
  phone?: string | null;
  specialization?: string;
  consultation_fee?: number;
  years_of_experience?: number;
  bio?: string | null;
  department_id?: number | null;
}

export interface CreateNursePayload {
  user_id: number;
  department_id?: number | null;
  shift: 'morning' | 'evening' | 'night';
  years_of_experience?: number;
  notes?: string;
}

export interface CreatePatientPayload {
  user_id?: number;
  full_name?: string;
  phone?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  blood_group?: string;
  emergency_contact?: string;
}

export const userService = {
  // Users
  async getAllUsers(): Promise<ApiResponse<User[]>> {
    const res = await apiClient.get('/users');
    return res.data;
  },

  async getUserById(id: number): Promise<ApiResponse<User>> {
    const res = await apiClient.get(`/users/${id}`);
    return res.data;
  },

  async adminUpdateUser(id: number, data: AdminUpdateUserPayload): Promise<ApiResponse<User>> {
    const res = await apiClient.patch(`/users/${id}`, data);
    return res.data;
  },

  async deactivateUser(id: number): Promise<ApiResponse<User>> {
    const res = await apiClient.delete(`/users/${id}`);
    return res.data;
  },

  // Doctors
  async getAllDoctors(): Promise<ApiResponse<DoctorProfile[]>> {
    const res = await apiClient.get('/doctors');
    return res.data;
  },

  async getDoctorById(id: number): Promise<ApiResponse<DoctorProfile>> {
    const res = await apiClient.get(`/doctors/${id}`);
    return res.data;
  },

  async getMyDoctorProfile(): Promise<ApiResponse<DoctorProfile>> {
    const res = await apiClient.get('/doctors/me');
    return res.data;
  },

  async updateMyDoctorProfile(data: UpdateDoctorProfilePayload): Promise<ApiResponse<DoctorProfile>> {
    const res = await apiClient.patch('/doctors/me', data);
    return res.data;
  },

  async getAvailableSlots(doctorId: number, date?: string): Promise<ApiResponse<{ available_slots: string[] }>> {
    const res = await apiClient.get(`/doctors/${doctorId}/available-slots`, { params: { date } });
    return res.data;
  },

  // Nurses
  async getAllNurses(): Promise<ApiResponse<NurseProfile[]>> {
    const res = await apiClient.get('/nurses');
    return res.data;
  },

  async createNurse(data: CreateNursePayload): Promise<ApiResponse<NurseProfile>> {
    const res = await apiClient.post('/nurses', data);
    return res.data;
  },

  // Patients
  async getMyPatientProfile(): Promise<ApiResponse<PatientProfile>> {
    const res = await apiClient.get('/patients/me');
    return res.data;
  },

  async getAllPatients(params?: { page?: number; limit?: number; search?: string }): Promise<ApiResponse<{ patients: PatientProfile[]; total: number }>> {
    const res = await apiClient.get('/patients', { params });
    return res.data;
  },

  async createPatient(data: CreatePatientPayload): Promise<ApiResponse<PatientProfile>> {
    const res = await apiClient.post('/patients', data);
    return res.data;
  },

  async getPatientById(id: number): Promise<ApiResponse<PatientProfile>> {
    const res = await apiClient.get(`/patients/${id}`);
    return res.data;
  },

  // Departments
  async getDepartments(): Promise<ApiResponse<Department[]>> {
    const res = await apiClient.get('/departments');
    return res.data;
  },

  async createDepartment(data: { name_en: string; name_ar?: string }): Promise<ApiResponse<Department>> {
    const res = await apiClient.post('/departments', data);
    return res.data;
  },

  async deleteDepartment(id: number): Promise<ApiResponse> {
    const res = await apiClient.delete(`/departments/${id}`);
    return res.data;
  }
};
