import React from "react";

interface EmailTemplateProps {
  firstName?: string;
  roomName: string;
  accessLink: string;
}

const EmailTemplate: React.FC<EmailTemplateProps> = ({ firstName, roomName, accessLink }) => {
  return (
    <div style={{ fontFamily: 'sans-serif' }}>
      <hr style={{ borderTop: '1px solid #eaeaea', margin: '20px 0' }} />
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#333', margin: '0 0 16px' }}>
        Someone has invited you to a room
      </h1>
      <p style={{ fontSize: '16px', color: '#555', lineHeight: '1.5', margin: '0' }}>
        You've been invited to <strong>{roomName}</strong>, please click{' '}
        <a href={accessLink} style={{ color: '#0070f3', textDecoration: 'underline' }}>here</a>
        {' '}to view the contents of the room.
      </p>
    </div>
  );
};

export { EmailTemplate };
