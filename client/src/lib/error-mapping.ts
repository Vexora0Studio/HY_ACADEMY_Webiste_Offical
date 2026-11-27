
export function getFirebaseErrorMessage(error: any): string {
  const code = error?.code;
  
  switch (code) {
    case 'auth/email-already-in-use':
      return 'البريد الإلكتروني مستخدم بالفعل. يرجى استخدام بريد آخر.';
    case 'auth/invalid-email':
      return 'البريد الإلكتروني غير صالح.';
    case 'auth/operation-not-allowed':
      return 'هذه العملية غير مسموح بها حالياً.';
    case 'auth/weak-password':
      return 'كلمة المرور ضعيفة جداً. يرجى اختيار كلمة أقوى.';
    case 'auth/user-disabled':
      return 'هذا الحساب تم تعطيله.';
    case 'auth/user-not-found':
      return 'لم يتم العثور على مستخدم بهذا البريد الإلكتروني.';
    case 'auth/wrong-password':
      return 'كلمة المرور غير صحيحة.';
    case 'auth/invalid-login-credentials':
      return 'بيانات الدخول غير صحيحة. يرجى التأكد من البريد وكلمة المرور.';
    case 'auth/popup-closed-by-user':
      return 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.';
    case 'auth/network-request-failed':
      return 'فشل الاتصال بالشبكة. يرجى التحقق من اتصالك.';
    case 'auth/too-many-requests':
      return 'تم إرسال الكثير من الطلبات. يرجى المحاولة لاحقاً بعد قليل.';
    default:
      return error.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
  }
}
