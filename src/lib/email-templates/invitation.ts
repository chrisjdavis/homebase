export const getInvitationEmailTemplate = (
  projectName: string,
  inviterName: string,
  acceptUrl: string
) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Project Invitation</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
    }
    .content {
      background-color: #f9f9f9;
      padding: 30px;
      border-radius: 8px;
    }
    .button {
      display: inline-block;
      padding: 12px 24px;
      background-color: #0070f3;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      margin: 20px 0;
    }
    .footer {
      text-align: center;
      margin-top: 30px;
      color: #666;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Project Invitation</h1>
  </div>
  
  <div class="content">
    <p>Hello,</p>
    
    <p>${inviterName} has invited you to join the project <strong>${projectName}</strong> on Home Base.</p>
    
    <p>Click the button below to accept the invitation and get started:</p>
    
    <div style="text-align: center;">
      <a href="${acceptUrl}" class="button">Accept Invitation</a>
    </div>
    
    <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
    <p style="word-break: break-all;">${acceptUrl}</p>
    
    <p>This invitation will expire in 7 days.</p>
  </div>
  
  <div class="footer">
    <p>This is an automated message, please do not reply directly to this email.</p>
  </div>
</body>
</html>
`;

export const getAppInvitationEmailTemplate = (
  inviterName: string,
  acceptUrl: string
) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Home Base Invitation</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
    }
    .content {
      background-color: #f9f9f9;
      padding: 30px;
      border-radius: 8px;
    }
    .button {
      display: inline-block;
      padding: 12px 24px;
      background-color: #0070f3;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      margin: 20px 0;
    }
    .footer {
      text-align: center;
      margin-top: 30px;
      color: #666;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>You're Invited to Home Base</h1>
  </div>
  
  <div class="content">
    <p>Hello,</p>
    
    <p>${inviterName} has invited you to join <strong>Home Base</strong>.</p>
    
    <p>Click the button below to accept the invitation and get started:</p>
    
    <div style="text-align: center;">
      <a href="${acceptUrl}" class="button">Accept Invitation</a>
    </div>
    
    <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
    <p style="word-break: break-all;">${acceptUrl}</p>
    
    <p>This invitation will expire in 7 days.</p>
  </div>
  
  <div class="footer">
    <p>This is an automated message, please do not reply directly to this email.</p>
  </div>
</body>
</html>
`; 