import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

/**
 * verifyIdToken() chỉ cần projectId: Admin SDK tự tải public key của Google
 * để kiểm tra chữ ký JWT -> không cần service account cho việc xác thực.
 */
export function getAdminAuth() {
  if (!getApps().length) {
    initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });
  }
  return getAuth();
}
