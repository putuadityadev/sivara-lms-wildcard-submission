// src/api/client.ts
import axios, { AxiosError } from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { useSession, UserProfile, SchoolProfile } from '../stores/session';

export function resolveApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;

  // 1. If explicit env URL is set to a LAN IP or custom domain, use it
  if (envUrl && !envUrl.includes('localhost') && !envUrl.includes('127.0.0.1')) {
    return envUrl;
  }

  // 2. On web, localhost is valid
  if (Platform.OS === 'web') {
    return envUrl || 'http://localhost:3001/api';
  }

  // 3. On physical device (iOS/Android Expo Go), extract the Metro host IP from Constants
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest2?.extra?.expoClient?.hostUri ||
    (Constants as any).manifest?.debuggerHost;

  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:3001/api`;
    }
  }

  // 4. Android emulator localhost alias
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3001/api';
  }

  // 5. Default fallback to current local LAN IP of dev machine
  return 'http://192.168.1.2:3001/api';
}

export const API_BASE_URL = resolveApiBaseUrl();

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach X-Tenant-Context and Authorization headers
api.interceptors.request.use(async (config) => {
  const { slug, accessToken } = useSession.getState();
  if (slug) {
    config.headers['X-Tenant-Context'] = slug;
  }
  if (accessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// Response interceptor: handle 401 with transparent token refresh queue
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest: any = error.config;

    // Check if error is 401 and request not already retried
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      const { refreshToken, slug, logout, setAccessToken } = useSession.getState();

      if (!refreshToken) {
        logout();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshRes = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          { refresh_token: refreshToken },
          {
            headers: {
              'Content-Type': 'application/json',
              ...(slug ? { 'X-Tenant-Context': slug } : {}),
            },
          }
        );

        const newAccessToken =
          refreshRes.data?.data?.access_token ||
          refreshRes.data?.access_token;

        if (newAccessToken) {
          setAccessToken(newAccessToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          processQueue(null, newAccessToken);
          return api(originalRequest);
        } else {
          throw new Error('No access token in refresh response');
        }
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        logout();
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// Helper function to unwrap response envelope { success: true, data: T }
export function extractData<T>(response: any): T {
  if (response && response.data !== undefined) {
    if (response.data && response.data.data !== undefined) {
      return response.data.data;
    }
    return response.data;
  }
  return response;
}

// ══════════════════════════════════════════════════════════════════════════════
// DATA TYPES
// ══════════════════════════════════════════════════════════════════════════════

export interface StudentDashboardData {
  student: {
    id: string;
    fullName: string;
    studentNumber?: string;
    className?: string;
    avatarUrl?: string | null;
  };
  schoolName: string;
  academicYear?: string;
  stats?: {
    totalCourses: number;
    attendanceRate?: number;
    pendingAssignments: number;
    upcomingExams: number;
    averageScore?: number | null;
    gradedCount?: number;
  };
  todaySchedule?: Array<{
    id: string;
    subjectName: string;
    teacherName: string;
    topic?: string;
    isLive?: boolean;
    schedule: {
      startTime: string;
      endTime: string;
      room: string;
    };
  }>;
  upcomingDeadlines?: Array<{
    id: string;
    title: string;
    courseName: string;
    dueDate: string;
    daysRemaining: number;
  }>;
  recentGrades?: Array<{
    id: string;
    title: string;
    subject: string;
    score: number;
    maxScore: number;
    type: 'assignment' | 'exam';
  }>;
}

export interface CourseSchedule {
  id: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  room?: string;
  isActive?: boolean;
}

export interface CourseItem {
  id: string;
  name?: string;
  title?: string;
  description?: string;
  room?: string;
  schedule?: string;
  is_live?: boolean;
  subject?: {
    id: string;
    name: string;
    code?: string;
  };
  teacher?: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
  };
  class?: {
    id: string;
    name: string;
  };
  academic_year?: {
    id: string;
    name: string;
  };
  schedules?: CourseSchedule[];
}

export interface AssignmentItem {
  id: string;
  title: string;
  description?: string;
  instructions?: string;
  submissionType?: string;
  dueDate: string;
  maxScore: number;
  courseId: string;
  course?: {
    id: string;
    name: string;
  };
}

export interface AssignmentSubmissionItem {
  id: string;
  assignmentId?: string;
  assignment?: {
    id: string;
    title: string;
    maxScore?: number;
    course?: {
      name: string;
    };
  };
  submissionText?: string | null;
  externalLink?: string | null;
  filePath?: string | null;
  remarks?: string | null;
  status: string;
  score?: number | null;
  grade?: number | null;
  feedback?: string | null;
  gradedAt?: string | null;
  submittedAt?: string;
  submissionDate?: string | null;
}

// Mirrors sivara-backend/src/material/entities/material-detail.entity.ts
export interface MaterialDetail {
  id: string;
  material_id: string;
  content_type?: 'pdf' | 'youtube' | 'external_link';
  title?: string;
  description?: string | null;
  file_path?: string | null;
  external_url?: string | null;
  youtube_url?: string | null;
  youtube_video_id?: string | null;
  file_size?: number | null;
  file_type?: string | null;
}

export interface MaterialItem {
  id: string;
  title: string;
  description?: string;
  type?: string;
  subject?: {
    id: string;
    name: string;
  };
  creator?: {
    id: string;
    fullName: string;
  };
  created_by?: {
    id: string;
    fullName: string;
  };
  course?: {
    id: string;
    name: string;
  };
  materialDetails?: MaterialDetail[];
  details?: MaterialDetail[];
}

export interface ExamWithStatus {
  id: string;
  title: string;
  description?: string;
  date?: string;
  start_time?: string;
  end_time?: string;
  duration_minutes: number;
  has_token?: boolean;
  display_status: 'upcoming' | 'active' | 'ongoing' | 'completed' | 'expired';
  subject?: {
    id: string;
    name: string;
  };
  questions?: {
    total?: number;
    multiple_choice?: number;
    essay?: number;
  };
  session?: {
    id: string;
    status: string;
    started_at?: string | null;
    submitted_at?: string | null;
    final_score?: number | null;
  } | null;
  time_until_start_ms?: number | null;
  time_until_end_ms?: number | null;
}

export interface ExamQuestion {
  id: string;
  type: 'multiple_choice' | 'essay';
  text: string;
  options?: Array<{
    id: string;
    text: string;
  }>;
  weight: number;
  order: number;
  student_answer?: string | null;
  is_flagged?: boolean;
}

export interface ExamQuestionsData {
  exam: {
    id: string;
    title: string;
    duration_minutes: number;
  };
  session: {
    id: string;
    status: string;
    started_at?: string;
    submitted_at?: string;
  };
  questions: ExamQuestion[];
}

// ══════════════════════════════════════════════════════════════════════════════
// LIVE API SERVICES
// ══════════════════════════════════════════════════════════════════════════════

export const authApi = {
  getSchoolPublic: async (slug: string): Promise<SchoolProfile> => {
    const res = await api.get('/school/public', {
      headers: { 'X-Tenant-Context': slug },
    });
    return extractData<SchoolProfile>(res);
  },

  login: async (email: string, pass: string) => {
    const res = await api.post('/auth/login', {
      email,
      password: pass,
    });
    return res.data;
  },

  getMe: async (): Promise<UserProfile> => {
    const res = await api.get('/auth/me');
    return extractData<UserProfile>(res);
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignored
    }
    useSession.getState().logout();
  },
};

export const dashboardApi = {
  getStudentDashboard: async (): Promise<StudentDashboardData> => {
    const res = await api.get('/dashboard/student');
    return extractData<StudentDashboardData>(res);
  },
};

export const coursesApi = {
  getMyCourses: async (): Promise<CourseItem[]> => {
    const res = await api.get('/courses/my-courses');
    return extractData<CourseItem[]>(res);
  },

  getCourseById: async (courseId: string): Promise<CourseItem> => {
    const res = await api.get(`/courses/${courseId}`, {
      params: { include_relations: true },
    });
    return extractData<CourseItem>(res);
  },

  getCourseSessions: async (courseId: string): Promise<any[]> => {
    const res = await api.get(`/courses/${courseId}/sessions`);
    return extractData<any[]>(res);
  },
};

export const assignmentsApi = {
  getMyAssignments: async (): Promise<AssignmentItem[]> => {
    const res = await api.get('/assignments/my-assignments');
    return extractData<AssignmentItem[]>(res);
  },

  getAssignmentById: async (id: string): Promise<AssignmentItem> => {
    const res = await api.get(`/assignments/${id}`);
    return extractData<AssignmentItem>(res);
  },

  getMySubmissions: async (): Promise<AssignmentSubmissionItem[]> => {
    const res = await api.get('/assignment-submissions/my-submissions');
    return extractData<AssignmentSubmissionItem[]>(res);
  },

  /**
   * Submits an assignment as multipart/form-data so an optional single `file` can be attached
   * (backend: FileInterceptor('file'), 25 MB). Creates or fills the auto-enrolled
   * `not_submitted` row server-side.
   */
  submitAssignment: async (
    payload: {
      assignmentId: string;
      submissionText?: string;
      externalLink?: string;
      remarks?: string;
      file?: { uri: string; name: string; mimeType: string } | null;
    },
    onProgress?: (fraction: number) => void
  ) => {
    const form = new FormData();
    form.append('assignmentId', payload.assignmentId);
    if (payload.submissionText) form.append('submissionText', payload.submissionText);
    if (payload.externalLink) form.append('externalLink', payload.externalLink);
    if (payload.remarks) form.append('remarks', payload.remarks);
    if (payload.file) {
      // React Native FormData file part shape.
      form.append('file', {
        uri: payload.file.uri,
        name: payload.file.name,
        type: payload.file.mimeType,
      } as any);
    }

    const res = await api.post('/assignment-submissions', form, {
      // Must override the instance default (application/json), otherwise axios serializes FormData to JSON.
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
      onUploadProgress: (evt) => {
        if (onProgress && evt.total) onProgress(evt.loaded / evt.total);
      },
    });
    return extractData<any>(res);
  },
};

export const materialsApi = {
  getMaterials: async (courseId?: string): Promise<MaterialItem[]> => {
    const params = courseId ? { course_id: courseId } : {};
    const res = await api.get('/materials', { params });
    return extractData<MaterialItem[]>(res);
  },

  getMaterialById: async (id: string): Promise<MaterialItem> => {
    const res = await api.get(`/materials/${id}`);
    return extractData<MaterialItem>(res);
  },

  getMaterialsProgress: async (): Promise<Record<string, string>> => {
    const res = await api.get('/materials/progress/my');
    return extractData<Record<string, string>>(res);
  },

  updateMaterialProgress: async (
    id: string,
    status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED'
  ) => {
    // In backend, @Post(':id/progress') records or toggles student progress
    const res = await api.post(`/materials/${id}/progress`, { status });
    return extractData<any>(res);
  },
};

export const examsApi = {
  getExamsWithStatus: async (): Promise<ExamWithStatus[]> => {
    const res = await api.get('/student-exams/with-status');
    return extractData<ExamWithStatus[]>(res);
  },

  getExamQuestions: async (examId: string): Promise<ExamQuestionsData> => {
    const res = await api.get(`/student-exams/${examId}/questions`);
    return extractData<ExamQuestionsData>(res);
  },

  startExam: async (examId: string, token?: string) => {
    const res = await api.post(`/student-exams/${examId}/start`, { token });
    return extractData<any>(res);
  },

  syncDraft: async (
    examId: string,
    dto: { question_id: string; answer?: string; is_flagged?: boolean }
  ) => {
    const res = await api.patch(`/student-exams/${examId}/draft-sync`, dto);
    return extractData<any>(res);
  },

  submitExam: async (examId: string, answers?: any[]) => {
    const res = await api.post(`/student-exams/${examId}/submit`, { answers });
    return extractData<any>(res);
  },
};

export interface NotificationItem {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  data: Record<string, any> | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationInboxResponse {
  data: NotificationItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    unreadCount: number;
  };
}

export const notificationsApi = {
  registerDeviceToken: async (data: {
    fcmToken: string;
    platform?: 'android' | 'ios' | 'web';
    deviceModel?: string;
    osVersion?: string;
    appVersion?: string;
  }) => {
    const res = await api.post('/notifications/device-token', data);
    return res.data;
  },

  deregisterDeviceToken: async (fcmToken: string) => {
    const res = await api.delete('/notifications/device-token', { data: { fcmToken } });
    return res.data;
  },

  getNotifications: async (params?: { page?: number; limit?: number }): Promise<NotificationInboxResponse> => {
    const res = await api.get('/notifications', { params });
    return res.data;
  },

  getUnreadCount: async (): Promise<{ unreadCount: number }> => {
    const res = await api.get('/notifications/unread-count');
    return res.data;
  },

  markAsRead: async (id: string) => {
    const res = await api.patch(`/notifications/${id}/read`);
    return res.data;
  },

  markAllAsRead: async () => {
    const res = await api.patch('/notifications/read-all');
    return res.data;
  },
};
