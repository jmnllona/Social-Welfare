import { ArrowRight, Eye, EyeOff, Heart, Lock, Mail, MapPin, Phone, User } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import type { Screen } from "../types/etulong";
import "./login.css";

interface AuthPageProps {
  mode: "login" | "register";
  onSubmitAuth: (input: Record<string, string | boolean>) => Promise<void> | void;
  onNavigate: (screen: Screen) => void;
}

/* Mga larawan sa client/public/images/ */
const PHOTOS = {
  top: "/images/social.webp",
  middle: "/images/donation.jpg",
  bottom: "/images/akbay.jpg",
};

type RoleChoice = "DONOR" | "BENEFICIARY";

/* key={mode} para mag-reset ang form kapag lumipat sa pagitan ng login at register */
export default function AuthPage(props: AuthPageProps) {
  return <AuthShell key={props.mode} {...props} />;
}

function AuthShell({ mode, onSubmitAuth, onNavigate }: AuthPageProps) {
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RoleChoice>("DONOR");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (isRegister) {
      if (!name.trim()) return setError("Ilagay ang buong pangalan mo.");
      if (!email.trim()) return setError("Ilagay ang email mo.");
      if (!contactNumber.trim()) return setError("Ilagay ang contact number mo.");
      if (password.length < 8) return setError("Dapat hindi bababa sa 8 characters ang password.");
    } else {
      if (!email.trim() || !password) return setError("Ilagay ang email at password mo.");
    }

    setLoading(true);
    try {
      await onSubmitAuth(
        isRegister
          ? { name: name.trim(), email: email.trim(), password, contactNumber: contactNumber.trim(), address: address.trim(), role }
          : { email: email.trim(), password }
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isRegister ? "Hindi makagawa ng account. Subukan ulit." : "Hindi makapag-sign in. Subukan ulit."
      );
    } finally {
      setLoading(false);
    }
  }

  const passwordField = (
    <div className="lg-field">
      <Lock size={18} />
      <input
        id="au-password" type={showPassword ? "text" : "password"}
        autoComplete={isRegister ? "new-password" : "current-password"} required minLength={8}
        placeholder={isRegister ? "Min. 8 chars" : "At least 8 characters"}
        value={password} onChange={(e) => setPassword(e.target.value)}
      />
      <button
        type="button" className="lg-eye"
        onClick={() => setShowPassword((v) => !v)}
        aria-label={showPassword ? "Hide password" : "Show password"}
      >
        {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
      </button>
    </div>
  );

  return (
    <div className="lg-page">
      <div className="lg-collage" aria-hidden="true">
        <img className="lg-photo lg-photo-top" src={PHOTOS.top} alt="" />
        <img className="lg-photo lg-photo-middle" src={PHOTOS.middle} alt="" />
        <img className="lg-photo lg-photo-bottom" src={PHOTOS.bottom} alt="" />
      </div>

      <Swooshes />

      <section className="lg-brand">
        <AuthLogo />
        <h1>E-Tulong</h1>
        <p className="lg-tagline">
          Together, we can create<br />a kinder and stronger community.
        </p>
        <div className="lg-divider"><Heart size={26} fill="currentColor" /></div>
        <p className="lg-quote">
          “A united community<br />where no one is left behind.”
        </p>
        <Silhouettes />
      </section>

      <section className={`lg-card${isRegister ? " lg-card-register" : ""}`} aria-labelledby="au-title">
        <p className="lg-eyebrow"><span>{isRegister ? "JOIN E-TULONG" : "WELCOME BACK"}</span></p>
        <h2 id="au-title">{isRegister ? "Create your account." : "Sign in to continue."}</h2>
        <p className="lg-sub">
          {isRegister ? "Tell us a bit about you to get started." : "Use your E-Tulong account to continue."}
        </p>

        <form onSubmit={handleSubmit} noValidate>
          {isRegister ? (
            <>
              <div className="lg-roles" role="group" aria-label="I am a">
                <button type="button" className="lg-role" aria-pressed={role === "DONOR"} onClick={() => setRole("DONOR")}>
                  I want to donate
                </button>
                <button type="button" className="lg-role" aria-pressed={role === "BENEFICIARY"} onClick={() => setRole("BENEFICIARY")}>
                  I need help
                </button>
              </div>

              <div className="lg-grid2">
                <div>
                  <label htmlFor="au-name" className="lg-label"><User size={18} />Full name</label>
                  <div className="lg-field">
                    <User size={18} />
                    <input id="au-name" type="text" autoComplete="name" required placeholder="Juan Dela Cruz"
                      value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                </div>

                <div>
                  <label htmlFor="au-contact" className="lg-label"><Phone size={18} />Contact number</label>
                  <div className="lg-field">
                    <Phone size={18} />
                    <input id="au-contact" type="tel" autoComplete="tel" required placeholder="09XX XXX XXXX"
                      value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} />
                  </div>
                </div>

                <div>
                  <label htmlFor="au-email" className="lg-label"><Mail size={18} />Email</label>
                  <div className="lg-field">
                    <Mail size={18} />
                    <input id="au-email" type="email" autoComplete="email" required placeholder="you@mail.com"
                      value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                </div>

                <div>
                  <label htmlFor="au-password" className="lg-label"><Lock size={18} />Password</label>
                  {passwordField}
                </div>

                <div className="lg-full">
                  <label htmlFor="au-address" className="lg-label"><MapPin size={18} />Address <span className="lg-optional">(optional)</span></label>
                  <div className="lg-field">
                    <MapPin size={18} />
                    <input id="au-address" type="text" autoComplete="street-address" placeholder="Barangay, City"
                      value={address} onChange={(e) => setAddress(e.target.value)} />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <label htmlFor="au-email" className="lg-label"><Mail size={18} />Email</label>
              <div className="lg-field">
                <Mail size={18} />
                <input id="au-email" type="email" autoComplete="email" required placeholder="you@example.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>

              <label htmlFor="au-password" className="lg-label"><Lock size={18} />Password</label>
              {passwordField}
            </>
          )}

          {error && <p className="lg-error" role="alert">{error}</p>}

          <button className="lg-submit" type="submit" disabled={loading}>
            {loading
              ? (isRegister ? "Creating account..." : "Signing in...")
              : (isRegister ? "Create account" : "Continue")} <ArrowRight size={20} />
          </button>
        </form>

        <p className="lg-switch">
          {isRegister ? "Already have an account? " : "New to E-Tulong? "}
          <button type="button" onClick={() => onNavigate(isRegister ? "login" : "register")}>
            {isRegister ? "Sign in" : "Create an account"}
          </button>
        </p>
      </section>
    </div>
  );
}

