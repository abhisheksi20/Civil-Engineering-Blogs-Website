import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy — CivBlogs",
  description: "What CivBlogs collects, why, and how to ask for access or deletion.",
};

const CONTACT_EMAIL = "civilblogs.mail@gmail.com";

export default function PrivacyPage() {
  return (
    <article className="max-w-2xl text-ink">
      <h1 className="font-serif text-4xl text-ink">Privacy</h1>
      <p className="mt-3 text-sm text-ink-muted">Last updated 5 November 2026</p>
      <p className="mt-6 leading-relaxed">
        CivBlogs is a place to write and read civil engineering articles. This page explains
        what information the site handles, why, and how to reach us. Joining asks for a login
        name and a password. An email address is optional. If one is on the account, we keep
        it private and do not show it on your public profile.
      </p>

      <h2 className="mt-10 font-serif text-2xl text-ink">What we collect</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed">
        <li>
          <span className="font-medium text-ink">Account.</span> Login name, display
          name, and a hash of your password. We never store the password itself. An email
          address is optional and is not asked for when you join.
        </li>
        <li>
          <span className="font-medium text-ink">Profile.</span> Optional headline,
          bio, avatar, and links to LinkedIn, Facebook, X, Instagram, or YouTube.
        </li>
        <li>
          <span className="font-medium text-ink">Verification code.</span> Not used
          when you join. If we later ask you to confirm an email, we send a 6-digit code. We
          store only a hash of that code, and only for about 10 minutes.
        </li>
        <li>
          <span className="font-medium text-ink">What you write.</span> Drafts,
          published articles, comments, likes, bookmarks, and follows.
        </li>
        <li>
          <span className="font-medium text-ink">Reading history.</span> When you are
          signed in, we record which published articles you open so you can see them on your
          own profile.
        </li>
        <li>
          <span className="font-medium text-ink">Reports.</span> If you report an
          article or comment, we store the report so it can be reviewed.
        </li>
        <li>
          <span className="font-medium text-ink">Feedback.</span> A bug or suggestion
          you send is emailed to {CONTACT_EMAIL}. If the account has an email, that
          address is included so we can reply. That message is not stored in the site database.
        </li>
      </ul>

      <h2 className="mt-10 font-serif text-2xl text-ink">Why we use it</h2>
      <p className="mt-4 leading-relaxed">
        You give us a login name and a password because you asked to create an account. We
        use that account to sign you in, show your writing, and keep drafts, bookmarks, and
        reading history available to you. An email is not required. Without an email, a
        forgotten password cannot be recovered.
      </p>
      <p className="mt-4 leading-relaxed">
        If an email is on the account, we use it for account messages such as a verification
        code. We do not sell personal information, and we do not send newsletters or other
        marketing to that address.
      </p>

      <h2 className="mt-10 font-serif text-2xl text-ink">What other people can see</h2>
      <p className="mt-4 leading-relaxed">
        Your public profile shows your display name, profile address, headline, bio, avatar,
        published articles, and any social pages you choose to add. Comments you post on
        articles are visible with that profile.
      </p>
      <p className="mt-4 leading-relaxed">
        Your login name is the address of your public profile. Any email, the password hash,
        drafts, bookmarks, and reading history stay with your account. Other readers do not
        see them.
      </p>

      <h2 className="mt-10 font-serif text-2xl text-ink">Cookies</h2>
      <p className="mt-4 leading-relaxed">
        Signing in sets a cookie named <code className="text-ink">civblogs_session</code>.
        It holds a random session id, not your password, and the browser script on the page
        cannot read it. A session lasts about 14 days unless you sign out sooner.
      </p>
      <p className="mt-4 leading-relaxed">
        A second cookie, <code className="text-ink">civblogs_csrf</code>, helps the
        site reject forged requests from other websites. It lasts about a day. These cookies
        are how the signed-in site works. The site does not use advertising or analytics
        cookies.
      </p>

      <h2 className="mt-10 font-serif text-2xl text-ink">Who else receives data</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed">
        <li>
          <span className="font-medium text-ink">Brevo</span> sends the verification
          email and forwards feedback to {CONTACT_EMAIL}. Brevo receives the recipient
          address and the message.
        </li>
        <li>
          <span className="font-medium text-ink">Cloudinary</span> stores images you
          upload for a profile or an article.
        </li>
        <li>
          The company that hosts the website and its database stores the account and content
          data so the site can run.
        </li>
      </ul>
      <p className="mt-4 leading-relaxed">
        Those companies process the data for CivBlogs. They are not allowed to use it for
        their own marketing to you.
      </p>

      <h2 className="mt-10 font-serif text-2xl text-ink">How long we keep it</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed">
        <li>The verification code hash is removed when you register, when it expires, or after too many wrong attempts.</li>
        <li>The account, profile, and content stay until the account is deleted.</li>
        <li>A session ends when it expires or when you sign out.</li>
        <li>Published articles and comments remain on the site while the account exists, because they are part of the public writing.</li>
      </ul>

      <h2 className="mt-10 font-serif text-2xl text-ink">How we protect it</h2>
      <p className="mt-4 leading-relaxed">
        Passwords are stored as a bcrypt hash. Verification codes are stored as a keyed hash,
        expire in about 10 minutes, and stop working after repeated wrong guesses. Session
        cookies are sent only to this site. In production the site is served over HTTPS.
        Mail and database secrets stay on the server.
      </p>

      <h2 className="mt-10 font-serif text-2xl text-ink">Your choices</h2>
      <p className="mt-4 leading-relaxed">
        You can ask for a copy of the account information we hold, ask us to correct it, or
        ask us to delete the account. You can also delete it yourself from your profile.
        Deletion removes the login name, any email, profile, sessions, stories, and comments.
        If you cannot sign in, email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-ink underline">
          {CONTACT_EMAIL}
        </a>
        . Without an email on the account, we may not be able to confirm that request.
      </p>
      <p className="mt-4 leading-relaxed">
        You can stop using the site and sign out at any time. Signing out clears the session
        cookie in that browser.
      </p>

      <h2 className="mt-10 font-serif text-2xl text-ink">Children</h2>
      <p className="mt-4 leading-relaxed">
        CivBlogs is written for adults working in civil engineering. We do not knowingly
        create accounts for children under 16. If we learn that we have, we will delete the
        account.
      </p>

      <h2 className="mt-10 font-serif text-2xl text-ink">Changes</h2>
      <p className="mt-4 leading-relaxed">
        If this notice changes, the date at the top of the page will change. Continued use of
        the site after that date means the updated notice applies.
      </p>

      <h2 className="mt-10 font-serif text-2xl text-ink">Contact</h2>
      <p className="mt-4 leading-relaxed">
        Privacy questions and requests go to{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-ink underline">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
      <p className="mt-8 text-sm">
        <Link href="/register" className="text-ink underline">
          Back to registration
        </Link>
      </p>
    </article>
  );
}
