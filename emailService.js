const EJS_SVC     = 'service_bf86sm7';
const EJS_TPL_OTP = 'template_m59aihh';
const EJS_TPL_ALL = 'template_04dni5l';
const EJS_KEY     = 'LAw751K-DRdlkyrHS';

async function loadEmailJS() {
  if (window.emailjs) return;
  await new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
    s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
  window.emailjs.init(EJS_KEY);
}

async function sendEmail(toEmail, toName, params) {
  try {
    await loadEmailJS();
    const result = await window.emailjs.send(EJS_SVC, EJS_TPL_ALL, {
      to_email: toEmail,
      to_name:  toName || toEmail.split('@')[0],
      ...params,
    });
    console.log('EmailJS success:', result.status, result.text);
    return true;
  } catch (e) {
    console.error('EmailJS FAILED:', e.status, e.text, e);
    return false;
  }
}

export async function sendOTPEmail(toEmail, toName, otpCode) {
  try {
    await loadEmailJS();
    await window.emailjs.send(EJS_SVC, EJS_TPL_OTP, {
      to_email: toEmail,
      to_name:  toName || toEmail.split('@')[0],
      otp_code: otpCode,
      platform: 'MindRent',
    });
    return true;
  } catch (e) { console.warn('EmailJS OTP error:', e); return false; }
}

export async function sendWelcomeEmail(toEmail, toName) {
  return sendEmail(toEmail, toName, {
    subject:  'Welcome to MindRent',
    label:    'WELCOME',
    title:    `Good to have you, ${toName}.`,
    body:     'Your account is ready. You now have access to verified experts across every professional field — available whenever you need them. We are glad you are here.',
    extra:    '',
    cta_text: 'Get Started',
    cta_link: 'https://mindrentofficial.netlify.app/experts',
  });
}

export async function sendExpertWelcomeEmail(toEmail, toName) {
  return sendEmail(toEmail, toName, {
    subject:  'Welcome to MindRent — Your Application is Under Review',
    label:    'APPLICATION RECEIVED',
    title:    `Thank you for applying, ${toName}.`,
    body:     'Your expert application has been received and is now under review by our team. We carefully verify every expert to maintain the highest quality on MindRent.',
    extra:    'You will receive an email once your profile is approved — usually within 24 hours.',
    cta_text: 'View Your Dashboard',
    cta_link: 'https://mindrentofficial.netlify.app/dashboard/expert',
  });
}

export async function sendExpertApprovedEmail(toEmail, toName) {
  return sendEmail(toEmail, toName, {
    subject:  "You're Live on MindRent!",
    label:    'APPLICATION APPROVED',
    title:    `You are live on MindRent, ${toName}.`,
    body:     'Your expert profile has been reviewed and approved. Customers can now find and book sessions with you. Log in to complete your profile, set your availability, and go live.',
    extra:    'Your first booking could arrive within hours.',
    cta_text: 'Go to Your Dashboard',
    cta_link: 'https://mindrentofficial.netlify.app/dashboard/expert',
  });
}

export async function sendExpertRejectedEmail(toEmail, toName, reason = '') {
  return sendEmail(toEmail, toName, {
    subject:  'Your MindRent Application',
    label:    'APPLICATION UPDATE',
    title:    `Thank you for applying, ${toName}.`,
    body:     'We have carefully reviewed your application. Unfortunately, we are unable to approve your expert profile at this time.',
    extra:    reason || 'Please contact us for more details. You are welcome to reapply.',
    cta_text: 'Contact Us',
    cta_link: 'mailto:mindrentapp@gmail.com',
  });
}

export async function sendSessionBookedEmail(toEmail, toName, { expertName, specialty, sessionDate, sessionTime, duration, amount, roomUrl, dashboardUrl }) {
  return sendEmail(toEmail, toName, {
    subject:  'Your Session is Confirmed — MindRent',
    label:    'SESSION CONFIRMED',
    title:    `Your session is booked, ${toName}.`,
    body:     `Your session with ${expertName} (${specialty}) has been confirmed.`,
    extra:    `Date: ${sessionDate}  |  Time: ${sessionTime}  |  Duration: ${duration}  |  Amount: ${amount}${roomUrl ? `\n\nJoin your session room: ${roomUrl}` : ''}`,
    cta_text: roomUrl ? 'Join Session Room' : 'View Session',
    cta_link: roomUrl || dashboardUrl || 'https://mindrentofficial.netlify.app/dashboard/customer',
  });
}

export async function sendSessionReminderEmail(toEmail, toName, { expertName, sessionTime, dashboardUrl }) {
  return sendEmail(toEmail, toName, {
    subject:  'Reminder: Your Session Starts in 1 Hour',
    label:    'SESSION REMINDER',
    title:    `Your session starts soon, ${toName}.`,
    body:     `Your session with ${expertName} begins in one hour at ${sessionTime}. Make sure you are ready to join on time.`,
    extra:    '',
    cta_text: 'Join Session',
    cta_link: dashboardUrl || 'https://mindrentofficial.netlify.app/dashboard/customer',
  });
}

export async function sendPaymentReceiptEmail(toEmail, toName, { expertName, totalAmount, paymentDate, paymentId }) {
  return sendEmail(toEmail, toName, {
    subject:  'Payment Receipt — MindRent',
    label:    'PAYMENT RECEIPT',
    title:    `Payment confirmed, ${toName}.`,
    body:     `We have received your payment of $${totalAmount} for your session with ${expertName}. Please keep this email as your receipt.`,
    extra:    `Date: ${paymentDate}  |  Reference: ${paymentId}`,
    cta_text: 'View Dashboard',
    cta_link: 'https://mindrentofficial.netlify.app/dashboard/customer',
  });
}

export async function sendReviewRequestEmail(toEmail, toName, { expertName, sessionId }) {
  return sendEmail(toEmail, toName, {
    subject:  'How Was Your Session? — MindRent',
    label:    'SESSION COMPLETE',
    title:    `How was your session, ${toName}?`,
    body:     `Your session with ${expertName} has ended. We would love to hear your thoughts — it takes less than a minute.`,
    extra:    'Your review is voluntary. Not happy? Contact us for a refund.',
    cta_text: 'Leave a Review',
    cta_link: `https://mindrentofficial.netlify.app/review/${sessionId}`,
  });
}
