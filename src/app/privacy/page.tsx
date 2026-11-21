import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — splitItto",
  description: "How splitItto collects, uses, and stores your data.",
};

const updated = "21 November 2026";

export default function PrivacyPage() {
  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: "32px 20px", lineHeight: 1.6 }}>
      <h1>Privacy Policy</h1>
      <p>Last updated: {updated}</p>

      <p>
        splitItto helps you split a restaurant bill. This policy explains what data we handle when you sign in with
        Google, upload a bill, and split it with others.
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li>
          <strong>Google account details:</strong> your name and email address, received when you sign in with Google.
        </li>
        <li>
          <strong>Google access token:</strong> we request permission to use the Gemini API with your Google account.
          The token is kept in your signed-in session.
        </li>
        <li>
          <strong>Bill images:</strong> the receipt photo you upload. It is stored in our image storage provider
          (Cloudinary) so the bill can be shown again.
        </li>
        <li>
          <strong>Bill data:</strong> the items, prices, totals, and split details you save, along with the names you
          enter for people in the split.
        </li>
      </ul>

      <h2>2. How we use your data</h2>
      <ul>
        <li>To sign you in and keep you signed in.</li>
        <li>
          To read your bill. The uploaded image is sent to Google Gemini, using your Google account, to extract the
          items and totals. The result pre-fills the form for you to review.
        </li>
        <li>To save and display the bills you choose to save.</li>
      </ul>
      <p>We do not sell your personal data and do not use it for advertising.</p>

      <h2>3. Service providers</h2>
      <p>
        We use Google (sign-in and Gemini), Cloudinary (image storage), PostgreSQL (database), and Netlify
        (hosting). Each processes data only to provide its part of the service.
      </p>

      <h2>4. Google user data</h2>
      <p>
        splitItto&apos;s use and transfer of information received from Google APIs adheres to the{" "}
        <a href="https://developers.google.com/terms/api-services-user-data-policy">
          Google API Services User Data Policy
        </a>
        , including the Limited Use requirements. We use Google user data only to provide the features described in
        this policy.
      </p>

      <h2>5. Retention and deletion</h2>
      <p>
        Bill images and saved bills are kept until you or we delete them. To request deletion of your data or to stop
        using splitItto, contact us at the address below. You can also revoke splitItto&apos;s access at{" "}
        <a href="https://myaccount.google.com/permissions">myaccount.google.com/permissions</a>.
      </p>

      <h2>6. Contact</h2>
      <p>
        Questions about this policy: <a href="mailto:kuruvillabc@gmail.com">kuruvillabc@gmail.com</a>
      </p>
    </main>
  );
}
