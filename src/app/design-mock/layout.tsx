import type { Metadata } from "next";
import { MockProvider } from "./mock-provider";

export const metadata: Metadata = {
  title: "Mock screen | Cadas Jaya Teknik Design System",
  robots: { index: false, follow: false },
};

// better-auth captures `fetch` when its client module is created, so the
// session stub has to be installed by an inline script that runs before the bundles.
const SESSION_STUB = `(function(){
  var now = new Date().toISOString();
  var body = JSON.stringify({
    session: { id: "mock-session", userId: "u1", token: "mock", expiresAt: new Date(Date.now() + 86400000).toISOString(), createdAt: now, updatedAt: now, ipAddress: null, userAgent: null },
    user: { id: "u1", name: "Budi Santoso", email: "budi@contoh.test", emailVerified: true, image: null, role: "customer", phone: "081234567890", createdAt: now, updatedAt: now }
  });
  var real = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url.indexOf("/api/auth/get-session") !== -1) {
      return Promise.resolve(new Response(body, { status: 200, headers: { "content-type": "application/json" } }));
    }
    return real(input, init);
  };
})();`;

export default function MockLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SESSION_STUB }} />
      <MockProvider>{children}</MockProvider>
    </>
  );
}
