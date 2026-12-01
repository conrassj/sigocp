import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  HardHat,
  ShieldCheck,
} from "lucide-react";
import { BrandMark } from "../components/ui/BrandMark";
import { api } from "../services/api";

/** Cuentas ficticias que crea el backend con el perfil local. */
const DEMO_PASSWORD = "SigoCP2026!";
const DEMO_TENANT = 1;
const DEMO_ACCOUNTS = [
  ["admin", "Administrador"],
  ["dueno", "Dueño de obra"],
  ["jefe", "Jefe de obra"],
  ["empleado", "Empleado"],
];

/** Pantalla de ingreso, con segundo factor por SMS cuando la cuenta lo exige. */
export function LoginPage({ onLogin, onPortal }) {
  return (
    <div className="login">
      <LoginStory />
      <section className="login-form-side">
        <LoginForm onLogin={onLogin} onPortal={onPortal} />
        <small className="login-foot">SIGOCP · Construí con información.</small>
      </section>
    </div>
  );
}

/** Panel ilustrativo de la izquierda. */
function LoginStory() {
  return (
    <section className="login-story">
      <div className="brand">
        <BrandMark subtitle="GESTIÓN DE OBRAS" iconSize={25} />
      </div>
      <div className="story-content">
        <span className="eyebrow">DE LOS PLANOS A LA REALIDAD</span>
        <h1>
          Grandes obras.
          <br />
          Cada detalle,
          <br />
          <em>bajo control.</em>
        </h1>
        <p>
          Proyectos, personas y recursos conectados.
          <br />
          Un solo lugar para construir mejor.
        </p>
        <div className="building-illustration">
          <div className="building b1" />
          <div className="building b2" />
          <div className="building b3" />
          <div className="crane" />
          <span className="ground" />
        </div>
        <div className="story-features">
          <span>
            <ShieldCheck size={17} /> Acceso por roles
          </span>
          <span>
            <Building2 size={17} /> Gestión por empresa
          </span>
        </div>
      </div>
      <small>Gestión operativa de obras y costos de proyectos</small>
    </section>
  );
}

function LoginForm({ onLogin, onPortal }) {
  const [tenantId, setTenantId] = useState(DEMO_TENANT);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [smsRequired, setSmsRequired] = useState(false);
  const [smsCode, setSmsCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await api("/api/auth/login", {
        method: "POST",
        body: {
          email,
          password,
          tenantId: Number(tenantId),
          codigoSms: smsCode,
        },
      });
      if (result.requiereSms) setSmsRequired(true);
      else onLogin(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function fillDemoAccount(id) {
    setEmail(id + "@sigocp.demo");
    setPassword(DEMO_PASSWORD);
    setTenantId(DEMO_TENANT);
  }

  return (
    <div className="login-card">
      <span className="login-icon">
        <HardHat size={28} />
      </span>
      <h2>Bienvenido a tu obra.</h2>
      <p>Ingresá a tu espacio de trabajo.</p>

      <form onSubmit={submit}>
        <label>
          Empresa{" "}
          <input
            type="number"
            min="1"
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            required
          />
        </label>
        <label>
          Correo electrónico
          <input
            type="email"
            autoComplete="username"
            placeholder="nombre@empresa.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Contraseña
          <div className="password-input">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Ingresá tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              aria-label={
                showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
              }
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>
        {smsRequired && (
          <label>
            Código recibido por SMS
            <input
              autoComplete="one-time-code"
              inputMode="numeric"
              value={smsCode}
              onChange={(e) => setSmsCode(e.target.value)}
              required
            />
            <small>Revisá el teléfono registrado en tu cuenta.</small>
          </label>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="primary full" disabled={busy}>
          {busy ? "Ingresando…" : "Ingresar al sistema"}
          <ArrowRight size={17} />
        </button>
      </form>

      <details className="demo-accounts">
        <summary>
          Cuentas para la presentación <ChevronDown size={15} />
        </summary>
        <p>
          Empresa <b>{DEMO_TENANT}</b> · Contraseña <b>{DEMO_PASSWORD}</b>
        </p>
        <div>
          {DEMO_ACCOUNTS.map(([id, label]) => (
            <button key={id} type="button" onClick={() => fillDemoAccount(id)}>
              {label}
              <ArrowUpRight size={14} />
            </button>
          ))}
        </div>
        <small>Disponibles al iniciar el backend con el perfil local.</small>
      </details>

      <button className="portal-link" onClick={onPortal}>
        <Globe size={17} /> Consultar el portal ciudadano{" "}
        <ArrowUpRight size={15} />
      </button>
    </div>
  );
}
