export default function TopBar({ title, subtitle, action }) {
  return (
    <div style={{
      display: "flex", alignItems: "center",
      justifyContent: "space-between", marginBottom: 28,
    }}>
      <div>
        <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 26, color: "#0A2F1F", fontWeight: 700,
        }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: 13, color: "#9CA3AF", marginTop: 3 }}>
            {subtitle}
          </p>
        )}
      </div>
      {action && <div style={{ display: "flex", gap: 10, alignItems: "center" }}>{action}</div>}
    </div>
  )
}
