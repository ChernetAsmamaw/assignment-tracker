export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="login">
      <div className="login-card">
        <span className="logo login-logo" aria-hidden />
        <h1>Pace</h1>
        <p className="muted">Your Quercus study coach</p>
        <form method="post" action="/api/login">
          <label htmlFor="pw">Password</label>
          <input id="pw" name="password" type="password" autoComplete="current-password" autoFocus required />
          {error && <p className="small overdue">Wrong password.</p>}
          <button className="primary" style={{ marginTop: 14, width: "100%", padding: "11px 14px" }}>Sign in</button>
        </form>
      </div>
    </div>
  );
}
