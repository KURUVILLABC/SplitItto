import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — splitItto",
  description: "The terms for using splitItto to split restaurant bills.",
};

const updated = "21 November 2026";

export default function TermsPage() {
  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: "32px 20px", lineHeight: 1.6 }}>
      <h1>Terms of Service</h1>
      <p>Last updated: {updated}</p>

      <h2>1. The service</h2>
      <p>
        splitItto helps you split a restaurant bill. You can upload a receipt photo, review the items extracted from it,
        and divide the cost among people.
      </p>

      <h2>2. Your account</h2>
      <p>
        You sign in with your Google account. You are responsible for activity under your account and for keeping your
        sign-in secure.
      </p>

      <h2>3. Your content</h2>
      <p>
        You own the bill images and split details you submit. You confirm that you have the right to upload them and
        that they do not contain content that is unlawful or that you are not allowed to share.
      </p>

      <h2>4. Accuracy of extracted results</h2>
      <p>
        Bill details are extracted automatically and may contain mistakes. Review every item and total before you rely
        on a split. splitItto is not responsible for payments or amounts settled between people based on its output.
      </p>

      <h2>5. Acceptable use</h2>
      <p>Do not misuse the service, attempt to access other users&apos; data, or interfere with how it runs.</p>

      <h2>6. Availability and changes</h2>
      <p>
        The service is provided as is, without warranties of any kind. We may change, suspend, or stop features at any
        time.
      </p>

      <h2>7. Limitation of liability</h2>
      <p>
        To the maximum extent permitted by law, splitItto is not liable for indirect or consequential losses arising
        from your use of the service.
      </p>

      <h2>8. Privacy</h2>
      <p>
        How we handle your data is described in our <a href="/privacy">Privacy Policy</a>.
      </p>

      <h2>9. Contact</h2>
      <p>
        Questions about these terms: <a href="mailto:kuruvillabc@gmail.com">kuruvillabc@gmail.com</a>
      </p>
    </main>
  );
}
