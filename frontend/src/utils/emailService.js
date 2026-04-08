// Email Service Utility
// This service handles sending emails for password reset codes
// In production, this would integrate with a real email service (EmailJS, SendGrid, etc.)

/**
 * Send password reset code via email
 * @param {string} email - Recipient email address
 * @param {string} code - 6-digit reset code
 * @param {string} userType - Type of user (student, teacher, admin)
 * @returns {Promise<{success: boolean, message: string}>}
 */
export const sendResetCodeEmail = async (email, code, userType) => {
  try {
    // In production, this would make an API call to your backend
    // or use a service like EmailJS, SendGrid, etc.
    
    // For now, we'll simulate email sending and log it
    // The code will be displayed in the UI for demo purposes
    
    console.log('='.repeat(50));
    console.log('📧 PASSWORD RESET CODE EMAIL');
    console.log('='.repeat(50));
    console.log(`To: ${email}`);
    console.log(`User Type: ${userType}`);
    console.log(`Reset Code: ${code}`);
    console.log(`Expires in: 10 minutes`);
    console.log('='.repeat(50));
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // In production, uncomment and configure one of these:
    
    // Option 1: EmailJS (Frontend email service)
    // import emailjs from '@emailjs/browser';
    // await emailjs.send(
    //   'YOUR_SERVICE_ID',
    //   'YOUR_TEMPLATE_ID',
    //   {
    //     to_email: email,
    //     reset_code: code,
    //     user_type: userType,
    //   },
    //   'YOUR_PUBLIC_KEY'
    // );
    
    // Option 2: Backend API call
    // const response = await fetch('/api/send-reset-code', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ email, code, userType }),
    // });
    // if (!response.ok) throw new Error('Failed to send email');
    
    return {
      success: true,
      message: 'Reset code sent successfully',
      code, // Return code for UI display in development
    };
  } catch (error) {
    console.error('Error sending email:', error);
    return {
      success: false,
      message: 'Failed to send email. Please try again later.',
    };
  }
};

/**
 * Format email content for reset code
 * @param {string} code - Reset code
 * @param {string} userType - User type
 * @returns {string} Formatted email body
 */
export const formatResetCodeEmail = (code, userType) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2d8659;">Password Reset Request</h2>
      <p>Hello,</p>
      <p>You have requested to reset your password for your ${userType} account.</p>
      <p>Your reset code is:</p>
      <div style="background: #f0fdf4; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
        <h1 style="color: #2d8659; font-size: 32px; letter-spacing: 8px; margin: 0;">${code}</h1>
      </div>
      <p>This code will expire in 10 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
      <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
        GreenQuest Education Platform
      </p>
    </div>
  `;
};

