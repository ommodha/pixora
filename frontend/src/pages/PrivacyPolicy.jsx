export default function PrivacyPolicy() {
  return (
    <div className="section-container">
      <div className="card legal-card">
        <p className="small-text">LEGAL</p>
        <h2>Privacy Policy</h2>
        <p className="legal-updated">Last updated: December 26, 2026</p>

        <h3>1. Information We Access</h3>
        <p>
          When you sign in with Google, Pixora requests access to your basic
          profile information (name, email address, and profile photo) and
          read-only access to your Google Drive images and folders (
          <code>drive.readonly</code>).
        </p>

        <h3>2. How We Use Your Data</h3>
        <p>
          Your Google profile information is used solely to display your signed-in
          account and manage your private session. Your Google Drive images are
          displayed only to you inside your Dashboard and downloaded only when
          you click Download.
        </p>

        <h3>3. Google API Limited Use Compliance</h3>
        <p>
          Pixora&apos;s use and transfer of information received from Google APIs
          adheres to the Google API Services User Data Policy, including the
          Limited Use requirements. We do not sell, rent, or share your Google
          Drive data with third parties or use it for advertising.
        </p>

        <h3>4. Data Storage &amp; Security</h3>
        <p>
          Each user session is isolated with a random session token. We do not
          permanently copy or store your Google Drive photos on our servers.
        </p>

        <h3>5. Revoking Access</h3>
        <p>
          You may sign out anytime inside Pixora, and you can revoke Pixora&apos;s
          access to your Google account at any time from your Google Account
          Permissions page (
          <a
            href="https://myaccount.google.com/permissions"
            target="_blank"
            rel="noreferrer"
            className="legal-link"
          >
            myaccount.google.com/permissions
          </a>
          ).
        </p>

        <h3>6. Contact</h3>
        <p>
          If you have any questions about this Privacy Policy, contact us at{" "}
          <a href="mailto:ommodha0@gmail.com" className="legal-link">
            ommodha0@gmail.com
          </a>
          .
        </p>
      </div>
    </div>
  );
}