function AuthLogo() {
  return (
    <svg className="lg-logo" viewBox="0 0 220 190" aria-hidden="true">
      <path d="M110 150C54 112 30 70 62 40c20-18 42-8 48 12 6-20 28-30 48-12 32 30 8 72-48 110z" fill="#f47c1b" />
      <path d="M110 150c-30-30-36-62-8-82 14 22 18 50 8 82z" fill="#f9a54a" />
      <path d="M136 60c26-10 44 6 36 36-8 28-34 40-62 54 8-26 14-44 26-90z" fill="#1f5a2a" />
      <circle cx="88" cy="68" r="11" fill="#fff4dc" />
      <path d="M20 58c26-4 50 8 60 30-28 6-52-4-60-30zM200 58c-26-4-50 8-60 30 28 6 52-4 60-30z" fill="#2f7a35" />
      <path d="M14 98c24 0 46 14 54 34-26 2-48-8-54-34zM206 98c-24 0-46 14-54 34 26 2 48-8 54-34z" fill="#3c8a3c" />
    </svg>
  );
}

function Swooshes() {
  return (
    <>
      <svg className="lg-swoosh lg-swoosh-top" viewBox="0 0 700 300" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0h700C520 20 300 60 170 170 90 235 40 270 0 300z" fill="#1f5a2a" />
        <path d="M0 0h520C380 30 220 90 110 190 60 235 20 265 0 280z" fill="#f47c1b" opacity=".95" />
        <path d="M0 0h340C240 30 130 90 60 160 30 190 10 215 0 230z" fill="#1f5a2a" />
      </svg>
      <svg className="lg-swoosh lg-swoosh-bottom" viewBox="0 0 700 200" preserveAspectRatio="none" aria-hidden="true">
        <path d="M700 200V30C600 70 480 140 300 160 180 172 80 190 0 200z" fill="#f47c1b" />
        <path d="M700 200V80C620 120 500 170 340 182 220 190 110 196 0 200z" fill="#1f5a2a" />
      </svg>
    </>
  );
}

function Silhouettes() {
  const green = "#2f7a35";
  return (
    <svg className="lg-silhouettes" viewBox="0 0 520 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <path d="M0 150V128C80 112 170 112 260 124s180 4 260-14v40z" fill="#b9d58a" opacity=".6" />
      <g fill={green}>
        {[40, 100, 160, 225, 285, 345, 410].map((x, i) => (
          <g key={x} transform={`translate(${x} ${i % 2 ? 44 : 38})`}>
            <circle cx="12" cy="10" r="9" />
            <path d="M0 108V42c0-18 10-26 12-26s12 8 12 26v66z" />
          </g>
        ))}
        <g transform="translate(455 78)">
          <circle cx="12" cy="10" r="8" />
          <path d="M2 58V34c0-12 6-18 10-18s10 6 10 18v24z" />
          <circle cx="22" cy="44" r="14" fill="none" stroke={green} strokeWidth="4" />
        </g>
      </g>
    </svg>
  );
}
